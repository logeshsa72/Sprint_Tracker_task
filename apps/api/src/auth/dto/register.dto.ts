import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsString()
  @MaxLength(80, { message: 'name must not exceed 80 characters' })
  name!: string;

  @IsEmail({}, { message: 'email must be a valid email address' })
  email!: string;

  @IsString()
  @MinLength(8, { message: 'password must be at least 8 characters' })
  @Matches(/(?=.*[A-Z])/, {
    message: 'password must contain at least 1 uppercase letter',
  })
  @Matches(/(?=.*\d)/, { message: 'password must contain at least 1 number' })
  password!: string;
}
