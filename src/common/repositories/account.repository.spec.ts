import { Test, TestingModule } from '@nestjs/testing';
import { CommonModule } from '../common.module';
import { AccountRepository } from './account.repository';
import { Account } from '../entities/account.entity';

describe('AccountRepository', () => {
  let repository: AccountRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [CommonModule],
    }).compile();

    repository = module.get<AccountRepository>(AccountRepository);
  });

  afterEach(() => {
    repository['accounts'].clear();
    repository['locks'].clear();
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('create', () => {
    it('should create and store an account', () => {
      const account = new Account('1', 'John Doe', 1000);
      const result = repository.create(account);

      expect(result).toBe(account);
      expect(repository.findById('1')).toBe(account);
    });
  });

  describe('findById', () => {
    it('should find an account by id', () => {
      const account = new Account('1', 'John Doe', 1000);
      repository.create(account);

      const result = repository.findById('1');

      expect(result).toBe(account);
    });

    it('should return undefined for non-existent account', () => {
      const result = repository.findById('non-existent');
      expect(result).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all accounts', () => {
      const account1 = new Account('1', 'John Doe', 1000);
      const account2 = new Account('2', 'Jane Doe', 2000);

      repository.create(account1);
      repository.create(account2);

      const result = repository.findAll();

      expect(result).toHaveLength(2);
      expect(result).toContain(account1);
      expect(result).toContain(account2);
    });
  });

  describe('update', () => {
    it('should update an account', () => {
      const account = new Account('1', 'John Doe', 1000);
      repository.create(account);

      account.balance = 2000;
      const result = repository.update(account);

      expect(result.balance).toBe(2000);
      expect(repository.findById('1').balance).toBe(2000);
    });
  });

  describe('delete', () => {
    it('should delete an account', () => {
      const account = new Account('1', 'John Doe', 1000);
      repository.create(account);

      const result = repository.delete('1');

      expect(result).toBe(true);
      expect(repository.findById('1')).toBeUndefined();
    });

    it('should return false when deleting non-existent account', () => {
      const result = repository.delete('non-existent');
      expect(result).toBe(false);
    });
  });

  describe('locking mechanism', () => {
    it('should acquire and release lock', async () => {
      await repository.acquireLock('account-1');
      expect(repository['locks'].get('account-1')).toBe(true);

      repository.releaseLock('account-1');
      expect(repository['locks'].get('account-1')).toBe(false);
    });

    it('should acquire multiple locks in sorted order', async () => {
      await repository.acquireMultipleLocks(['account-2', 'account-1']);

      expect(repository['locks'].get('account-1')).toBe(true);
      expect(repository['locks'].get('account-2')).toBe(true);
    });

    it('should release multiple locks', async () => {
      await repository.acquireMultipleLocks(['account-1', 'account-2']);
      repository.releaseMultipleLocks(['account-1', 'account-2']);

      expect(repository['locks'].get('account-1')).toBe(false);
      expect(repository['locks'].get('account-2')).toBe(false);
    });
  });
});
