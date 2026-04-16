import { Controller, Get, Param, Post, UseInterceptors } from '@nestjs/common';
import { BankAccountService } from './bank-account.service';
import Auth from '../auth/decorators/auth.decorator';
import { CurrentUser } from '../user/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import AuthRoles from '../auth/decorators/roles.decorator';
import { UserRole } from 'src/common/enums';
import { ResponseInterceptor } from 'src/common/interceptor/response.interceptor';

@Controller('bank-account')
export class BankAccountController {
  constructor(private readonly bankAccountService: BankAccountService) {}

  @Post()
  @Auth()
  @UseInterceptors(ResponseInterceptor)
  create(@CurrentUser() user: User) {
    return this.bankAccountService.create(user.id);
  }

  @Get('me')
  @Auth()
  @UseInterceptors(ResponseInterceptor)
  userAccounts(@CurrentUser() user: User) {
    return this.bankAccountService.userAccounts(user.id);
  }

  @Post(':id/deactivate')
  @AuthRoles(UserRole.ADMIN)
  @UseInterceptors(ResponseInterceptor)
  deactivate(@CurrentUser() user: User, @Param('id') accountId: number) {
    return this.bankAccountService.deactivate(accountId);
  }

  @Post(':id/activate')
  @AuthRoles(UserRole.ADMIN)
  @UseInterceptors(ResponseInterceptor)
  activate(@CurrentUser() user: User, @Param('id') accountId: number) {
    return this.bankAccountService.activate(accountId);
  }
}
