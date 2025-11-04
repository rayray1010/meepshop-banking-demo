import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, IsNotEmpty } from 'class-validator';

export class TransferDto {
  @ApiProperty({
    description: 'Source account ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @IsNotEmpty()
  fromAccountId: string;

  @ApiProperty({
    description: 'Destination account ID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsString()
  @IsNotEmpty()
  toAccountId: string;

  @ApiProperty({
    description: 'Amount to transfer',
    example: 300,
    minimum: 0.01,
  })
  @IsNumber()
  @Min(0.01)
  amount: number;
}
