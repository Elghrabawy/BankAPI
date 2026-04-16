import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: '[EMAIL ADDRESS]' })
  @IsNotEmpty()
  @IsEmail({}, { message: 'the email must be a valid email address' })
  @Transform(({ value }) => value.toLowerCase())
  email: string;

  @ApiProperty({ example: '[PASSWORD]' })
  @IsNotEmpty()
  @IsString({ message: 'the password must be a string' })
  password: string;
}
