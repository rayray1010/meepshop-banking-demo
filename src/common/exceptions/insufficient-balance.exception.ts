import { HttpException, HttpStatus } from '@nestjs/common';

export class InsufficientBalanceException extends HttpException {
  constructor(
    accountId: string,
    currentBalance: number,
    requiredAmount: number,
  ) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message: `Insufficient balance in account ${accountId}. Current: ${currentBalance}, Required: ${requiredAmount}`,
        error: 'Insufficient Balance',
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}
