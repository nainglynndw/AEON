import { TransactionRepositoryImpl } from '../../features/transactions/data/repository/TransactionRepositoryImpl';
import { TransactionRepository } from '../../features/transactions/domain/repository/TransactionRepository';
import { AccountRepositoryImpl } from '../../features/account/data/repository/AccountRepositoryImpl';
import { AccountRepository } from '../../features/account/domain/repository/AccountRepository';

class DependencyRegistry {
  private _transactionRepository: TransactionRepository;
  private _accountRepository: AccountRepository;

  constructor() {
    this._transactionRepository = new TransactionRepositoryImpl();
    this._accountRepository = new AccountRepositoryImpl();
  }

  get transactionRepository(): TransactionRepository {
    return this._transactionRepository;
  }

  get accountRepository(): AccountRepository {
    return this._accountRepository;
  }
}

export const dependencies = new DependencyRegistry();
