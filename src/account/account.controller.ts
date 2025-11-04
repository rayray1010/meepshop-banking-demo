import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { AccountService } from './account.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { DepositDto } from './dto/deposit.dto';
import { WithdrawDto } from './dto/withdraw.dto';
import { TransferDto } from './dto/transfer.dto';

@ApiTags('accounts')
@Controller('accounts')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new account' })
  @ApiResponse({
    status: 201,
    description: 'Account successfully created',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  createAccount(@Body() createAccountDto: CreateAccountDto) {
    return this.accountService.createAccount(createAccountDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all accounts' })
  @ApiResponse({
    status: 200,
    description: 'Return all accounts',
  })
  getAllAccounts() {
    return this.accountService.getAllAccounts();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get account by ID' })
  @ApiParam({ name: 'id', description: 'Account ID' })
  @ApiResponse({
    status: 200,
    description: 'Return account details',
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  getAccount(@Param('id') id: string) {
    return this.accountService.getAccount(id);
  }

  @Post(':id/deposit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deposit money to account' })
  @ApiParam({ name: 'id', description: 'Account ID' })
  @ApiResponse({
    status: 200,
    description: 'Money successfully deposited',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Account not found' })
  deposit(@Param('id') id: string, @Body() depositDto: DepositDto) {
    return this.accountService.deposit(id, depositDto);
  }

  @Post(':id/withdraw')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Withdraw money from account' })
  @ApiParam({ name: 'id', description: 'Account ID' })
  @ApiResponse({
    status: 200,
    description: 'Money successfully withdrawn',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request or insufficient balance',
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  withdraw(@Param('id') id: string, @Body() withdrawDto: WithdrawDto) {
    return this.accountService.withdraw(id, withdrawDto);
  }

  @Post('transfer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Transfer money between accounts' })
  @ApiResponse({
    status: 200,
    description: 'Money successfully transferred',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request or insufficient balance',
  })
  @ApiResponse({ status: 404, description: 'Account not found' })
  transfer(@Body() transferDto: TransferDto) {
    return this.accountService.transfer(transferDto);
  }
}
