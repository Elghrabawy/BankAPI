import { Body, Controller, Get, Post } from '@nestjs/common';
import { BeneficiaryService } from './beneficiary.service';
import Auth from '../auth/decorators/auth.decorator';
import { CurrentUser } from '../user/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { CreateBeneficiaryDto } from './dto/create-beneficiary.dto';

@Controller('beneficiary')
export class BeneficiaryController {
  constructor(private readonly beneficiaryService: BeneficiaryService) {}

  @Get('me')
  @Auth()
  getBeneficiaries(@CurrentUser() user: User) {
    return this.beneficiaryService.findByUserId(user.id);
  }

  @Post()
  @Auth()
  createBeneficiary(
    @CurrentUser() user: User,
    @Body() data: CreateBeneficiaryDto,
  ) {
    return this.beneficiaryService.create(user.id, data);
  }
}
