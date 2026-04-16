import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { UserModule } from './modules/user/user.module';
import { BankAccountModule } from './modules/bank-account/bank-account.module';
import { TransactionModule } from './modules/transaction/transaction.module';
import { BeneficiaryModule } from './modules/beneficiary/beneficiary.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import path from 'path';
import { User } from './modules/user/entities/user.entity';
import { Transaction } from './modules/transaction/entities/transaction.entity';
import { BankAccount } from './modules/bank-account/entities/bank-account.entity';
import { Beneficiary } from './modules/beneficiary/entities/beneficiary.entity';
import { AuthModule } from './modules/auth/auth.module';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,
        limit: 10,
      },
    ]),
    UserModule,
    BankAccountModule,
    TransactionModule,
    BeneficiaryModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: '123',
      database: 'route_assessment',
      autoLoadEntities: true,
      synchronize: true,
      logging: true,
      entities: [User, Transaction, BankAccount, Beneficiary],
    }),
    AuthModule,
  ],
  controllers: [],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: ClassSerializerInterceptor },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
