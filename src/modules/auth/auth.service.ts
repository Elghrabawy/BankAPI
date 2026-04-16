import {
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';
import { config } from 'dotenv';
import type { StringValue } from 'ms';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './../../common/interfaces';
import { RegisterUserDto } from '../user/dto/register-user.dto';
import { LoginDto } from '../user/dto/login.dto';

@Injectable()
export class AuthService {
  private _secret: string;
  private _expiresIn: StringValue;

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {
    this._secret = process.env.JWT_SECRET || 'default_secret';
    this._expiresIn = (process.env.JWT_EXPIRES_IN || '1h') as StringValue;
  }

  async registerUser(registerUserDto: RegisterUserDto): Promise<any> {
    return this.userService.create(registerUserDto);
  }

  async loginUser(loginDto: LoginDto): Promise<any> {
    const user = await this.userService.findOneByEmail(loginDto.email);

    if (!user || !(await user.validatePassword(loginDto.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const payload: JwtPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const token = await this.jwtService.signAsync(payload, {
      secret: this._secret,
      expiresIn: this._expiresIn,
    });

    return {
      token,
      user,
    };
  }

  verifyToken(token: string) {
    try {
      const payload = this.jwtService.verify<JwtPayload>(token);
      return {
        status: 'success',
        data: payload,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException('Invalid token', 401);
    }
  }

  extractTokenFromHeader(authorization?: string): string | null {
    if (!authorization) return null;

    const [type, token] = authorization.split(' ');
    return type === 'Bearer' && token ? token : null;
  }

  async verifyTokenAsync(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this._secret,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  async validateToken(token: string): Promise<JwtPayload> {
    try {
      const payload = await this.verifyTokenAsync(token);
      return payload;
    } catch {
      throw new UnauthorizedException('Token validation failed');
    }
  }
}
