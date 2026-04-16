export class UserDto {
  name: string;

  email: string;

  role: string;

  bankAccounts: {
    id: number;
    account_number: string;
    balance: number;
  }[];
}
