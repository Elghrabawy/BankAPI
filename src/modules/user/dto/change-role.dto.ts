import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { UserRole } from 'src/common/enums';

export class ChangeRoleDto {
  @ApiPropertyOptional({
    description: 'Sort order for the results',
    enum: UserRole,
  })
  role: UserRole;
}
