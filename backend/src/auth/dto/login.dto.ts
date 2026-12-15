import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { rapikanEmail } from './register.dto.js';

export class LoginDto {
  @Transform(rapikanEmail)
  @IsEmail({}, { message: 'Format email tidak valid' })
  @MaxLength(120)
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Password wajib diisi' })
  @MaxLength(72)
  password: string;
}
