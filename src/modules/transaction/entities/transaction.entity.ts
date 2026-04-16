import { Exclude } from 'class-transformer';
import { TransactionStatus } from '../../../common/enums';
import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../../common/entities';
import { TransactionType } from 'src/common/enums/transaction-type.enum';

@Entity('transactions')
export class Transaction extends BaseEntity {
  @Column()
  AccountId: number;

  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column()
  balanceBefore: number;

  @Column()
  balanceAfter: number;

  @Column({ type: 'enum', enum: TransactionStatus })
  status: TransactionStatus;
}
