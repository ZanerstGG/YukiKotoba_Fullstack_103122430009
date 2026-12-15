// Data user yang AMAN dikirim ke frontend.
// passwordHash sengaja tidak ada di sini, supaya hash password tidak pernah bocor lewat respons API.
export class UserPublik {
  id: string;
  nama: string;
  email: string;
  createdAt: Date;
}

// Isi (payload) token JWT. "sub" (subject) adalah id user, sesuai standar JWT.
export interface JwtPayload {
  sub: string;
  email: string;
  nama: string;
}

// Respons yang dikirim saat login berhasil
export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
  user: UserPublik;
}
