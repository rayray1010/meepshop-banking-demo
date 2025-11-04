import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module';
import { AccountModule } from './account/account.module';
import { TransactionModule } from './transaction/transaction.module';

@Module({
  imports: [CommonModule, AccountModule, TransactionModule],
})
export class AppModule {}
