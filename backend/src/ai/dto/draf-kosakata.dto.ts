import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class DrafKosakataDto {
  // Teks bebas dari pengguna, contoh: "taberu artinya makan"
  // Batas 300 karakter mencegah prompt yang kepanjangan menghabiskan kuota AI
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'teks harus berupa tulisan' })
  @MinLength(2, { message: 'Teks terlalu pendek, minimal 2 karakter' })
  @MaxLength(300, { message: 'Teks terlalu panjang, maksimal 300 karakter' })
  teks: string;
}
