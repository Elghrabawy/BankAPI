import { IsNumber, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TransferMoneyDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  fromAccountId: number;

  @ApiProperty({ example: 2 })
  @IsNumber()
  toAccountId: number;

  @ApiProperty({ example: 100 })
  @IsNumber()
  @IsPositive()
  amount: number;
}
