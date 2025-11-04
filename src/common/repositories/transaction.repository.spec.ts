import { Test, TestingModule } from '@nestjs/testing';
import { CommonModule } from '../common.module';
import { TransactionRepository } from './transaction.repository';
import { Transaction, TransactionType } from '../entities/transaction.entity';

describe('TransactionRepository', () => {
  let repository: TransactionRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [CommonModule],
    }).compile();

    repository = module.get<TransactionRepository>(TransactionRepository);
  });

  afterEach(() => {
    repository['transactions'].clear();
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('create', () => {
    it('should create and store a transaction', () => {
      const transaction = new Transaction(
        '1',
        TransactionType.DEPOSIT,
        null,
        'account-1',
        100,
        'Test deposit',
      );

      const result = repository.create(transaction);

      expect(result).toBe(transaction);
      expect(repository.findById('1')).toBe(transaction);
    });
  });

  describe('findById', () => {
    it('should find a transaction by id', () => {
      const transaction = new Transaction(
        '1',
        TransactionType.DEPOSIT,
        null,
        'account-1',
        100,
        'Test deposit',
      );
      repository.create(transaction);

      const result = repository.findById('1');

      expect(result).toBe(transaction);
    });

    it('should return undefined for non-existent transaction', () => {
      const result = repository.findById('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all transactions', () => {
      const transaction1 = new Transaction(
        '1',
        TransactionType.DEPOSIT,
        null,
        'account-1',
        100,
        'Deposit 1',
      );
      const transaction2 = new Transaction(
        '2',
        TransactionType.WITHDRAW,
        'account-1',
        null,
        50,
        'Withdraw 1',
      );

      repository.create(transaction1);
      repository.create(transaction2);

      const result = repository.findAll();

      expect(result).toHaveLength(2);
      expect(result).toContain(transaction1);
      expect(result).toContain(transaction2);
    });

    it('should return empty array when no transactions exist', () => {
      const result = repository.findAll();
      expect(result).toEqual([]);
    });
  });

  describe('findByAccountId', () => {
    it('should find transactions where account is sender', () => {
      const transaction = new Transaction(
        '1',
        TransactionType.WITHDRAW,
        'account-1',
        null,
        100,
        'Test withdraw',
      );
      repository.create(transaction);

      const result = repository.findByAccountId('account-1');

      expect(result).toHaveLength(1);
      expect(result[0]).toBe(transaction);
    });

    it('should find transactions where account is receiver', () => {
      const transaction = new Transaction(
        '1',
        TransactionType.DEPOSIT,
        null,
        'account-1',
        100,
        'Test deposit',
      );
      repository.create(transaction);

      const result = repository.findByAccountId('account-1');

      expect(result).toHaveLength(1);
      expect(result[0]).toBe(transaction);
    });

    it('should find all transactions involving the account', () => {
      const deposit = new Transaction(
        '1',
        TransactionType.DEPOSIT,
        null,
        'account-1',
        100,
        'Deposit',
      );
      const withdraw = new Transaction(
        '2',
        TransactionType.WITHDRAW,
        'account-1',
        null,
        50,
        'Withdraw',
      );
      const transfer = new Transaction(
        '3',
        TransactionType.TRANSFER,
        'account-1',
        'account-2',
        30,
        'Transfer',
      );
      const unrelated = new Transaction(
        '4',
        TransactionType.DEPOSIT,
        null,
        'account-2',
        200,
        'Unrelated',
      );

      repository.create(deposit);
      repository.create(withdraw);
      repository.create(transfer);
      repository.create(unrelated);

      const result = repository.findByAccountId('account-1');

      expect(result).toHaveLength(3);
      expect(result).toContain(deposit);
      expect(result).toContain(withdraw);
      expect(result).toContain(transfer);
      expect(result).not.toContain(unrelated);
    });

    it('should return empty array for account with no transactions', () => {
      const result = repository.findByAccountId('non-existent-account');
      expect(result).toEqual([]);
    });
  });
});
