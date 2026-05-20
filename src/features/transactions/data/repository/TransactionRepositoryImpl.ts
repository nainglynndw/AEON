import { Transaction, TransactionFilters } from '../../domain/entities/Transaction';
import { TransactionRepository } from '../../domain/repository/TransactionRepository';

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    refId: '123ABC',
    transferDate: '2024-10-15T12:34:56Z',
    recipientName: 'John Doe',
    transferName: 'Salary Payment',
    amount: 1500.00,
    category: 'salary',
    type: 'incoming',
  },
  {
    refId: '456DEF',
    transferDate: '2024-09-21T09:12:45Z',
    recipientName: 'Jane Smith',
    transferName: 'Invoice Payment',
    amount: 2300.75,
    category: 'invoice',
    type: 'incoming',
  },
  {
    refId: '789GHI',
    transferDate: '2024-10-05T16:18:30Z',
    recipientName: 'Robert Brown',
    transferName: 'Refund',
    amount: -500.00,
    category: 'refund',
    type: 'outgoing',
  },
  {
    refId: '101JKL',
    transferDate: '2024-08-30T11:47:22Z',
    recipientName: 'Emily Davis',
    transferName: 'Bonus Payment',
    amount: 1200.00,
    category: 'bonus',
    type: 'incoming',
  },
  {
    refId: '202MNO',
    transferDate: '2024-10-18T20:15:00Z',
    recipientName: 'Starbucks AEON',
    transferName: 'Coffee & Pastries',
    amount: -24.50,
    category: 'food',
    type: 'outgoing',
  },
  {
    refId: '303PQR',
    transferDate: '2024-10-20T14:30:10Z',
    recipientName: 'Apple Store',
    transferName: 'iPad Accessories',
    amount: -299.00,
    category: 'shopping',
    type: 'outgoing',
  },
  {
    refId: '404STU',
    transferDate: '2024-10-22T08:00:00Z',
    recipientName: 'Tenaga Nasional',
    transferName: 'Electricity Bill',
    amount: -180.20,
    category: 'bills',
    type: 'outgoing',
  },
  {
    refId: '505VWX',
    transferDate: '2024-10-24T18:45:30Z',
    recipientName: 'Grab Ride',
    transferName: 'Transport Fees',
    amount: -45.00,
    category: 'transfer',
    type: 'outgoing',
  },
];

export class TransactionRepositoryImpl implements TransactionRepository {
  private transactions: Transaction[] = [...INITIAL_TRANSACTIONS];

  private delay(ms: number): Promise<void> {
    return new Promise<void>(resolve => setTimeout(() => resolve(), ms));
  }

  async getTransactions(filters?: TransactionFilters): Promise<Transaction[]> {
    await this.delay(800);

    let result = [...this.transactions];

    if (filters) {
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        result = result.filter(
          t =>
            t.transferName.toLowerCase().includes(query) ||
            t.recipientName.toLowerCase().includes(query) ||
            t.refId.toLowerCase().includes(query)
        );
      }

      if (filters.type && filters.type !== 'all') {
        result = result.filter(t => t.type === filters.type);
      }

      if (filters.category && filters.category !== 'all') {
        result = result.filter(t => t.category === filters.category);
      }
    }

    return result.sort(
      (a, b) => new Date(b.transferDate).getTime() - new Date(a.transferDate).getTime()
    );
  }

  async addTransaction(
    transaction: Omit<Transaction, 'refId' | 'transferDate'>
  ): Promise<Transaction> {
    await this.delay(1000);

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

    const cryptoApi = (globalThis as { crypto?: { getRandomValues: (arr: Uint8Array) => Uint8Array } }).crypto;
    const bytes = new Uint8Array(6);
    if (cryptoApi) {
      cryptoApi.getRandomValues(bytes);
    } else {
      throw new Error('crypto.getRandomValues unavailable — did you import react-native-get-random-values?');
    }
    let refId = '';
    for (let i = 0; i < bytes.length; i++) {
      refId += chars.charAt(bytes[i]! % chars.length);
    }

    const newTx: Transaction = {
      ...transaction,
      refId,
      transferDate: new Date().toISOString(),
    };

    this.transactions.unshift(newTx);
    return newTx;
  }
}
