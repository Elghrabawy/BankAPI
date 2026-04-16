import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { DataSource, In, SelectQueryBuilder } from 'typeorm';
import { BankAccount } from '../bank-account/entities/bank-account.entity';
import { Transaction } from './entities/transaction.entity';
import { TransactionType } from 'src/common/enums/transaction-type.enum';
import { TransactionStatus } from 'src/common/enums';
import { UserService } from '../user/user.service';
import { PaginationHelper } from '../../common/utils/pagination.helper';
import { PaginationDto } from 'src/common/dto';
import { TransactionFilterDto } from './dto/filter-transaction.dto';

// TODO: don't allow inactive accounts
@Injectable()
export class TransactionService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly userService: UserService,
  ) {}

  private applyFilter(
    query: SelectQueryBuilder<Transaction>,
    filter: TransactionFilterDto,
  ) {
    console.log('Applying filter', filter);
    if (filter.minAmount) {
      query.andWhere('transaction.amount >= :minAmount', {
        minAmount: filter.minAmount,
      });
    }

    if (filter.maxAmount) {
      query.andWhere('transaction.amount <= :maxAmount', {
        maxAmount: filter.maxAmount,
      });
    }

    if (filter.beforeData) {
      query.andWhere('transaction.created_at <= :beforeData', {
        beforeData: filter.beforeData,
      });
    }

    if (filter.afterDate) {
      query.andWhere('transaction.created_at >= :afterDate', {
        afterDate: filter.afterDate,
      });
    }

    if (filter.type) {
      query.andWhere('transaction.type = :type', { type: filter.type });
    }

    if (filter.sorted && filter.sortedBy) {
      if (filter.sortedBy === 'date') {
        query.orderBy(
          'transaction.created_at',
          filter.sorted.toUpperCase() as 'ASC' | 'DESC',
        );
      }

      if (filter.sortedBy === 'amount') {
        console.log('Sorting by amount', filter.sorted);

        query.orderBy(
          'transaction.amount',
          filter.sorted.toUpperCase() as 'ASC' | 'DESC',
        );
      }
    }

    return query;
  }

  async withdraw(userId: number, accountId: number, amount: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const bankAccount = await queryRunner.manager.findOne(BankAccount, {
        where: { id: accountId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!bankAccount) {
        throw new NotFoundException('Bank account not found');
      }

      if (bankAccount.isActive === false) {
        throw new BadRequestException(
          'Cannot perform transactions on an inactive account',
        );
      }
      if (bankAccount.userId !== userId) {
        throw new BadRequestException('Unauthorized access to this account');
      }

      if (bankAccount.balance < amount) {
        throw new BadRequestException('Insufficient funds');
      }

      // add new transaction
      const transaction = queryRunner.manager.create(Transaction, {
        AccountId: bankAccount.id,
        type: TransactionType.WITHDRAWAL,
        amount,
        balanceBefore: bankAccount.balance,
        balanceAfter: bankAccount.balance - amount,
        status: TransactionStatus.COMPLETED,
      });

      bankAccount.balance -= amount;
      await queryRunner.manager.save(transaction);
      await queryRunner.manager.save(bankAccount);
      await queryRunner.commitTransaction();

      return transaction;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async deposit(userId: number, accountId: number, amount: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const bankAccount = await queryRunner.manager.findOne(BankAccount, {
        where: { id: accountId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!bankAccount) {
        throw new NotFoundException('Bank account not found');
      }

      if (bankAccount.isActive === false) {
        throw new BadRequestException(
          'Cannot perform transactions on an inactive account',
        );
      }
      if (bankAccount.userId !== userId) {
        throw new BadRequestException('Unauthorized access to this account');
      }

      // add new transaction
      const transaction = queryRunner.manager.create(Transaction, {
        AccountId: bankAccount.id,
        type: TransactionType.DEPOSIT,
        amount,
        balanceBefore: bankAccount.balance,
        balanceAfter: bankAccount.balance + amount,
        status: TransactionStatus.COMPLETED,
      });

      bankAccount.balance += amount;
      await queryRunner.manager.save(transaction);
      await queryRunner.manager.save(bankAccount);
      await queryRunner.commitTransaction();

      return transaction;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async transfer(
    userId: number,
    fromAccounteId: number,
    toAccountId: number,
    amount: number,
  ) {
    if (fromAccounteId === toAccountId) {
      throw new BadRequestException('Cannot transfer to the same account');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const fromAccount = await queryRunner.manager.findOne(BankAccount, {
        where: { id: fromAccounteId },
        lock: { mode: 'pessimistic_write' },
      });

      const toAccount = await queryRunner.manager.findOne(BankAccount, {
        where: { id: toAccountId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!fromAccount || !toAccount) {
        throw new NotFoundException('One or both bank accounts not found');
      }

      if (fromAccount.isActive === false || toAccount.isActive === false) {
        throw new BadRequestException(
          'Cannot perform transactions on an inactive account',
        );
      }

      if (fromAccount.userId !== userId) {
        throw new UnauthorizedException(
          'Unauthorized access to the source account',
        );
      }

      if (fromAccount.balance < amount) {
        throw new BadRequestException(
          'Insufficient funds in the source account',
        );
      }

      // Create withdrawal transaction for the source account
      const withdrawalTransaction = queryRunner.manager.create(Transaction, {
        AccountId: fromAccount.id,
        type: TransactionType.WITHDRAWAL,
        amount,
        balanceBefore: fromAccount.balance,
        balanceAfter: fromAccount.balance - amount,
        status: TransactionStatus.COMPLETED,
      });

      // Create deposit transaction for the destination account
      const depositTransaction = queryRunner.manager.create(Transaction, {
        AccountId: toAccount.id,
        type: TransactionType.DEPOSIT,
        amount,
        balanceBefore: toAccount.balance,
        balanceAfter: toAccount.balance + amount,
        status: TransactionStatus.COMPLETED,
      });

      fromAccount.balance -= amount;
      toAccount.balance += amount;

      await queryRunner.manager.save(withdrawalTransaction);
      await queryRunner.manager.save(depositTransaction);
      await queryRunner.manager.save(fromAccount);
      await queryRunner.manager.save(toAccount);
      await queryRunner.commitTransaction();

      return withdrawalTransaction;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getTransactionsForAccount(
    userId: number,
    accountId: number,
    pagination: PaginationDto,
    filter: TransactionFilterDto,
  ) {
    const bankAccount = await this.dataSource.manager.findOne(BankAccount, {
      where: { id: accountId },
    });

    if (!bankAccount) {
      throw new NotFoundException('Bank account not found');
    }

    if (bankAccount.userId !== userId) {
      throw new UnauthorizedException('Unauthorized access to this account');
    }

    const query = this.dataSource.manager
      .createQueryBuilder(Transaction, 'transaction')
      .where('transaction.AccountId = :accountId', { accountId })
      .orderBy('transaction.created_at', 'DESC');

    const filteredQuery = this.applyFilter(query, filter);

    const transactions = PaginationHelper.paginate(
      filteredQuery,
      pagination.page,
      pagination.limit,
    );

    return transactions;

    // return this.dataSource.manager.find(Transaction, {
    //   where: { AccountId: accountId },
    //   order: { created_at: 'DESC' },
    // });
  }

  async getAllTransactionsForUser(
    userId: number,
    pagination: PaginationDto,
    filter: TransactionFilterDto,
  ) {
    const bankAccounts = await this.dataSource.manager.find(BankAccount, {
      where: { userId },
    });

    const accountIds = bankAccounts.map((account) => account.id);

    const query = this.dataSource.manager
      .createQueryBuilder(Transaction, 'transaction')
      .where('transaction.AccountId IN (:...accountIds)', { accountIds });

    const filteredQuery = this.applyFilter(query, filter);

    const transactions = PaginationHelper.paginate(
      filteredQuery,
      pagination.page,
      pagination.limit,
    );

    return transactions;
  }

  async getAllTransactions(
    pagination: PaginationDto,
    filter: TransactionFilterDto,
  ) {
    const query = this.dataSource.manager
      .createQueryBuilder(Transaction, 'transaction')
      .orderBy('transaction.created_at', 'DESC');

    const filteredQuery = this.applyFilter(query, filter);

    const transactions = PaginationHelper.paginate(
      filteredQuery,
      pagination.page,
      pagination.limit,
    );

    return transactions;
  }

  async getById(id: number) {
    const transaction = await this.dataSource.manager.findOne(Transaction, {
      where: { id },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async summary(
    userId: number,
    accountId: number,
    pagination: PaginationDto,
    filter: TransactionFilterDto,
  ) {
    const bankAccount = await this.dataSource.manager.findOne(BankAccount, {
      where: { id: accountId },
    });

    if (!bankAccount) {
      throw new NotFoundException('Bank account not found');
    }

    if (bankAccount.userId !== userId) {
      throw new UnauthorizedException('Unauthorized access to this account');
    }

    const transactions = await this.getTransactionsForAccount(
      userId,
      accountId,
      pagination,
      filter,
    );

    return {
      balance: bankAccount.balance,
      transactions,
    };
  }
}
