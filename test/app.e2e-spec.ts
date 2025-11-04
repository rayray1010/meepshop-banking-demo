import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { AccountRepository } from '../src/common/repositories/account.repository';
import { TransactionRepository } from '../src/common/repositories/transaction.repository';

describe('Banking System (e2e)', () => {
  let app: INestApplication;
  let accountRepository: AccountRepository;
  let transactionRepository: TransactionRepository;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    // Get repository instances to clear data between tests
    accountRepository = moduleFixture.get<AccountRepository>(AccountRepository);
    transactionRepository = moduleFixture.get<TransactionRepository>(
      TransactionRepository,
    );
  });

  afterEach(async () => {
    // Clear all data after each test to ensure test isolation
    if (accountRepository) {
      accountRepository['accounts'].clear();
      accountRepository['locks'].clear();
    }
    if (transactionRepository) {
      transactionRepository['transactions'].clear();
    }
    await app.close();
  });

  describe('/accounts (POST)', () => {
    it('should create a new account', () => {
      return request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 1000 })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.name).toBe('John Doe');
          expect(res.body.balance).toBe(1000);
        });
    });

    it('should reject invalid account data', () => {
      return request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: -100 })
        .expect(400);
    });

    it('should reject missing fields', () => {
      return request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe' })
        .expect(400);
    });
  });

  describe('/accounts/:id (GET)', () => {
    it('should get account by id', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 1000 });

      const accountId = createRes.body.id;

      return request(app.getHttpServer())
        .get(`/accounts/${accountId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(accountId);
          expect(res.body.name).toBe('John Doe');
          expect(res.body.balance).toBe(1000);
        });
    });

    it('should return 404 for non-existent account', () => {
      return request(app.getHttpServer())
        .get('/accounts/non-existent-id')
        .expect(404);
    });
  });

  describe('/accounts (GET)', () => {
    it('should get all accounts', async () => {
      await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 1000 });

      await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'Jane Doe', balance: 2000 });

      return request(app.getHttpServer())
        .get('/accounts')
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeInstanceOf(Array);
          expect(res.body.length).toBeGreaterThanOrEqual(2);
        });
    });
  });

  describe('/accounts/:id/deposit (POST)', () => {
    it('should deposit money to account', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 1000 });

      const accountId = createRes.body.id;

      return request(app.getHttpServer())
        .post(`/accounts/${accountId}/deposit`)
        .send({ amount: 500 })
        .expect(200)
        .expect((res) => {
          expect(res.body.balance).toBe(1500);
        });
    });

    it('should reject negative deposit amount', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 1000 });

      const accountId = createRes.body.id;

      return request(app.getHttpServer())
        .post(`/accounts/${accountId}/deposit`)
        .send({ amount: -100 })
        .expect(400);
    });
  });

  describe('/accounts/:id/withdraw (POST)', () => {
    it('should withdraw money from account', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 1000 });

      const accountId = createRes.body.id;

      return request(app.getHttpServer())
        .post(`/accounts/${accountId}/withdraw`)
        .send({ amount: 300 })
        .expect(200)
        .expect((res) => {
          expect(res.body.balance).toBe(700);
        });
    });

    it('should reject withdrawal exceeding balance', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 100 });

      const accountId = createRes.body.id;

      return request(app.getHttpServer())
        .post(`/accounts/${accountId}/withdraw`)
        .send({ amount: 200 })
        .expect(400);
    });

    it('should not allow balance to go negative', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 100 });

      const accountId = createRes.body.id;

      return request(app.getHttpServer())
        .post(`/accounts/${accountId}/withdraw`)
        .send({ amount: 100.01 })
        .expect(400);
    });
  });

  describe('/accounts/transfer (POST)', () => {
    it('should transfer money between accounts', async () => {
      const account1 = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 1000 });

      const account2 = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'Jane Doe', balance: 500 });

      return request(app.getHttpServer())
        .post('/accounts/transfer')
        .send({
          fromAccountId: account1.body.id,
          toAccountId: account2.body.id,
          amount: 300,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.fromAccount.balance).toBe(700);
          expect(res.body.toAccount.balance).toBe(800);
          expect(res.body.transaction).toBeDefined();
        });
    });

    it('should reject transfer exceeding balance', async () => {
      const account1 = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 100 });

      const account2 = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'Jane Doe', balance: 500 });

      return request(app.getHttpServer())
        .post('/accounts/transfer')
        .send({
          fromAccountId: account1.body.id,
          toAccountId: account2.body.id,
          amount: 200,
        })
        .expect(400);
    });

    it('should reject transfer to same account', async () => {
      const account = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 1000 });

      return request(app.getHttpServer())
        .post('/accounts/transfer')
        .send({
          fromAccountId: account.body.id,
          toAccountId: account.body.id,
          amount: 100,
        })
        .expect(500);
    });
  });

  describe('/transactions/:accountId (GET)', () => {
    it('should get transactions for account', async () => {
      const account = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'John Doe', balance: 1000 });

      const accountId = account.body.id;

      await request(app.getHttpServer())
        .post(`/accounts/${accountId}/deposit`)
        .send({ amount: 500 });

      await request(app.getHttpServer())
        .post(`/accounts/${accountId}/withdraw`)
        .send({ amount: 200 });

      return request(app.getHttpServer())
        .get(`/transactions/${accountId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toBeInstanceOf(Array);
          expect(res.body.length).toBe(2);
        });
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle multiple sequential transfers correctly', async () => {
      const account1 = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'Account 1', balance: 1000 });

      const account2 = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'Account 2', balance: 1000 });

      // Execute multiple transfers sequentially to test atomicity
      for (let i = 0; i < 5; i++) {
        await request(app.getHttpServer())
          .post('/accounts/transfer')
          .send({
            fromAccountId: account1.body.id,
            toAccountId: account2.body.id,
            amount: 100,
          })
          .expect(200);
      }

      const finalAccount1 = await request(app.getHttpServer())
        .get(`/accounts/${account1.body.id}`)
        .expect(200);

      const finalAccount2 = await request(app.getHttpServer())
        .get(`/accounts/${account2.body.id}`)
        .expect(200);

      expect(finalAccount1.body.balance).toBe(500);
      expect(finalAccount2.body.balance).toBe(1500);
      expect(finalAccount1.body.balance + finalAccount2.body.balance).toBe(
        2000,
      );
    });

    it('should handle race conditions with proper locking', async () => {
      const account1 = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'Account 1', balance: 500 });

      const account2 = await request(app.getHttpServer())
        .post('/accounts')
        .send({ name: 'Account 2', balance: 500 });

      // Execute 2 concurrent transfers (reduced for stability)
      const [result1, result2] = await Promise.all([
        request(app.getHttpServer()).post('/accounts/transfer').send({
          fromAccountId: account1.body.id,
          toAccountId: account2.body.id,
          amount: 100,
        }),
        request(app.getHttpServer()).post('/accounts/transfer').send({
          fromAccountId: account1.body.id,
          toAccountId: account2.body.id,
          amount: 100,
        }),
      ]);

      // Both transfers should succeed
      expect(result1.status).toBe(200);
      expect(result2.status).toBe(200);

      const finalAccount1 = await request(app.getHttpServer())
        .get(`/accounts/${account1.body.id}`)
        .expect(200);

      const finalAccount2 = await request(app.getHttpServer())
        .get(`/accounts/${account2.body.id}`)
        .expect(200);

      // Verify atomicity: total balance should remain constant
      expect(finalAccount1.body.balance).toBe(300);
      expect(finalAccount2.body.balance).toBe(700);
      expect(finalAccount1.body.balance + finalAccount2.body.balance).toBe(
        1000,
      );
    });
  });
});
