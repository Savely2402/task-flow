import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type { SignOptions } from 'jsonwebtoken';

import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';

interface SafeUser {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthPayload {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

interface RefreshPayload {
  sub: string;
  email: string;
}

type JwtExpiresIn = NonNullable<SignOptions['expiresIn']>;

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthPayload> {
    const existingUser = await this.prismaService.user.findUnique({
      where: {
        email: registerDto.email,
      },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(registerDto.password, 10);
    const user = await this.prismaService.user.create({
      data: {
        email: registerDto.email,
        passwordHash,
      },
    });

    return this.createSession(user.id, user.email);
  }

  async login(loginDto: LoginDto): Promise<AuthPayload> {
    const user = await this.prismaService.user.findUnique({
      where: {
        email: loginDto.email,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    const passwordMatches = await bcrypt.compare(loginDto.password, user.passwordHash);

    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials.');
    }

    return this.createSession(user.id, user.email);
  }

  async refresh(refreshTokenDto: RefreshTokenDto): Promise<AuthPayload> {
    const payload = await this.verifyRefreshToken(refreshTokenDto.refreshToken);
    const user = await this.prismaService.user.findUnique({
      where: {
        id: payload.sub,
      },
    });

    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token is invalid.');
    }

    const tokenMatches = await bcrypt.compare(refreshTokenDto.refreshToken, user.refreshTokenHash);

    if (!tokenMatches) {
      throw new UnauthorizedException('Refresh token is invalid.');
    }

    return this.createSession(user.id, user.email);
  }

  async logout(userId: string): Promise<{ success: boolean }> {
    await this.prismaService.user.update({
      where: {
        id: userId,
      },
      data: {
        refreshTokenHash: null,
      },
    });

    return {
      success: true,
    };
  }

  async getCurrentUser(userId: string): Promise<SafeUser> {
    const user = await this.prismaService.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found.');
    }

    return this.toSafeUser(user);
  }

  private async createSession(userId: string, email: string): Promise<AuthPayload> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, email },
        {
          secret: this.getRequiredConfig('JWT_ACCESS_SECRET'),
          expiresIn: this.getExpiresInConfig('JWT_ACCESS_EXPIRES_IN', '15m'),
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, email },
        {
          secret: this.getRequiredConfig('JWT_REFRESH_SECRET'),
          expiresIn: this.getExpiresInConfig('JWT_REFRESH_EXPIRES_IN', '7d'),
        },
      ),
    ]);

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    const updatedUser = await this.prismaService.user.update({
      where: {
        id: userId,
      },
      data: {
        refreshTokenHash,
      },
    });

    return {
      user: this.toSafeUser(updatedUser),
      accessToken,
      refreshToken,
    };
  }

  private async verifyRefreshToken(refreshToken: string): Promise<RefreshPayload> {
    try {
      return await this.jwtService.verifyAsync<RefreshPayload>(refreshToken, {
        secret: this.getRequiredConfig('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token is invalid.');
    }
  }

  private getRequiredConfig(key: string): string {
    const value = this.configService.get<string>(key);

    if (!value) {
      throw new Error(`Missing required config value: ${key}`);
    }

    return value;
  }

  private getExpiresInConfig(key: string, fallback: JwtExpiresIn): JwtExpiresIn {
    const value = this.configService.get<string>(key);

    return (value ?? fallback) as JwtExpiresIn;
  }

  private toSafeUser(user: {
    id: string;
    email: string;
    createdAt: Date;
    updatedAt: Date;
  }): SafeUser {
    return {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
