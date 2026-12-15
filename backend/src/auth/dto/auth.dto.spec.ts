import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { LoginDto } from './login.dto.js';
import { RegisterDto } from './register.dto.js';

const dataValid = {
  nama: 'Izzan',
  email: 'izzan@yuki.test',
  password: 'rahasia123',
};

// Mengembalikan nama field yang gagal validasi
async function fieldGagal(
  dto: typeof RegisterDto | typeof LoginDto,
  data: object,
): Promise<string[]> {
  const errors = await validate(plainToInstance(dto, data));
  return errors.map((error) => error.property);
}

describe('RegisterDto', () => {
  it('lolos untuk data yang valid', async () => {
    expect(await fieldGagal(RegisterDto, dataValid)).toEqual([]);
  });

  it('menolak format email yang salah (@IsEmail)', async () => {
    expect(
      await fieldGagal(RegisterDto, { ...dataValid, email: 'bukan-email' }),
    ).toEqual(['email']);
  });

  it('menolak password kurang dari 8 karakter (@MinLength)', async () => {
    expect(
      await fieldGagal(RegisterDto, { ...dataValid, password: '1234567' }),
    ).toEqual(['password']);
  });

  it('merapikan email: spasi dibuang dan huruf kecil semua', () => {
    const dto = plainToInstance(RegisterDto, {
      ...dataValid,
      email: '  Izzan@Yuki.TEST ',
    });
    expect(dto.email).toBe('izzan@yuki.test');
  });
});

describe('LoginDto', () => {
  it('menolak password kosong (@IsNotEmpty)', async () => {
    expect(
      await fieldGagal(LoginDto, { email: dataValid.email, password: '' }),
    ).toEqual(['password']);
  });
});
