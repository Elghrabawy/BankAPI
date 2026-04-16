import { Module } from '@nestjs/common';
import { BeneficiaryService } from './beneficiary.service';
import { BeneficiaryController } from './beneficiary.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Beneficiary } from './entities/beneficiary.entity';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { BankAccountModule } from '../bank-account/bank-account.module';
import { BankAccount } from '../bank-account/entities/bank-account.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Beneficiary, BankAccount]),
    AuthModule,
    UserModule,
    BankAccountModule,
  ],
  controllers: [BeneficiaryController],
  providers: [BeneficiaryService],
})
export class BeneficiaryModule {}
