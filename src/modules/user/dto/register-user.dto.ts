import { IsEmail, IsString, IsNotEmpty, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterUserDto {
  @ApiProperty({ example: '[NAME]' })
  @IsNotEmpty()
  @IsString({ message: 'the name must be a string' })
  @MinLength(3, { message: 'name must be at least 3 characters long' })
  name: string;

  @ApiProperty({ example: '[EMAIL_ADDRESS]' })
  @IsNotEmpty()
  @IsEmail({}, { message: 'the email must be a valid email address' })
  @Transform(({ value }) => value.toLowerCase())
  email: string;

  @ApiProperty({ example: '[PASSWORD]' })
  @IsString({ message: 'the password must be a string' })
  @IsNotEmpty()
  password: string;
}
