import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Account } from '../common/entities/account.entity';
import {
  Transaction,
  TransactionType,
} from '../common/entities/transaction.entity';
import { AccountRepository } from '../common/repositories/account.repository';
import { TransactionRepository } from '../common/repositories/transaction.repository';
import { AccountNotFoundException } from '../common/exceptions/account-not-found.exception';
import { InsufficientBalanceException } from '../common/exceptions/insufficient-balance.exception';
import { CreateAccountDto } from './dto/create-account.dto';
import { DepositDto } from './dto/deposit.dto';
import { WithdrawDto } from './dto/withdraw.dto';
import { TransferDto } from './dto/transfer.dto';

@Injectable()
export class AccountService {
  constructor(
    private readonly accountRepository: AccountRepository,
    private readonly transactionRepository: TransactionRepository,
  ) {}

  createAccount(createAccountDto: CreateAccountDto): Account {
    const account = new Account(
      uuidv4(),
      createAccountDto.name,
      createAccountDto.balance,
    );
    return this.accountRepository.create(account);
  }

  getAccount(id: string): Account {
    const account = this.accountRepository.findById(id);
    if (!account) {
      throw new AccountNotFoundException(id);
    }
    return account;
  }

  getAllAccounts(): Account[] {
    return this.accountRepository.findAll();
  }

  async deposit(accountId: string, depositDto: DepositDto): Promise<Account> {
    await this.accountRepository.acquireLock(accountId);
    try {
      const account = this.getAccount(accountId);
      account.balance += depositDto.amount;

      // Record transaction
      const transaction = new Transaction(
        uuidv4(),
        TransactionType.DEPOSIT,
        null,
        accountId,
        depositDto.amount,
        `Deposit to account ${accountId}`,
      );
      this.transactionRepository.create(transaction);

      return this.accountRepository.update(account);
    } finally {
      this.accountRepository.releaseLock(accountId);
    }
  }

  async withdraw(
    accountId: string,
    withdrawDto: WithdrawDto,
  ): Promise<Account> {
    await this.accountRepository.acquireLock(accountId);
    try {
      const account = this.getAccount(accountId);

      if (account.balance < withdrawDto.amount) {
        throw new InsufficientBalanceException(
          accountId,
          account.balance,
          withdrawDto.amount,
        );
      }

      account.balance -= withdrawDto.amount;

      // Record transaction
      const transaction = new Transaction(
        uuidv4(),
        TransactionType.WITHDRAW,
        accountId,
        null,
        withdrawDto.amount,
        `Withdraw from account ${accountId}`,
      );
      this.transactionRepository.create(transaction);

      return this.accountRepository.update(account);
    } finally {
      this.accountRepository.releaseLock(accountId);
    }
  }

  async transfer(transferDto: TransferDto): Promise<{
    fromAccount: Account;
    toAccount: Account;
    transaction: Transaction;
  }> {
    const { fromAccountId, toAccountId, amount } = transferDto;

    if (fromAccountId === toAccountId) {
      throw new Error('Cannot transfer to the same account');
    }

    // Acquire locks on both accounts (sorted to prevent deadlock)
    await this.accountRepository.acquireMultipleLocks([
      fromAccountId,
      toAccountId,
    ]);

    try {
      // Get both accounts
      const fromAccount = this.getAccount(fromAccountId);
      const toAccount = this.getAccount(toAccountId);

      // Check sufficient balance
      if (fromAccount.balance < amount) {
        throw new InsufficientBalanceException(
          fromAccountId,
          fromAccount.balance,
          amount,
        );
      }

      // Perform atomic transfer
      fromAccount.balance -= amount;
      toAccount.balance += amount;

      // Update both accounts
      this.accountRepository.update(fromAccount);
      this.accountRepository.update(toAccount);

      // Record transaction
      const transaction = new Transaction(
        uuidv4(),
        TransactionType.TRANSFER,
        fromAccountId,
        toAccountId,
        amount,
        `Transfer from ${fromAccountId} to ${toAccountId}`,
      );
      this.transactionRepository.create(transaction);

      return { fromAccount, toAccount, transaction };
    } finally {
      this.accountRepository.releaseMultipleLocks([fromAccountId, toAccountId]);
    }
  }
}
