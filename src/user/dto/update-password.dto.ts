import { IsString, MinLength } from 'class-validator';

// Previously this extended PartialType(CreateUserDto), which made
// `password` optional, so a reset request without a password passed
// validation and then failed inside argon2.
export class UpdatePasswordDto {
  @IsString()
  token: string;

  @IsString()
  @MinLength(6, { message: 'Password must contains at least 6 characters' })
  password: string;
}
