export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAW = 'WITHDRAW',
  TRANSFER = 'TRANSFER',
}

export class Transaction {
  id: string;
  type: TransactionType;
  fromAccountId: string | null;
  toAccountId: string | null;
  amount: number;
  timestamp: Date;
  description: string;

  constructor(
    id: string,
    type: TransactionType,
    fromAccountId: string | null,
    toAccountId: string | null,
    amount: number,
    description: string,
  ) {
    this.id = id;
    this.type = type;
    this.fromAccountId = fromAccountId;
    this.toAccountId = toAccountId;
    this.amount = amount;
    this.timestamp = new Date();
    this.description = description;
  }
}
