import { BaseEntity } from 'src/common/entities';
import { BankAccount } from 'src/modules/bank-account/entities/bank-account.entity';
import { User } from 'src/modules/user/entities/user.entity';
import { Column, Entity, ManyToMany, ManyToOne } from 'typeorm';

@Entity('beneficiaries')
export class Beneficiary extends BaseEntity {
  @Column()
  name: string;

  @ManyToOne(() => User, (user) => user.beneficiaries)
  user: User;

  @Column({ nullable: true })
  userId: number;

  @Column()
  accountId: number;

  @Column()
  bankName: string;
}
