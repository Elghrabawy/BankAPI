import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import Auth from '../auth/decorators/auth.decorator';
import { User } from '../user/entities/user.entity';
import { CurrentUser } from '../user/decorators/current-user.decorator';
import { AccountTransactionDto } from './dto/account-transaction.dto';
import { ApiBody } from '@nestjs/swagger';
import { TransferMoneyDto } from './dto/transfer-money.dto';
import { PaginationDto } from 'src/common/dto';
import AuthRoles from '../auth/decorators/roles.decorator';
import { UserRole } from 'src/common/enums';
import { TransactionFilterDto } from './dto/filter-transaction.dto';
import { ResponseInterceptor } from 'src/common/interceptor/response.interceptor';

@Controller('transaction')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Post('deposit')
  @Auth()
  @ApiBody({ type: AccountTransactionDto })
  @UseInterceptors(ResponseInterceptor)
  deposit(@Body() data: AccountTransactionDto, @CurrentUser() user: User) {
    console.log(data);

    return this.transactionService.deposit(
      user.id,
      data.accountId,
      data.amount,
    );
  }

  @Post('withdraw')
  @Auth()
  @ApiBody({ type: AccountTransactionDto })
  @UseInterceptors(ResponseInterceptor)
  withdraw(@Body() data: AccountTransactionDto, @CurrentUser() user: User) {
    console.log(data);

    return this.transactionService.withdraw(
      user.id,
      data.accountId,
      data.amount,
    );
  }

  @Post('transfer')
  @Auth()
  @ApiBody({ type: TransferMoneyDto })
  @UseInterceptors(ResponseInterceptor)
  transfer(@Body() data: TransferMoneyDto, @CurrentUser() user: User) {
    console.log(data);
    return this.transactionService.transfer(
      user.id,
      data.fromAccountId,
      data.toAccountId,
      data.amount,
    );
  }

  @Get('account/:accountId')
  @Auth()
  getTransactionsForAccount(
    @Param('accountId') accountId: number,
    @CurrentUser() user: User,
    @Query() pagination: PaginationDto,
    @Query() filter: TransactionFilterDto,
  ) {
    return this.transactionService.getTransactionsForAccount(
      user.id,
      accountId,
      pagination,
      filter,
    );
  }

  @Get('me')
  @Auth()
  getAllTransactionsForUser(
    @CurrentUser() user: User,
    @Query() pagination: PaginationDto,
    @Query() filter: TransactionFilterDto,
  ) {
    return this.transactionService.getAllTransactionsForUser(
      user.id,
      pagination,
      filter,
    );
  }

  @Get()
  @AuthRoles(UserRole.ADMIN)
  getAllTransactions(
    @Query() pagination: PaginationDto,
    @Query() filter: TransactionFilterDto,
  ) {
    console.log('Pagination:', pagination);
    console.log('Filter:', filter);
    return this.transactionService.getAllTransactions(pagination, filter);
  }

  @Get(':id')
  @AuthRoles(UserRole.ADMIN)
  getById(@Param('id') id: number) {
    return this.transactionService.getById(id);
  }

  @Get('summary/:accountId')
  @Auth()
  @UseInterceptors(ResponseInterceptor)
  summary(
    @CurrentUser() user: User,
    @Param('accountId') accountId: number,
    @Query() pagination: PaginationDto,
    @Query() filter: TransactionFilterDto,
  ) {
    return this.transactionService.summary(
      user.id,
      accountId,
      pagination,
      filter,
    );
  }
}
