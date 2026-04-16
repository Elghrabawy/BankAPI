import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import { RegisterUserDto } from './dto/register-user.dto';
import Auth from '../auth/decorators/auth.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { User } from './entities/user.entity';
import AuthRoles from '../auth/decorators/roles.decorator';
import { UserRole } from 'src/common/enums';
import { PaginationDto } from 'src/common/dto';
import { ApiBody, ApiQuery } from '@nestjs/swagger';
import { ChangeRoleDto } from './dto/change-role.dto';
import { ResponseInterceptor } from 'src/common/interceptor/response.interceptor';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @Get()
  findAll(@Query() pagination: PaginationDto) {
    return this.userService.findAll(pagination);
  }

  @Get('me')
  @Auth()
  @UseInterceptors(ResponseInterceptor)
  getProfile(@CurrentUser() loggedUser: User) {
    return this.userService.findOne(loggedUser.id);
  }

  @Get(':id')
  @UseInterceptors(ResponseInterceptor)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @Delete(':id')
  @AuthRoles(UserRole.ADMIN)
  @UseInterceptors(ResponseInterceptor)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.userService.remove(id);
  }

  @Post(':id/role')
  @Auth()
  @UseInterceptors(ResponseInterceptor)
  changeUserRole(
    @CurrentUser() user: User,
    @Query() changeRoleDto: ChangeRoleDto,
  ) {
    return this.userService.changeRole(user.id, changeRoleDto.role);
  }
}
