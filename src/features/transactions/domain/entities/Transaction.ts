export type TransactionCategory =
  | 'salary'
  | 'invoice'
  | 'refund'
  | 'bonus'
  | 'food'
  | 'shopping'
  | 'bills'
  | 'transfer';

export interface Transaction {
  refId: string;
  transferDate: string;
  recipientName: string;
  transferName: string;
  amount: number;
  category: TransactionCategory;
  type: 'incoming' | 'outgoing';
}

export interface TransactionFilters {
  searchQuery?: string;
  type?: 'all' | 'incoming' | 'outgoing';
  category?: TransactionCategory | 'all';
}
