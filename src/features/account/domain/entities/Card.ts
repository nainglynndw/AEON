export interface DebitCard {
  last4: string;
  holderName: string;

  expiry: string;
  brand: 'VISA' | 'MASTERCARD';
}

export interface AccountProfile {
  fullName: string;
  card: DebitCard;
}
