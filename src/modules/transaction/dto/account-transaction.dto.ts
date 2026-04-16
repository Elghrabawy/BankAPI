import { IsNumber, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AccountTransactionDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  accountId: number;

  @ApiProperty({ example: 500 })
  @IsNumber()
  @IsPositive()
  amount: number;
}
