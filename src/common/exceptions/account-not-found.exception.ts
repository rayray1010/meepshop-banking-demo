import { HttpException, HttpStatus } from '@nestjs/common';

export class AccountNotFoundException extends HttpException {
  constructor(accountId: string) {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        message: `Account with ID ${accountId} not found`,
        error: 'Account Not Found',
      },
      HttpStatus.NOT_FOUND,
    );
  }
}
