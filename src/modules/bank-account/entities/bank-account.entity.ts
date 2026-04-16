import {
  BeforeInsert,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities';
import { Transaction } from 'src/modules/transaction/entities/transaction.entity';
import { User } from 'src/modules/user/entities/user.entity';

@Entity('bank_accounts')
export class BankAccount extends BaseEntity {
  @ManyToOne(() => User, (user) => user.bankAccounts)
  user: User;

  @Column({ nullable: true })
  userId: number;

  @OneToMany(() => Transaction, (transaction) => transaction.AccountId)
  transactions: Transaction[];

  @Column()
  accountNumber: string;

  @Column({ default: 0 })
  balance: number;

  @Column({ default: true })
  isActive: boolean;

  @BeforeInsert()
  generateAccountNumber() {
    this.accountNumber = `ACCT-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }
}
