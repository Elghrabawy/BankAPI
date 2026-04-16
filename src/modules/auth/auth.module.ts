import { forwardRef, Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
// Removed ConfigService import
import type { StringValue } from 'ms';
import { AuthGuard } from './guards/auth.guard';
import { config } from 'dotenv';
import { UserService } from '../user/user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { BankAccount } from '../bank-account/entities/bank-account.entity';
import { BankAccountModule } from '../bank-account/bank-account.module';
import { AuthController } from './auth.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, BankAccount]),
    BankAccountModule,
    forwardRef(() => UserModule),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'default_secret',
      signOptions: {
        expiresIn: (process.env.JWT_EXPIRES_IN || '1h') as StringValue,
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, UserService],
  exports: [AuthGuard, JwtModule, AuthService],
})
export class AuthModule {}
