import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RegisterUserDto } from './dto/register-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { BankAccount } from '../bank-account/entities/bank-account.entity';
import { UserDto } from './dto/user.dto';
import { PaginationHelper } from 'src/common/utils/pagination.helper';
import { PaginationDto } from 'src/common/dto';
import { UserRole } from 'src/common/enums';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(BankAccount)
    private readonly bankAccountRepository: Repository<BankAccount>,
  ) {}

  mapUserToDto(user: User): UserDto {
    return {
      name: user.name,
      email: user.email,
      role: user.role,
      bankAccounts: user.bankAccounts.map((account) => ({
        id: account.id,
        account_number: account.accountNumber,
        balance: account.balance,
      })),
    };
  }

  async create(createUserDto: RegisterUserDto) {
    const existingUser = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    console.log('Creating user with data:', createUserDto);
    const user = this.userRepository.create(createUserDto);

    user.password_hash = createUserDto.password;

    const savedUser = await this.userRepository.save(user);

    const bankAccount = this.bankAccountRepository.create({
      user: savedUser,
      userId: savedUser.id,
      balance: 0,
      isActive: true,
    });
    await this.bankAccountRepository.save(bankAccount);

    savedUser.bankAccounts = [bankAccount];

    return savedUser;
  }

  async findAll(pagination: PaginationDto) {
    const query = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.bankAccounts', 'bankAccount');

    const users = PaginationHelper.paginate(
      query,
      pagination.page,
      pagination.limit,
    );

    return users;
  }

  async findOne(id: number) {
    const user: User | null = await this.userRepository.findOne({
      where: { id },
      relations: ['bankAccounts'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findOneByEmail(email: string) {
    const user: User | null = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async remove(id: number) {
    await this.userRepository.delete(id);
  }

  async changeRole(id: number, newRole: UserRole) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.role = newRole;
    await this.userRepository.save(user);

    return user;
  }
}
