import { Test, TestingModule } from '@nestjs/testing';
import { TransactionService } from './transaction.service';
import { CommonModule } from '../common/common.module';
import { TransactionRepository } from '../common/repositories/transaction.repository';
import {
  Transaction,
  TransactionType,
} from '../common/entities/transaction.entity';

describe('TransactionService', () => {
  let service: TransactionService;
  let repository: TransactionRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [CommonModule],
      providers: [TransactionService],
    }).compile();

    service = module.get<TransactionService>(TransactionService);
    repository = module.get<TransactionRepository>(TransactionRepository);
  });

  afterEach(() => {
    repository['transactions'].clear();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getTransactionsByAccountId', () => {
    it('should return transactions for a specific account', () => {
      const transaction1 = new Transaction(
        '1',
        TransactionType.DEPOSIT,
        null,
        'account-1',
        100,
        'Deposit',
      );
      const transaction2 = new Transaction(
        '2',
        TransactionType.WITHDRAW,
        'account-1',
        null,
        50,
        'Withdraw',
      );
      const transaction3 = new Transaction(
        '3',
        TransactionType.DEPOSIT,
        null,
        'account-2',
        200,
        'Deposit',
      );

      repository.create(transaction1);
      repository.create(transaction2);
      repository.create(transaction3);

      const result = service.getTransactionsByAccountId('account-1');

      expect(result).toHaveLength(2);
      expect(result.map((t) => t.id)).toEqual(['1', '2']);
    });

    it('should return empty array for account with no transactions', () => {
      const result = service.getTransactionsByAccountId('non-existent-account');
      expect(result).toEqual([]);
    });
  });

  describe('getAllTransactions', () => {
    it('should return all transactions', () => {
      const transaction1 = new Transaction(
        '1',
        TransactionType.DEPOSIT,
        null,
        'account-1',
        100,
        'Deposit',
      );
      const transaction2 = new Transaction(
        '2',
        TransactionType.TRANSFER,
        'account-1',
        'account-2',
        50,
        'Transfer',
      );

      repository.create(transaction1);
      repository.create(transaction2);

      const result = service.getAllTransactions();

      expect(result).toHaveLength(2);
    });
  });

  describe('getTransactionById', () => {
    it('should return transaction by id', () => {
      const transaction = new Transaction(
        '1',
        TransactionType.DEPOSIT,
        null,
        'account-1',
        100,
        'Deposit',
      );
      repository.create(transaction);

      const result = service.getTransactionById('1');

      expect(result).toBeDefined();
      expect(result.id).toBe('1');
    });

    it('should return undefined for non-existent transaction', () => {
      const result = service.getTransactionById('non-existent');
      expect(result).toBeUndefined();
    });
  });
});
