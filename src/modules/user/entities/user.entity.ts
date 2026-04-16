import { Exclude } from 'class-transformer';
import { UserRole } from '../../../common/enums';
import { BeforeInsert, Column, Entity, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities';
import { BankAccount } from 'src/modules/bank-account/entities/bank-account.entity';
import { Beneficiary } from 'src/modules/beneficiary/entities/beneficiary.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  password_hash: string;

  @OneToMany(() => BankAccount, (bankAccount) => bankAccount.user)
  bankAccounts: BankAccount[];

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @OneToMany(() => Beneficiary, (beneficiary) => beneficiary.user)
  beneficiaries: Beneficiary[];

  @BeforeInsert()
  async hashPassword() {
    if (this.password_hash) {
      const bcrypt = await import('bcrypt');
      const saltRounds = 10;
      this.password_hash = await bcrypt.hash(this.password_hash, saltRounds);
    }
  }

  async validatePassword(plainPassword: string): Promise<boolean> {
    const bcrypt = await import('bcrypt');
    return bcrypt.compare(plainPassword, this.password_hash);
  }
}
