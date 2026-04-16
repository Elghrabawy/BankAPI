import { ApiProperty } from '@nestjs/swagger';

export class CreateBeneficiaryDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  accountId: number;

  @ApiProperty()
  bankName: string;
}
