import { AccountProfile } from '../entities/Card';

export interface AccountRepository {
  getProfile(): Promise<AccountProfile>;
}
