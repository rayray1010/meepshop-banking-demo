import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';

export class DepositDto {
  @ApiProperty({
    description: 'Amount to deposit',
    example: 500,
    minimum: 0.01,
  })
  @IsNumber()
  @Min(0.01)
  amount: number;
}
