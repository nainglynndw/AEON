import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { Transaction, TransactionCategory, TransactionFilters } from '../../domain/entities/Transaction';
import { AccountProfile } from '../../../account/domain/entities/Card';
import { dependencies } from '../../../../core/utils/dependencies';
import { secureStorage, SessionPayload } from '../../../../core/security';

const INITIAL_BALANCE = 6245.5;

interface AppState {
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  session: SessionPayload | null;
  bootstrapSession: () => Promise<void>;
  signIn: (session: SessionPayload) => Promise<void>;
  resetSession: () => Promise<void>;

  profile: AccountProfile | null;
  fetchProfile: () => Promise<void>;
  isCardFrozen: boolean;
  toggleFreezeCard: () => void;

  balance: number;
  incomeThisMonth: number;
  expensesThisMonth: number;

  transactions: Transaction[];
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  filters: TransactionFilters;
  selectedTransaction: Transaction | null;

  fetchTransactions: () => Promise<void>;
  setFilters: (filters: Partial<TransactionFilters>) => void;
  clearFilters: () => void;
  sendMoney: (
    recipientName: string,
    amount: number,
    transferName: string,
    category: TransactionCategory,
  ) => Promise<boolean>;
  setSelectedTransaction: (tx: Transaction | null) => void;
}

const defaultFilters: TransactionFilters = {
  searchQuery: '',
  type: 'all',
  category: 'all',
};

const initialDataState = {
  profile: null as AccountProfile | null,
  isCardFrozen: false,
  balance: INITIAL_BALANCE,
  incomeThisMonth: 0,
  expensesThisMonth: 0,
  transactions: [] as Transaction[],
  isLoading: false,
  isSending: false,
  error: null as string | null,
  filters: defaultFilters,
  selectedTransaction: null as Transaction | null,
};

interface Analytics {
  income: number;
  expense: number;
  balance: number;
}

function computeAnalytics(txs: Transaction[]): Analytics {
  let income = 0;
  let expense = 0;
  for (const t of txs) {
    if (t.type === 'incoming') {
      income += t.amount;
    } else {
      expense += Math.abs(t.amount);
    }
  }
  return {
    income: parseFloat(income.toFixed(2)),
    expense: parseFloat(expense.toFixed(2)),
    balance: parseFloat((INITIAL_BALANCE + income - expense).toFixed(2)),
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  ...initialDataState,
  isAuthenticated: false,
  isBootstrapping: true,
  session: null,

  bootstrapSession: async () => {
    try {
      const session = await secureStorage.getSession();
      set({
        session,
        isAuthenticated: session !== null,
        isBootstrapping: false,
      });
    } catch {
      set({ session: null, isAuthenticated: false, isBootstrapping: false });
    }
  },

  signIn: async (session) => {
    await secureStorage.saveSession(session);
    set({ session, isAuthenticated: true });
  },

  resetSession: async () => {
    try {
      await secureStorage.clear();
    } catch {
    }
    set({ ...initialDataState, isAuthenticated: false, session: null });
  },

  fetchProfile: async () => {
    try {
      const profile = await dependencies.accountRepository.getProfile();
      set({ profile });
    } catch {
    }
  },

  toggleFreezeCard: () => set((state) => ({ isCardFrozen: !state.isCardFrozen })),

  fetchTransactions: async () => {
    set({ isLoading: true, error: null });
    try {
      const txs = await dependencies.transactionRepository.getTransactions(get().filters);
      const { income, expense, balance } = computeAnalytics(txs);
      set({
        transactions: txs,
        incomeThisMonth: income,
        expensesThisMonth: expense,
        balance,
        isLoading: false,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch transactions';
      set({ error: message, isLoading: false });
    }
  },

  setFilters: (newFilters) => {
    set((state) => ({ filters: { ...state.filters, ...newFilters } }));
    void get().fetchTransactions();
  },

  clearFilters: () => {
    set({ filters: defaultFilters });
    void get().fetchTransactions();
  },

  setSelectedTransaction: (selectedTransaction) => set({ selectedTransaction }),

  sendMoney: async (recipientName, amount, transferName, category) => {
    set({ isSending: true });
    try {
      const targetAmount = -Math.abs(amount);
      const addedTx = await dependencies.transactionRepository.addTransaction({
        recipientName,
        transferName,
        amount: targetAmount,
        category,
        type: 'outgoing',
      });

      set((state) => {
        const nextTxs = [addedTx, ...state.transactions];
        const { income, expense, balance } = computeAnalytics(nextTxs);
        return {
          transactions: nextTxs,
          incomeThisMonth: income,
          expensesThisMonth: expense,
          balance,
          isSending: false,
        };
      });

      return true;
    } catch {
      set({ isSending: false });
      return false;
    }
  },
}));

export const useIsAuthenticated = () => useAppStore((s) => s.isAuthenticated);
export const useIsBootstrapping = () => useAppStore((s) => s.isBootstrapping);
export const useSession = () => useAppStore((s) => s.session);
export const useBalance = () => useAppStore((s) => s.balance);
export const useTransactions = () => useAppStore(useShallow((s) => s.transactions));
export const useFilters = () => useAppStore(useShallow((s) => s.filters));
export const useIsLoading = () => useAppStore((s) => s.isLoading);
export const useIsSending = () => useAppStore((s) => s.isSending);
export const useIsCardFrozen = () => useAppStore((s) => s.isCardFrozen);
export const useSelectedTransaction = () => useAppStore((s) => s.selectedTransaction);
export const useIncomeExpense = () =>
  useAppStore(useShallow((s) => ({ income: s.incomeThisMonth, expense: s.expensesThisMonth })));
export const useProfile = () => useAppStore((s) => s.profile);
