# AEON Bank Mobile

[![CI](https://github.com/nainglynndw/AEON/actions/workflows/ci.yml/badge.svg)](https://github.com/nainglynndw/AEON/actions/workflows/ci.yml)

A React Native banking-app demo for the AEON Bank Mobile Engineer assessment. Built with strict TypeScript, Clean Architecture, hardware-backed credential storage, screen-capture protection, and Reanimated 4 worklets.

> **Full system design lives in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).** This README is the quick-start.

---

## Screenshots

<table>
  <tr>
    <td align="center">
      <img src="assets/screenshots/Auth.png" width="220" alt="Biometric login screen" /><br/>
      <sub><b>Biometric login</b><br/>Animated concentric ripples</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/Home_Visa_Front.png" width="220" alt="Dashboard with card front" /><br/>
      <sub><b>Dashboard</b><br/>Balance, card, quick actions</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/Home_Visa_Back.png" width="220" alt="Card back after flip" /><br/>
      <sub><b>Card flip</b><br/>3D rotateY animation</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/Home_Freeze_State.png" width="220" alt="Frozen card overlay" /><br/>
      <sub><b>Freeze card</b><br/>Glassmorphic overlay</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/Home_Analytic_Section.png" width="220" alt="Flow analytics chart" /><br/>
      <sub><b>Flow analytics</b><br/>Custom SVG bezier chart</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/Send_Money_Modal.png" width="220" alt="Send money modal" /><br/>
      <sub><b>Send money</b><br/>Form with keyboard avoidance</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/Transaction_List_All.png" width="220" alt="Transaction list, all flows" /><br/>
      <sub><b>Transactions</b><br/>Search · filters · staggered enter</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/Transaction_List_Filter_MoneyIn.png" width="220" alt="Filter money in" /><br/>
      <sub><b>Filter — Money In</b><br/>Layout transitions on filter change</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/Transaction_List_Filter_MoneyOut.png" width="220" alt="Filter money out" /><br/>
      <sub><b>Filter — Money Out</b><br/>LinearTransition out-cubic</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/screenshots/Transaction_Details.png" width="220" alt="Receipt details" /><br/>
      <sub><b>Receipt</b><br/>SlideInDown reveal</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/Share.png" width="220" alt="Share receipt sheet" /><br/>
      <sub><b>Share receipt</b><br/>Native share sheet</sub>
    </td>
    <td align="center">
      <img src="assets/screenshots/Prevent_Screenshot.png" width="220" alt="Screenshot blocked, blank capture" /><br/>
      <sub><b>Screenshot blocked</b><br/>FLAG_SECURE → blank capture</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="3">
      <img src="assets/screenshots/Prevent_Recent_Snapshot.png" width="220" alt="Recents snapshot blocked" /><br/>
      <sub><b>Recents snapshot blocked</b> — capture-protection blanks the recents thumbnail</sub>
    </td>
  </tr>
</table>

---

## Highlights

- **Clean Architecture** — domain/data/presentation split per feature; swap mocks for HTTP in one DI file
- **Strict TypeScript** — `strict`, `noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`
- **Strict ESLint** — exhaustive-deps as error, no-shadow, no-explicit-any/unused-vars as errors
- **Banking-grade security** — Keystore/Keychain credentials, FLAG_SECURE, idle session timeout, anti-tamper checks, HTTPS-only with pinning-ready HTTP client
- **Reanimated 4 worklets** — card flip, ripple login, list stagger, layout transitions — all on the UI thread
- **Per-field zustand selectors** — granular re-renders, no global store destructure

---

## Stack

| Layer              | Choice                                                         |
| ------------------ | -------------------------------------------------------------- |
| Runtime            | React Native 0.85 · React 19.2 · Hermes                        |
| Language           | TypeScript 5.8 (strict)                                        |
| Animation          | Reanimated 4.3 · `react-native-worklets`                       |
| Navigation         | `@react-navigation/native-stack` 7.x with `RootStackParamList` |
| State              | Zustand 5 with `useShallow`                                    |
| Vectors            | `react-native-svg` 15                                          |
| Secure storage     | `react-native-keychain` 10                                     |
| Integrity checks   | `jail-monkey` 2.8                                              |
| Capture protection | `react-native-capture-protection` 2.4                          |
| Crypto             | `react-native-get-random-values` 2.0                           |
| Safe areas         | `react-native-safe-area-context` 5.5                           |

---

## Prerequisites

- **Node** ≥ 22.11
- **Java** 17 (Android Gradle Plugin 8 requirement)
- **Android Studio** with SDK 36 + emulator
- **Xcode** 15+ (for iOS, macOS only)
- **CocoaPods** (`gem install cocoapods` or `brew install cocoapods`)

---

## Setup

```bash
git clone <repo-url> && cd AeonBank
npm install

# iOS only — required after every native dep change
cd ios && pod install && cd ..
```

---

## Running

### Android

```bash
# emulator running OR device with USB debugging
npm run android
```

If you get _"Could not resolve project :react-native-capture-protection"_, the flavor strategy is already in [`android/app/build.gradle`](android/app/build.gradle); just run `./gradlew clean` once.

### iOS

```bash
npm run ios
```

---

## Verification gates

Both must exit zero before any commit.

```bash
npm run typecheck   # npx tsc --noEmit
npm run lint        # npx eslint . --ext .ts,.tsx
```

Current state: **0 errors, 0 warnings** on both.

### Git hooks (Husky)

`husky` + `lint-staged` installed via the `prepare` script — runs automatically after `npm install`.

| Hook                                                  | Runs                                                                                                                             |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `pre-commit` ([.husky/pre-commit](.husky/pre-commit)) | `lint-staged` — ESLint `--fix --max-warnings=0` + Prettier on staged `.ts`/`.tsx`; Prettier on staged `.js`/`.json`/`.md`/`.yml` |
| `pre-push` ([.husky/pre-push](.husky/pre-push))       | `npm run typecheck` — strict `tsc --noEmit` over the whole project                                                               |

The pre-commit step is fast (only staged files). The pre-push step is the heavier full-project typecheck — it runs once before the network call instead of slowing every commit. Bypass either with `--no-verify` if you genuinely need to (e.g., committing a WIP branch).

### Continuous Integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and PR to `main`:

| Job                             | Steps                                                                                   | Purpose                                                            |
| ------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **verify**                      | `npm ci` → `npm run typecheck` → `npm run lint`                                         | Catches type/lint regressions before they merge                    |
| **android** (depends on verify) | Setup JDK 17 + Node 22, Gradle cache, `./gradlew assembleDebug`, upload APK as artifact | Proves a real debug APK builds end-to-end on a clean Ubuntu runner |

The debug APK is published as a CI artifact named `aeonbank-debug-<sha>` and retained for 7 days. Trigger a manual run with the **workflow_dispatch** button on the Actions tab.

---

## Project layout (summary)

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full tree, layer rules, and data-flow diagrams.

```
src/
├── core/                  ← components, theme, navigation types, security, network, DI
└── features/
    ├── account/           ← AccountProfile + DebitCard domain
    ├── auth/              ← BiometricLoginScreen
    ├── dashboard/         ← orchestrator + 6 sub-components
    └── transactions/      ← domain/data/presentation, store, list + detail
```

---

## Security at a glance

| Concern                 | Implementation                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| At-rest credentials     | Keychain/Keystore with `WHEN_UNLOCKED_THIS_DEVICE_ONLY` + hardware-backed strict → software soft fallback                         |
| Screenshots / recording | `react-native-capture-protection` sets `FLAG_SECURE` on Android, Secure Enclave overlay on iOS                                    |
| HTTPS                   | `usesCleartextTraffic=false` + `NSAllowsArbitraryLoads=false`; debug variant whitelists Metro hosts only                          |
| Cert pinning            | `react-native-ssl-pinning` lazily required in [`httpClient.ts`](src/core/network/httpClient.ts) — populate `SSL_PINS` to activate |
| Rooted / jailbroken     | `jail-monkey` checks on boot; release builds refuse to mount                                                                      |
| Session timeout         | 5 min foreground / 30 s background → `resetSession()`                                                                             |
| Cryptographic random    | `crypto.getRandomValues` via `react-native-get-random-values`                                                                     |

Full threat model in [§5 of ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Common tasks

### Reset Metro cache after dep changes

```bash
npx react-native start --reset-cache
```

### Force-reinstall the Android APK (after native code changes)

```bash
adb uninstall com.aeonbank
cd android && ./gradlew clean && cd ..
npm run android
```

### Verify FLAG_SECURE is active

```bash
adb shell input keyevent KEYCODE_SYSRQ
adb shell ls -lt /sdcard/Pictures/Screenshots/  # no new file when AEON is foreground
```

### Check current session in keychain

There is no JS API to read the keychain externally on purpose — use the in-app `bootstrapSession()` path or attach a debugger to inspect store state.

---

## Production checklist

Before shipping, complete the items in [§12 of ARCHITECTURE.md](docs/ARCHITECTURE.md#12-production-launch-checklist):

1. Replace `BASE_URL`
2. Populate `SSL_PINS` (primary + backup)
3. Mirror pins into `network_security_config.xml`
4. Swap simulated biometric tap for real `react-native-biometrics`
5. Connect `signIn()` to real `/auth/login`
6. Replace mock repositories with HTTP-backed ones
7. Test release-build debugger guard on a clean device
8. Test FLAG_SECURE behaviour on real Android hardware (emulator Recents preview is unreliable)
9. Test integrity check on a rooted test device

---

## Documentation

- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** — full system design, threat model, data-flow diagrams, performance notes, glossary

---

## License

Assessment project — not licensed for redistribution.
