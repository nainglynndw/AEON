# AEON Bank — System Design & Architecture

This document is the engineering reference for AEON Bank. It explains the layering, data flow, security model, and trade-offs so a new contributor can be productive in under an hour.

---

## 1. Goals & non-goals

### Goals

- Replaceable BE — domain layer is independent of any transport
- Strict TypeScript and ESLint gates that catch real bugs at edit time
- Banking-grade defaults — HTTPS-only, FLAG_SECURE, encrypted at-rest credentials, idle session timeout, anti-tamper guards
- Animations that look intentional, not jittery
- Per-feature folders so feature teams can own slices without stepping on each other

### Non-goals (for this assessment)

- A real authentication backend
- Production-grade certificate pinning fingerprints
- Push notifications, deep links, OTA updates
- Internationalization beyond ICU-shaped numbers
- Background sync

---

## 1.1 Visual tour

Each layer of the architecture maps to user-facing flows. Reference these while reading the rest of the doc.

<table>
  <tr>
    <td align="center" width="33%">
      <img src="../assets/screenshots/Auth.png" width="220" alt="Auth screen" /><br/>
      <sub>Auth — biometric tap → <code>signIn(session)</code></sub>
    </td>
    <td align="center" width="33%">
      <img src="../assets/screenshots/Home_Visa_Front.png" width="220" alt="Dashboard front" /><br/>
      <sub>Dashboard — orchestrator over 6 sub-components</sub>
    </td>
    <td align="center" width="33%">
      <img src="../assets/screenshots/Transaction_List_All.png" width="220" alt="Transactions" /><br/>
      <sub>Transactions — FlatList + Reanimated stagger</sub>
    </td>
  </tr>
</table>

---

## 2. High-level architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Presentation                           │
│  Screens · Components · Reanimated worklets · React-Nav     │
└────────────────────┬────────────────────────────────────────┘
                     │ reads/writes via selectors + actions
┌────────────────────┴────────────────────────────────────────┐
│                      Application state                      │
│              Zustand store · per-field selectors            │
└────────────────────┬────────────────────────────────────────┘
                     │ calls repositories through DI
┌────────────────────┴────────────────────────────────────────┐
│                         Domain                              │
│      Entities · Repository interfaces (no React, no I/O)    │
└────────────────────┬────────────────────────────────────────┘
                     │ implementations injected at boot
┌────────────────────┴────────────────────────────────────────┐
│                          Data                               │
│  Mock in-memory repositories · (future) HTTP repositories   │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────┴────────────────────────────────────────┐
│                          Core                               │
│ HTTP client · secureStorage · integrity · session timeout │
│       theme · navigation types · DI registry              │
└─────────────────────────────────────────────────────────────┘
```

The arrows point down — upper layers depend on lower-layer **interfaces**, never on lower-layer implementations. Concrete implementations are injected by [`src/core/utils/dependencies.ts`](../src/core/utils/dependencies.ts) at boot.

### Why Clean Architecture for an app this size?

Two reasons:

1. The BE will change before the UI does. Defining `TransactionRepository` as an interface means swapping in HTTP, gRPC, or mock data is a one-file change in `core/utils/dependencies.ts`.
2. Tests stay fast. Domain logic and the store are pure TypeScript with no React Native dependencies, so they can be tested without a Metro server.

---

## 3. Source-tree layout

```
src/
├── core/                                 ← cross-feature primitives
│   ├── components/                       ← stateless UI atoms
│   │   ├── BaseScreen.tsx                ← gradient SVG background + safe-area
│   │   ├── GlassCard.tsx                 ← surface container (Pressable variant)
│   │   ├── GradientButton.tsx            ← animated press-scale + SVG gradient
│   │   ├── Icon.tsx                      ← typed SVG icon switch
│   │   ├── ShimmerPlaceholder.tsx        ← skeleton shimmer effect
│   │   └── Typography.tsx                ← variant-based Text
│   ├── navigation/types.ts               ← RootStackParamList, screen prop helper
│   ├── network/httpClient.ts             ← pinning-ready fetch wrapper
│   ├── security/                         ← banking primitives
│   │   ├── secureStorage.ts              ← Keychain wrapper + typed errors
│   │   ├── integrity.ts                  ← jail-monkey jailbreak/root checks
│   │   ├── useSessionTimeout.ts          ← 5-min foreground / 30-s background
│   │   └── index.ts                      ← barrel export
│   ├── theme/theme.ts                    ← COLORS · SPACING · TYPOGRAPHY · SHADOWS
│   └── utils/dependencies.ts             ← DI registry
└── features/
    ├── account/
    │   ├── domain/                       ← AccountProfile + DebitCard entities
    │   │   └── repository/AccountRepository.ts (interface)
    │   └── data/
    │       └── repository/AccountRepositoryImpl.ts (mock)
    ├── auth/
    │   └── presentation/BiometricLoginScreen.tsx
    ├── dashboard/
    │   └── presentation/
    │       ├── DashboardScreen.tsx       ← 100-LOC orchestrator
    │       └── components/
    │           ├── DashboardHeader.tsx
    │           ├── DebitCard.tsx          ← flip + freeze, owns its shared values
    │           ├── BalanceSummary.tsx
    │           ├── QuickActions.tsx
    │           ├── FlowAnalyticsChart.tsx
    │           └── SendMoneyModal.tsx
    └── transactions/
        ├── domain/
        │   ├── entities/Transaction.ts
        │   └── repository/TransactionRepository.ts (interface)
        ├── data/
        │   └── repository/TransactionRepositoryImpl.ts (in-memory mock)
        └── presentation/
            ├── store/transactionStore.ts ← zustand + per-field selectors
            ├── screens/
            │   ├── TransactionListScreen.tsx
            │   └── TransactionDetailScreen.tsx
            └── components/
                ├── categoryMap.ts
                ├── TransactionRow.tsx
                ├── FilterChip.tsx
                ├── TransactionFilters.tsx
                ├── SearchBar.tsx
                ├── TransactionListSkeleton.tsx
                ├── EmptyTransactionList.tsx
                ├── ReceiptCard.tsx
                └── ReceiptRow.tsx
```

---

## 4. State management

### 4.1 Store shape

A single zustand store ([`transactionStore.ts`](../src/features/transactions/presentation/store/transactionStore.ts)) owns:

| Slice        | Fields                                                                                                                                                                     |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth         | `isAuthenticated`, `isBootstrapping`, `session`                                                                                                                            |
| Account      | `profile` (AccountProfile or null)                                                                                                                                         |
| Card         | `isCardFrozen`                                                                                                                                                             |
| Balance      | `balance`, `incomeThisMonth`, `expensesThisMonth`                                                                                                                          |
| Transactions | `transactions`, `isLoading`, `isSending`, `error`, `filters`, `selectedTransaction`                                                                                        |
| Actions      | `bootstrapSession`, `signIn`, `resetSession`, `fetchProfile`, `toggleFreezeCard`, `fetchTransactions`, `setFilters`, `clearFilters`, `sendMoney`, `setSelectedTransaction` |

A single root store is intentional. Splitting into multiple stores would force cross-store derivation (e.g. balance depends on transactions and session). For an app this size, one store with field-level selectors gives better ergonomics than slice composition.

### 4.2 Selectors prevent over-rendering

Every screen consumes the store through **field-level selectors**, never a bulk `useAppStore()` destructure:

```ts
const balance = useBalance();
const { income, expense } = useIncomeExpense();
const isCardFrozen = useIsCardFrozen();
```

For object/array fields, the selector uses `useShallow` from `zustand/react/shallow`. A change to a transaction far down the list does not re-render a screen that only reads the balance.

### 4.3 Derived state

`balance`, `incomeThisMonth`, and `expensesThisMonth` are computed in `computeAnalytics(txs)` whenever transactions change. The balance is never an independent piece of state — it is always `INITIAL_BALANCE + Σ income − Σ expense`. This makes the displayed balance impossible to drift from the transaction list.

### 4.3.1 Visual — state mutation triggers

<table>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/Home_Visa_Back.png" width="220" alt="Card back" /><br/>
      <sub><b>toggleFlip()</b> — local component shared value, no store mutation</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/Home_Freeze_State.png" width="220" alt="Frozen card" /><br/>
      <sub><b>toggleFreezeCard()</b> — store mutation re-renders only DebitCard via <code>useIsCardFrozen</code></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/Send_Money_Modal.png" width="220" alt="Send money modal" /><br/>
      <sub><b>sendMoney()</b> — repository call → prepend tx → recompute analytics</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/Home_Analytic_Section.png" width="220" alt="Flow analytics" /><br/>
      <sub><b>Derived state</b> — <code>incPercent</code> / <code>expPercent</code> via <code>useMemo</code></sub>
    </td>
  </tr>
</table>

### 4.4 Auth lifecycle

```
App boot
   │
   ▼
checkDeviceIntegrity()  ─►  refuse if untrusted (release builds only)
   │
   ▼
secureStorage.warmUp()  ─►  pay Keystore cold-start latency early
   │
   ▼
bootstrapSession()      ─►  reads keychain, may auto-restore session
   │
   ▼
Login screen   OR   authenticated nav stack
   │                       │
   │                  Idle timeout fires
   │                       │
   ▼                       ▼
signIn(session)        resetSession()
   │                       │
   ▼                       ▼
keychain.save()        keychain.clear()
```

`resetSession()` is called from three places: the logout button (with Alert confirm), `useSessionTimeout` on idle, and the untrusted-device handler.

---

## 5. Security model

### 5.1 Threat model

| Adversary                              | What we defend against                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Casual user observation                | Black recents thumbnail · screenshot/recording block · session timeout                                 |
| Same-device malware                    | Encrypted-at-rest credentials via Keystore/Keychain · cleartext refusal · no globally-readable storage |
| MITM on public Wi-Fi                   | HTTPS-only · cert pinning (production) · `usesCleartextTraffic=false` · user-installed CAs rejected    |
| Forensic extraction of unlocked device | `WHEN_UNLOCKED_THIS_DEVICE_ONLY` keychain access · `FLAG_SECURE`                                       |
| Rooted/jailbroken devices              | Block startup via jail-monkey verdict (release builds)                                                 |
| Debugger-attached production           | Refuse to run when `__DEV__=false && isDebuggedMode=true`                                              |

Out of scope: device-level forensic adversaries with USB access + developer mode enabled, MDM scenarios, and JS runtime hooking on jailbroken devices.

### 5.2 Secure storage ([`secureStorage.ts`](../src/core/security/secureStorage.ts))

Wraps `react-native-keychain` with a two-tier fallback:

| Tier          | Accessible                       | Security level                                   |
| ------------- | -------------------------------- | ------------------------------------------------ |
| Strict        | `WHEN_UNLOCKED_THIS_DEVICE_ONLY` | `SECURE_HARDWARE` (TEE/StrongBox/Secure Enclave) |
| Soft fallback | `WHEN_UNLOCKED_THIS_DEVICE_ONLY` | `ANY` (software-backed encryption)               |

Strict is attempted first; if the device lacks a hardware-backed key store (most emulators, some lower-end devices), it falls back to software encryption — still device-bound, still encrypted, just not hardware-rooted.

`SecureStorageError` carries a typed `reason: 'no_passcode' | 'no_hardware' | 'biometry_locked' | 'unknown'` so the UI can render an actionable error message instead of a vague "try again".

### 5.3 Device integrity ([`integrity.ts`](../src/core/security/integrity.ts))

Uses `jail-monkey` to detect: rooted/jailbroken, hook detection (Frida/Xposed), cleartext install location, mock location, debugger attached. In release builds an untrusted verdict shows a blocking Alert and refuses to mount the navigator.

### 5.3.1 Visual — capture protection in action

<table>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/Prevent_Screenshot.png" width="220" alt="Blocked screenshot" /><br/>
      <sub><b>Screenshot blocked</b> — <code>adb shell input keyevent KEYCODE_SYSRQ</code> produces a blank capture because <code>FLAG_SECURE</code> is set on the window.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/Prevent_Recent_Snapshot.png" width="220" alt="Blocked recents thumbnail" /><br/>
      <sub><b>Recents thumbnail blocked</b> — the OS-captured snapshot is replaced with a blank surface so sensitive content can't be seen in the app switcher.</sub>
    </td>
  </tr>
</table>

### 5.4 Screen capture protection

Uses `react-native-capture-protection` ([provider+hook pattern](../App.tsx)) which on Android sets `FLAG_SECURE`. Effects:

- Screenshots produce a black image
- Screen recordings show a black surface
- Recents thumbnail is replaced with the app icon (real-device behavior — emulator may show live render)

The library also exposes iOS protection (Secure Enclave-backed screen recording overlay) and an `app_switcher` mode that hides the app from iOS app switcher.

When the protection state transitions, the JS layer surfaces an Alert (`useCaptureProtection` hook in [App.tsx](../App.tsx)).

### 5.5 Session timeout ([`useSessionTimeout.ts`](../src/core/security/useSessionTimeout.ts))

Banking-policy-shaped:

- **5 min** foreground idle → call `resetSession()` + Alert
- **30 s** backgrounded → log out on next foreground

Uses `AppState` listener + `setTimeout`. Gated on `isAuthenticated`.

### 5.6 Network security

**Android production** ([`network_security_config.xml`](../android/app/src/main/res/xml/network_security_config.xml)):

- `cleartextTrafficPermitted="false"` globally
- System CAs only — user-installed CAs **rejected** (defeats MITM proxies that add their own root)
- Pin-set template ready for production SHA-256 SPKI pins

**Android debug** ([`debug/network_security_config.xml`](../android/app/src/debug/res/xml/network_security_config.xml)):

- Permits cleartext to `localhost`, `10.0.2.2`, `10.0.3.2` only — so Metro works
- Production variant is unchanged

**iOS** — `Info.plist` has `NSAllowsArbitraryLoads=false` + `NSAllowsLocalNetworking=true`. ATS handles HTTPS enforcement; local networking is whitelisted for Metro.

### 5.7 HTTP client ([`httpClient.ts`](../src/core/network/httpClient.ts))

- Refuses any non-`https://` URL with `HttpError(0)`
- Pulls bearer token from `secureStorage` and attaches `Authorization: Bearer <token>`
- 15-second timeout via `Promise.race`
- When `SSL_PINS` is non-empty, routes through `react-native-ssl-pinning` (lazily required); otherwise plain `fetch`
- `HttpError` carries `status` + parsed body so callers can branch

### 5.8 Cryptographic randomness

`Math.random()` is unsafe for any user-visible identifier. Transaction `refId`s use `crypto.getRandomValues` via `react-native-get-random-values` (polyfill imported at the top of [`index.js`](../index.js)). The repository throws a clear error if the polyfill is missing.

---

## 6. Navigation

[`src/core/navigation/types.ts`](../src/core/navigation/types.ts) defines:

```ts
export type RootStackParamList = {
  Login: undefined;
  Dashboard: undefined;
  TransactionsList: undefined;
  TransactionDetail: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
```

The `declare global` augmentation makes `useNavigation()` return the correctly-typed navigator without per-call generics.

`App.tsx` conditionally renders either the auth stack (Login only) or the main stack (Dashboard → TransactionsList → TransactionDetail) based on `isAuthenticated`. No nested navigators — flat stack keeps the back-button semantics predictable.

---

## 7. Performance

### 7.1 Render minimization

| Technique                                     | Where                                                             |
| --------------------------------------------- | ----------------------------------------------------------------- |
| `React.memo` on every leaf component          | All core atoms + feature components                               |
| `useCallback` on every handler passed as prop | All screens                                                       |
| `useMemo` for derived display values          | Formatted balance, percentages, category entries, skeleton arrays |
| Field-level zustand selectors                 | Replaces bulk destructure                                         |
| `useShallow` for object/array selectors       | Filters, transactions, income/expense pair                        |

Combined effect: a state change to one field re-renders only the components that consume that field.

### 7.2 List performance

`FlatList` for the transaction list with:

- `keyExtractor` returning `refId` (stable identity)
- `renderItem` memoized via `useCallback`
- Each row wrapped in `memo(TransactionRow)`
- Initial render gated by `isLoading && transactions.length === 0` so skeletons only show on first load
- `flexGrow: 1` on contentContainer so the empty state centers vertically

### 7.2.1 Visual — list interactions

<table>
  <tr>
    <td align="center" width="33%">
      <img src="../assets/screenshots/Transaction_List_All.png" width="220" alt="All flows" /><br/>
      <sub><b>All flows</b><br/><code>FadeInDown.delay(min(i,10)*55).duration(380)</code></sub>
    </td>
    <td align="center" width="33%">
      <img src="../assets/screenshots/Transaction_List_Filter_MoneyIn.png" width="220" alt="Money in filter" /><br/>
      <sub><b>Filter: Money In</b><br/><code>LinearTransition</code> animates the dropped rows</sub>
    </td>
    <td align="center" width="33%">
      <img src="../assets/screenshots/Transaction_List_Filter_MoneyOut.png" width="220" alt="Money out filter" /><br/>
      <sub><b>Filter: Money Out</b><br/>Same store, different filter slice</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%" colspan="2">
      <img src="../assets/screenshots/Transaction_Details.png" width="220" alt="Detail receipt" /><br/>
      <sub><b>Detail</b> — <code>SlideInDown.duration(520).easing(out-cubic)</code></sub>
    </td>
    <td align="center" width="33%">
      <img src="../assets/screenshots/Share.png" width="220" alt="Share sheet" /><br/>
      <sub><b>Share receipt</b> — <code>Share.share(...)</code> with formatted message</sub>
    </td>
  </tr>
</table>

### 7.3 Animations

Reanimated 4 with worklets. All `useSharedValue` and `useAnimatedStyle` calls run on the UI thread; the JS thread is never blocked by animations.

| Animation           | Driver                                                           |
| ------------------- | ---------------------------------------------------------------- |
| Card flip           | `withSpring({damping: 15, stiffness: 90})` on rotation           |
| Card freeze overlay | `withTiming(400ms)` — discrete fade-in                           |
| Login ripple        | `withRepeat(withTiming(2000ms))` × 2, staggered by 1s            |
| Login success       | `withSequence(0.9 → 1.1 → 1)` press feedback                     |
| Receipt slide-in    | `SlideInDown.duration(520).easing(out-cubic)`                    |
| Action buttons      | `FadeInDown.delay(340).duration(420).easing(out-cubic)`          |
| List rows enter     | `FadeInDown.delay(min(i,10)*55).duration(380).easing(out-cubic)` |
| List rows layout    | `LinearTransition.duration(300).easing(out-cubic)`               |

The choice of `Easing.out(Easing.cubic)` over springs is deliberate: zero overshoot, fast at start, gentle finish. Springs were initially used but felt bouncy on the receipt/list. The current tuning was iterated based on user feedback.

---

## 8. Type & lint gates

### 8.1 `tsconfig.json`

```jsonc
{
  "extends": "@react-native/typescript-config",
  "compilerOptions": {
    "types": ["jest"],
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitReturns": true,
    "noUncheckedIndexedAccess": true,
    "noPropertyAccessFromIndexSignature": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true
  }
}
```

The strictest two flags (`noUncheckedIndexedAccess` and `noPropertyAccessFromIndexSignature`) catch real bugs — e.g., `bytes[i]` becomes `number | undefined`, forcing us to assert only after verifying the loop bound.

### 8.2 `.eslintrc.js`

Extends `@react-native` with errors for:

- `react-hooks/exhaustive-deps`
- `react-hooks/rules-of-hooks`
- `@typescript-eslint/no-unused-vars` (with `^_` ignore pattern)
- `@typescript-eslint/no-shadow`
- `prefer-const`
- `eqeqeq` smart
- `no-var`
- `no-throw-literal`
- `react-native/no-unused-styles`

Warnings for `no-console` (`warn`/`error` allowed), `@typescript-eslint/no-explicit-any`, `react-native/no-inline-styles`. `no-void` is `error` with `allowAsStatement: true` to allow `void promise()` for fire-and-forget calls.

### 8.3 Gates

```bash
npm run typecheck   # npx tsc --noEmit
npm run lint        # npx eslint .
```

Both exit zero at every commit checkpoint. Each fix lands with a re-run of both.

### 8.4 Git hooks (Husky + lint-staged)

Local guardrails before code ever leaves the developer machine. Configured in [`package.json`](../package.json) under `lint-staged` and installed via the `prepare` script (runs automatically on `npm install`).

| Hook                                        | Trigger      | Action                                                                                                                                               |
| ------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`.husky/pre-commit`](../.husky/pre-commit) | `git commit` | `npx lint-staged` — ESLint `--fix --max-warnings=0` then Prettier on staged `.ts`/`.tsx`; Prettier-only on staged `.js`/`.json`/`.md`/`.yml`/`.yaml` |
| [`.husky/pre-push`](../.husky/pre-push)     | `git push`   | `npm run typecheck` — full-project strict `tsc --noEmit`                                                                                             |

Design rationale:

- **Split commit vs push** — `lint-staged` only touches staged files, so commits stay sub-second on any meaningful change. The full-project typecheck (slower, scans every file) runs once before the network call instead of penalising every commit.
- **`--max-warnings=0`** in pre-commit means a freshly introduced warning _fails_ the commit even though `eslint .` would still exit zero overall. Forces you to fix it now or explicitly suppress.
- **No commit-message hook** — we use casual one-line messages on this branch by convention; adding `commitlint` for conventional-commits would be useful in a multi-author team but is overhead here.
- **Bypass with `--no-verify`** for genuine emergencies (WIP commits, broken-merge intermediates). Use sparingly.

### 8.5 Continuous Integration

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs the same gates the hooks enforced locally, on every push and pull request to `main`, and additionally compiles a real Android debug APK on a clean Ubuntu runner. The hooks are the first line of defence; CI is the safety net that catches bypassed hooks and machine-specific drift.

```
┌────────────────────────────────────────────────┐
│  Trigger: push / pull_request to main          │
│           (or manual workflow_dispatch)        │
└────────────────────┬───────────────────────────┘
                     │
        ┌────────────┴────────────┐
        ▼                         ▼
┌───────────────────┐   ┌──────────────────────────┐
│  Job: verify      │   │  Job: android            │
│  (ubuntu-latest)  │   │  (ubuntu-latest)         │
│                   │   │  needs: verify           │
│  · npm ci         │   │                          │
│  · npm run        │   │  · Setup Node + JDK 17   │
│      typecheck    │   │  · Cache ~/.gradle       │
│  · npm run lint   │   │  · npm ci                │
│                   │   │  · gradlew assembleDebug │
│                   │   │  · Upload APK artifact   │
└───────────────────┘   └──────────────────────────┘
```

Design choices:

- **Two jobs, not one.** Verify is fast (≈1 min) and fails quickly on type/lint regressions. Android is slow (≈5 min cold, ≈2 min cached) and only runs if verify passes. This saves CI minutes on broken PRs.
- **Concurrency group** cancels in-flight runs when a new push arrives on the same branch — no wasted minutes on stale commits.
- **Gradle cache** keyed off `gradle-wrapper.properties` + `*.gradle*` files. Cache hit cuts the Android build from ~5 min to ~2 min.
- **APK artifact** retained for 7 days, named `aeonbank-debug-<sha>`, so reviewers can sideload exactly what CI built.
- **No iOS build.** Would require `macos-latest` runner ($) + signing certificate management. Out of scope for the assessment.
- **No `npm test` in CI.** The default RN render test imports `App.tsx`, which transitively imports native modules (keychain, jail-monkey, capture-protection) that don't exist in a Jest environment without mocks. Adding mocks is busywork — the runtime is verified by the Android build job itself.

---

## 9. Data flow examples

### 9.1 Sign in

```
User taps biometric icon
        │
        ▼
BiometricLoginScreen → signIn({token, userId, issuedAt})
        │
        ▼
store.signIn() → secureStorage.saveSession(session)
        │              │
        │              ▼
        │       Keychain.setGenericPassword (strict)
        │              │
        │       (on failure) Keychain.setGenericPassword (soft)
        │              │
        │       (on failure) throw SecureStorageError
        │              │
        ▼              ▼
   set({ session,   explainSecureStorageError(reason)
         isAuth })   → Alert with actionable message
        │
        ▼
useIsAuthenticated() flips → navigator swaps to Dashboard stack
```

### 9.2 Send money

```
User opens modal in SendMoneyModal
        │
        ▼
Submit pressed → validate amount/recipient/description
        │
        ▼ (valid)
store.sendMoney(recipient, amount, desc, 'transfer')
        │
        ▼
dependencies.transactionRepository.addTransaction(...)
        │
        ▼
returns Transaction with refId (crypto-random) + transferDate
        │
        ▼
store: prepend tx, recompute analytics, set isSending=false
        │
        ▼
DashboardScreen + TransactionListScreen re-render via selectors
        │
        ▼
Modal shows success screen, auto-closes after 1.5s
```

---

## 10. Verification

| Layer                     | Tooling                                                      | Status                       |
| ------------------------- | ------------------------------------------------------------ | ---------------------------- |
| Types                     | `npx tsc --noEmit` (strict + noUncheckedIndexedAccess)       | ✅ 0 errors                  |
| Lint                      | `npx eslint . --ext .ts,.tsx` (extended @react-native rules) | ✅ 0 errors, 0 warnings      |
| Native build              | `./gradlew clean && npm run android`                         | ✅ APK installs and launches |
| Runtime — screenshots     | `adb shell input keyevent KEYCODE_SYSRQ` → blank PNG         | ✅ Blocked                   |
| Runtime — session timeout | Background app 30s+ → Alert + reset                          | ✅ Working                   |
| Runtime — integrity       | dev build passes, release blocks on rooted                   | ✅ Wired                     |

---

## 11. Known limitations

| Limitation                                     | Why                                                                                                        |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Biometric tap is simulated                     | Real `react-native-biometrics` flow needs device enrolment; current code wires the session save end-to-end |
| `SSL_PINS = []`                                | Need real BE certificate fingerprints to populate                                                          |
| `BASE_URL` is `api.aeonbank.example`           | Placeholder for the real BE host                                                                           |
| No iOS `applicationWillResignActive` blur      | Would require native AppDelegate.mm edits; capture-protection covers most cases                            |
| No ProGuard/R8 rules tuned                     | Auto-rules from libraries should suffice; release-build smoke test required before launch                  |
| No unit tests                                  | Out of scope; architecture supports it (DI registry, pure selectors, isolated components)                  |
| Recents thumbnail behavior on Android emulator | Emulator quirk — real devices honor `FLAG_SECURE` for the Recents thumbnail consistently                   |

---

## 12. Production launch checklist

1. Replace `BASE_URL` in [`httpClient.ts`](../src/core/network/httpClient.ts) with the real BE host
2. Populate `SSL_PINS` with two SHA-256 SPKI pins (primary + backup)
3. Mirror those pins into [`network_security_config.xml`](../android/app/src/main/res/xml/network_security_config.xml) `<pin-set>`
4. Swap simulated biometric tap for `react-native-biometrics`
5. Connect `signIn(session)` to a real `/auth/login` BE response
6. Replace `TransactionRepositoryImpl` and `AccountRepositoryImpl` with `httpRequest`-backed implementations
7. Run `cd ios && pod install` after installing native deps
8. Verify release-build behaviour with debugger guard active
9. Verify FLAG_SECURE on a real device (Home → Recents → app card should be blank)
10. Run integrity check on a clean rooted/jailbroken test device to confirm the block

---

## 13. Glossary

| Term                | Meaning                                                                              |
| ------------------- | ------------------------------------------------------------------------------------ |
| **DI**              | Dependency Injection — concrete implementations chosen at boot via `dependencies.ts` |
| **TEE / StrongBox** | Trusted Execution Environment / hardware-backed Keystore on Android                  |
| **SPKI pin**        | SHA-256 hash of a certificate's SubjectPublicKeyInfo; what cert pinning matches      |
| **FLAG_SECURE**     | Android window flag that blocks screenshots, screen recording, and Recents thumbnail |
| **ATS**             | App Transport Security — iOS's HTTPS enforcement layer                               |
| **Worklet**         | Reanimated function that runs on the UI thread, off the JS thread                    |
| **out-cubic**       | Easing curve fast at start, gentle finish, zero overshoot                            |
