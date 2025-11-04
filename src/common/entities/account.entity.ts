export class Account {
  id: string;
  name: string;
  balance: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(id: string, name: string, balance: number) {
    this.id = id;
    this.name = name;
    this.balance = balance;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}
