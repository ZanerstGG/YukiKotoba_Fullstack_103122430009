import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginResponse, UserPublik } from './entities/user-publik.entity.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/register -> 201 Created + data user (tanpa password)
  @Post('register')
  register(@Body() registerDto: RegisterDto): Promise<UserPublik> {
    return this.authService.register(registerDto);
  }

  // POST /auth/login -> 200 OK + accessToken
  // (bawaan POST di NestJS adalah 201, padahal login tidak membuat data baru)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto): Promise<LoginResponse> {
    return this.authService.login(loginDto);
  }
}
