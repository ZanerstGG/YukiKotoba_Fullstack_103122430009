import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

// Email dirapikan dulu (spasi dibuang, huruf kecil semua),
// supaya "Izzan@Mail.com" dan "izzan@mail.com " dianggap email yang sama
export const rapikanEmail = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama wajib diisi' })
  @MaxLength(60)
  nama: string;

  @Transform(rapikanEmail)
  @IsEmail({}, { message: 'Format email tidak valid' })
  @MaxLength(120)
  email: string;

  // bcrypt hanya membaca 72 byte pertama, jadi password lebih panjang dari itu ditolak
  @IsString()
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  @MaxLength(72, { message: 'Password maksimal 72 karakter' })
  password: string;
}
