import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BankAccount } from './entities/bank-account.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BankAccountService {
  constructor(
    @InjectRepository(BankAccount)
    private readonly bankAccountRepository: Repository<BankAccount>,
  ) {}

  userAccounts(userId: number) {
    const accounts = this.bankAccountRepository.find({
      where: { userId },
    });
    return accounts;
  }

  async create(userId: number) {
    const newAccount = this.bankAccountRepository.create({
      userId,
      balance: 0,
      isActive: true,
    });
    return await this.bankAccountRepository.save(newAccount);
  }

  async deactivate(accountId: number) {
    const account = await this.bankAccountRepository.findOne({
      where: { id: accountId },
    });

    if (!account) {
      throw new Error('Account not found');
    }

    account.isActive = false;
    return await this.bankAccountRepository.save(account);
  }

  async activate(accountId: number) {
    const account = await this.bankAccountRepository.findOne({
      where: { id: accountId },
    });

    if (!account) {
      throw new Error('Account not found');
    }

    account.isActive = true;
    return await this.bankAccountRepository.save(account);
  }
}
