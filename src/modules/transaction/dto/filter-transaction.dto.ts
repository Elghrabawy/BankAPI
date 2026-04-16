import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, Min } from 'class-validator';
import { TransactionType } from 'src/common/enums/transaction-type.enum';

export class TransactionFilterDto {
  @ApiPropertyOptional({
    description: 'Minimum amount to filter by',
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0, { message: 'Minimum amount must be a positive number' })
  minAmount?: number;

  @ApiPropertyOptional({
    description: 'Maximum amount to filter by',
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0, { message: 'Maximum amount must be a positive number' })
  maxAmount?: number;

  @ApiPropertyOptional({
    description: 'Start date to filter by (ISO 8601 format)',
  })
  @IsOptional()
  @Type(() => Date)
  beforeData?: Date;

  @ApiPropertyOptional({
    description: 'End date to filter by (ISO 8601 format)',
  })
  @IsOptional()
  @Type(() => Date)
  afterDate?: Date;

  @ApiPropertyOptional({
    description: 'Sort order for the results',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  sorted?: 'asc' | 'desc';

  @ApiPropertyOptional({
    description: 'Field to sort the results by',
    enum: ['date', 'amount'],
  })
  @IsOptional()
  sortedBy?: 'date' | 'amount';

  @ApiPropertyOptional({
    description: 'Sort order for the results',
    enum: TransactionType,
  })
  @IsOptional()
  type?: TransactionType;
}
