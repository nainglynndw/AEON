import { Transaction, TransactionFilters } from '../entities/Transaction';

export interface TransactionRepository {
  getTransactions(filters?: TransactionFilters): Promise<Transaction[]>;
  addTransaction(transaction: Omit<Transaction, 'refId' | 'transferDate'>): Promise<Transaction>;
}
