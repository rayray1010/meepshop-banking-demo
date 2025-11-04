import { Injectable } from '@nestjs/common';
import { Transaction } from '../common/entities/transaction.entity';
import { TransactionRepository } from '../common/repositories/transaction.repository';

@Injectable()
export class TransactionService {
  constructor(private readonly transactionRepository: TransactionRepository) {}

  getTransactionsByAccountId(accountId: string): Transaction[] {
    return this.transactionRepository.findByAccountId(accountId);
  }

  getAllTransactions(): Transaction[] {
    return this.transactionRepository.findAll();
  }

  getTransactionById(id: string): Transaction | undefined {
    return this.transactionRepository.findById(id);
  }
}
