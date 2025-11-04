import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';

export class WithdrawDto {
  @ApiProperty({
    description: 'Amount to withdraw',
    example: 200,
    minimum: 0.01,
  })
  @IsNumber()
  @Min(0.01)
  amount: number;
}
