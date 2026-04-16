import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserRole } from '../../../common/enums';
import { ROLES_KEY } from '../../../common/constant';
import { AuthGuard } from '../guards/auth.guard';
import { RolesGuard } from '../guards/role.guard';

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export default function AuthRoles(...roles: UserRole[]) {
  const rolesDescription =
    roles.length > 0
      ? `Requires roles: ${roles.join(', ')}`
      : 'Accessible to all authenticated users';

  return applyDecorators(
    Roles(...roles),
    UseGuards(AuthGuard, RolesGuard),
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ description: rolesDescription }),
  );
}
