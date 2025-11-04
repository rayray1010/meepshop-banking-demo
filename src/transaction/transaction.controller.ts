import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { TransactionService } from './transaction.service';

@ApiTags('transactions')
@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Get()
  @ApiOperation({ summary: 'Get all transactions' })
  @ApiResponse({
    status: 200,
    description: 'Return all transactions',
  })
  getAllTransactions() {
    return this.transactionService.getAllTransactions();
  }

  @Get(':accountId')
  @ApiOperation({ summary: 'Get transactions for a specific account' })
  @ApiParam({ name: 'accountId', description: 'Account ID' })
  @ApiResponse({
    status: 200,
    description: 'Return transactions for the account',
  })
  getTransactionsByAccountId(@Param('accountId') accountId: string) {
    return this.transactionService.getTransactionsByAccountId(accountId);
  }
}
