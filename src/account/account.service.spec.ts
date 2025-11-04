import { Test, TestingModule } from '@nestjs/testing';
import { AccountService } from './account.service';
import { CommonModule } from '../common/common.module';
import { AccountRepository } from '../common/repositories/account.repository';
import { TransactionRepository } from '../common/repositories/transaction.repository';
import { AccountNotFoundException } from '../common/exceptions/account-not-found.exception';
import { InsufficientBalanceException } from '../common/exceptions/insufficient-balance.exception';

describe('AccountService', () => {
  let service: AccountService;
  let accountRepository: AccountRepository;
  let transactionRepository: TransactionRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [CommonModule],
      providers: [AccountService],
    }).compile();

    service = module.get<AccountService>(AccountService);
    accountRepository = module.get<AccountRepository>(AccountRepository);
    transactionRepository = module.get<TransactionRepository>(
      TransactionRepository,
    );
  });

  afterEach(() => {
    // Clear repositories after each test
    accountRepository['accounts'].clear();
    transactionRepository['transactions'].clear();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createAccount', () => {
    it('should create a new account', () => {
      const dto = { name: 'John Doe', balance: 1000 };
      const account = service.createAccount(dto);

      expect(account).toBeDefined();
      expect(account.id).toBeDefined();
      expect(account.name).toBe('John Doe');
      expect(account.balance).toBe(1000);
    });

    it('should create account with zero balance', () => {
      const dto = { name: 'Jane Doe', balance: 0 };
      const account = service.createAccount(dto);

      expect(account.balance).toBe(0);
    });
  });

  describe('getAccount', () => {
    it('should return an account by id', () => {
      const created = service.createAccount({
        name: 'John Doe',
        balance: 1000,
      });
      const account = service.getAccount(created.id);

      expect(account).toBeDefined();
      expect(account.id).toBe(created.id);
    });

    it('should throw AccountNotFoundException for non-existent account', () => {
      expect(() => service.getAccount('non-existent-id')).toThrow(
        AccountNotFoundException,
      );
    });
  });

  describe('deposit', () => {
    it('should deposit money to account', async () => {
      const account = service.createAccount({
        name: 'John Doe',
        balance: 1000,
      });
      const updated = await service.deposit(account.id, { amount: 500 });

      expect(updated.balance).toBe(1500);
    });

    it('should create a deposit transaction', async () => {
      const account = service.createAccount({
        name: 'John Doe',
        balance: 1000,
      });
      await service.deposit(account.id, { amount: 500 });

      const transactions = transactionRepository.findByAccountId(account.id);
      expect(transactions).toHaveLength(1);
      expect(transactions[0].amount).toBe(500);
      expect(transactions[0].toAccountId).toBe(account.id);
    });

    it('should throw AccountNotFoundException for non-existent account', async () => {
      await expect(
        service.deposit('non-existent-id', { amount: 500 }),
      ).rejects.toThrow(AccountNotFoundException);
    });
  });

  describe('withdraw', () => {
    it('should withdraw money from account', async () => {
      const account = service.createAccount({
        name: 'John Doe',
        balance: 1000,
      });
      const updated = await service.withdraw(account.id, { amount: 300 });

      expect(updated.balance).toBe(700);
    });

    it('should throw InsufficientBalanceException when balance is insufficient', async () => {
      const account = service.createAccount({ name: 'John Doe', balance: 100 });

      await expect(
        service.withdraw(account.id, { amount: 200 }),
      ).rejects.toThrow(InsufficientBalanceException);
    });

    it('should not allow balance to go negative', async () => {
      const account = service.createAccount({ name: 'John Doe', balance: 100 });

      await expect(
        service.withdraw(account.id, { amount: 100.01 }),
      ).rejects.toThrow(InsufficientBalanceException);
    });

    it('should create a withdraw transaction', async () => {
      const account = service.createAccount({
        name: 'John Doe',
        balance: 1000,
      });
      await service.withdraw(account.id, { amount: 300 });

      const transactions = transactionRepository.findByAccountId(account.id);
      expect(transactions).toHaveLength(1);
      expect(transactions[0].amount).toBe(300);
      expect(transactions[0].fromAccountId).toBe(account.id);
    });
  });

  describe('transfer', () => {
    it('should transfer money between accounts', async () => {
      const account1 = service.createAccount({
        name: 'John Doe',
        balance: 1000,
      });
      const account2 = service.createAccount({
        name: 'Jane Doe',
        balance: 500,
      });

      const result = await service.transfer({
        fromAccountId: account1.id,
        toAccountId: account2.id,
        amount: 300,
      });

      expect(result.fromAccount.balance).toBe(700);
      expect(result.toAccount.balance).toBe(800);
    });

    it('should throw InsufficientBalanceException when balance is insufficient', async () => {
      const account1 = service.createAccount({
        name: 'John Doe',
        balance: 100,
      });
      const account2 = service.createAccount({
        name: 'Jane Doe',
        balance: 500,
      });

      await expect(
        service.transfer({
          fromAccountId: account1.id,
          toAccountId: account2.id,
          amount: 200,
        }),
      ).rejects.toThrow(InsufficientBalanceException);
    });

    it('should throw error when transferring to same account', async () => {
      const account = service.createAccount({
        name: 'John Doe',
        balance: 1000,
      });

      await expect(
        service.transfer({
          fromAccountId: account.id,
          toAccountId: account.id,
          amount: 100,
        }),
      ).rejects.toThrow();
    });

    it('should create a transfer transaction', async () => {
      const account1 = service.createAccount({
        name: 'John Doe',
        balance: 1000,
      });
      const account2 = service.createAccount({
        name: 'Jane Doe',
        balance: 500,
      });

      await service.transfer({
        fromAccountId: account1.id,
        toAccountId: account2.id,
        amount: 300,
      });

      const transactions1 = transactionRepository.findByAccountId(account1.id);
      const transactions2 = transactionRepository.findByAccountId(account2.id);

      expect(transactions1).toHaveLength(1);
      expect(transactions2).toHaveLength(1);
      expect(transactions1[0].id).toBe(transactions2[0].id);
    });

    it('should be atomic - rollback on failure', async () => {
      const account1 = service.createAccount({
        name: 'John Doe',
        balance: 100,
      });
      const account2 = service.createAccount({
        name: 'Jane Doe',
        balance: 500,
      });

      const initialBalance1 = account1.balance;
      const initialBalance2 = account2.balance;

      try {
        await service.transfer({
          fromAccountId: account1.id,
          toAccountId: account2.id,
          amount: 200,
        });
      } catch (error) {
        // Expected to fail
      }

      const updatedAccount1 = service.getAccount(account1.id);
      const updatedAccount2 = service.getAccount(account2.id);

      expect(updatedAccount1.balance).toBe(initialBalance1);
      expect(updatedAccount2.balance).toBe(initialBalance2);
    });
  });

  describe('concurrent transfers', () => {
    it('should handle concurrent transfers atomically', async () => {
      const account1 = service.createAccount({
        name: 'Account 1',
        balance: 1000,
      });
      const account2 = service.createAccount({
        name: 'Account 2',
        balance: 1000,
      });

      // Execute multiple transfers concurrently
      const transfers = [];
      for (let i = 0; i < 10; i++) {
        transfers.push(
          service.transfer({
            fromAccountId: account1.id,
            toAccountId: account2.id,
            amount: 50,
          }),
        );
      }

      await Promise.all(transfers);

      const finalAccount1 = service.getAccount(account1.id);
      const finalAccount2 = service.getAccount(account2.id);

      expect(finalAccount1.balance).toBe(500);
      expect(finalAccount2.balance).toBe(1500);
      expect(finalAccount1.balance + finalAccount2.balance).toBe(2000);
    });
  });
});
