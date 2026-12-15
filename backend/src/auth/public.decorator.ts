import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

// Tandai endpoint dengan @Public() supaya bisa diakses TANPA token.
// Endpoint yang tidak diberi @Public() otomatis jadi privat (wajib token).
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
