import { Module, Global } from '@nestjs/common';
import { AccountRepository } from './repositories/account.repository';
import { TransactionRepository } from './repositories/transaction.repository';

@Global()
@Module({
  providers: [AccountRepository, TransactionRepository],
  exports: [AccountRepository, TransactionRepository],
})
export class CommonModule {}
