import { AccountProfile } from '../../domain/entities/Card';
import { AccountRepository } from '../../domain/repository/AccountRepository';

const DEMO_PROFILE: AccountProfile = {
  fullName: 'Naing Lynn',
  card: {
    last4: '8829',
    holderName: 'NAING LYNN',
    expiry: '09/29',
    brand: 'VISA',
  },
};

export class AccountRepositoryImpl implements AccountRepository {
  async getProfile(): Promise<AccountProfile> {
    return DEMO_PROFILE;
  }
}
