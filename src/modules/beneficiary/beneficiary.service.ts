import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UseInterceptors,
} from '@nestjs/common';
import { CreateBeneficiaryDto } from './dto/create-beneficiary.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Beneficiary } from './entities/beneficiary.entity';
import { ResponseInterceptor } from 'src/common/interceptor/response.interceptor';
import { BankAccount } from '../bank-account/entities/bank-account.entity';

@Injectable()
@UseInterceptors(ResponseInterceptor)
export class BeneficiaryService {
  constructor(
    @InjectRepository(Beneficiary)
    private readonly beneficiaryRepository: Repository<Beneficiary>,
    @InjectRepository(BankAccount)
    private readonly accountRepository: Repository<BankAccount>,
  ) {}

  async create(userId: number, createBeneficiaryDto: CreateBeneficiaryDto) {
    const account = await this.accountRepository.findOne({
      where: { id: createBeneficiaryDto.accountId },
    });

    if (!account) {
      throw new NotFoundException('Bank account not found');
    }

    const existedBeneficiary = await this.beneficiaryRepository.findOne({
      where: {
        accountId: createBeneficiaryDto.accountId,
        userId,
      },
    });

    if (existedBeneficiary) {
      throw new BadRequestException(
        'Beneficiary already exists for this account',
      );
    }

    const beneficiary = this.beneficiaryRepository.create(createBeneficiaryDto);
    beneficiary.userId = userId;

    return await this.beneficiaryRepository.save(beneficiary);
  }

  async findByUserId(userId: number) {
    const beneficiaries = await this.beneficiaryRepository.find({
      where: { userId },
    });
    return beneficiaries;
  }
}
