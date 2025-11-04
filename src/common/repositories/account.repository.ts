import { Injectable } from '@nestjs/common';
import { Account } from '../entities/account.entity';

@Injectable()
export class AccountRepository {
  private accounts: Map<string, Account> = new Map();
  private locks: Map<string, boolean> = new Map();

  create(account: Account): Account {
    this.accounts.set(account.id, account);
    return account;
  }

  findById(id: string): Account | undefined {
    return this.accounts.get(id);
  }

  findAll(): Account[] {
    return Array.from(this.accounts.values());
  }

  update(account: Account): Account {
    account.updatedAt = new Date();
    this.accounts.set(account.id, account);
    return account;
  }

  delete(id: string): boolean {
    return this.accounts.delete(id);
  }

  // Locking mechanism for atomic transactions
  async acquireLock(accountId: string): Promise<void> {
    while (this.locks.get(accountId)) {
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    this.locks.set(accountId, true);
  }

  releaseLock(accountId: string): void {
    this.locks.set(accountId, false);
  }

  async acquireMultipleLocks(accountIds: string[]): Promise<void> {
    // Sort account IDs to prevent deadlock
    const sortedIds = [...accountIds].sort();
    for (const id of sortedIds) {
      await this.acquireLock(id);
    }
  }

  releaseMultipleLocks(accountIds: string[]): void {
    for (const id of accountIds) {
      this.releaseLock(id);
    }
  }
}
