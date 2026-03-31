import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';

import type { ApiResponse } from '../common/interfaces/api-response.interface';
import type { CurrentUser } from '../common/interfaces/current-user.interface';
import { CurrentUserDecorator } from '../common/decorators/current-user.decorator';
import { AccessTokenGuard } from '../common/guards/access-token.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<ApiResponse<Awaited<ReturnType<AuthService['register']>>>> {
    return {
      data: await this.authService.register(registerDto),
    };
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<ApiResponse<Awaited<ReturnType<AuthService['login']>>>> {
    return {
      data: await this.authService.login(loginDto),
    };
  }

  @Post('refresh')
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
  ): Promise<ApiResponse<Awaited<ReturnType<AuthService['refresh']>>>> {
    return {
      data: await this.authService.refresh(refreshTokenDto),
    };
  }

  @Post('logout')
  @UseGuards(AccessTokenGuard)
  async logout(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<ApiResponse<Awaited<ReturnType<AuthService['logout']>>>> {
    return {
      data: await this.authService.logout(currentUser.userId),
    };
  }

  @Get('me')
  @UseGuards(AccessTokenGuard)
  async me(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<ApiResponse<Awaited<ReturnType<AuthService['getCurrentUser']>>>> {
    return {
      data: await this.authService.getCurrentUser(currentUser.userId),
    };
  }
}
