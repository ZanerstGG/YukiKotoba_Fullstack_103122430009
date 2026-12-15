import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { JwtPayload } from './entities/user-publik.entity.js';

// Mengambil data user dari token yang sudah dicek oleh JwtAuthGuard.
// Contoh pemakaian di controller: profil(@UserAktif() user: JwtPayload)
export const UserAktif = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtPayload =>
    ctx.switchToHttp().getRequest<Request & { user: JwtPayload }>().user,
);
