import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

type JwtPayload = {
  sub: string;
  email: string;
  name: string;
  profile: string;
};

type AuthUserShape = {
  id: string;
  email: string;
  name: string;
  profile?: { name: string };
  address?: unknown;
};

@Injectable()
export class AuthService {
  private readonly resetTokens = new Map<string, string>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    const profile = await this.ensureClientProfile();

    try {
      const user = await this.usersService.create({
        email: registerDto.email,
        password: registerDto.password,
        name: registerDto.name,
        profileId: profile.id,
      });

      return this.buildAuthResponse(user);
    } catch (error) {
      throw error;
    }
  }

  async login(loginDto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
      include: { profile: true, address: true },
    });

    if (!user) {
      throw new UnauthorizedException('Email ou senha invalidos');
    }

    const passwordMatches = await compare(loginDto.password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Email ou senha invalidos');
    }

    return this.buildAuthResponse(this.sanitizeUser(user));
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: forgotPasswordDto.email } });

    if (!user) {
      return { message: 'Se o email existir, um token de recuperacao foi gerado.' };
    }

    const token = Math.random().toString(36).slice(2, 10).toUpperCase();
    this.resetTokens.set(user.email, token);

    return {
      message: 'Token de recuperacao gerado para teste.',
      resetToken: token,
    };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const token = this.resetTokens.get(resetPasswordDto.email);

    if (!token || token !== resetPasswordDto.resetToken) {
      throw new UnauthorizedException('Token invalido ou expirado');
    }

    const user = await this.prisma.user.findUnique({ where: { email: resetPasswordDto.email } });
    if (!user) {
      throw new NotFoundException('Usuario nao encontrado');
    }

    await this.prisma.user.update({
      where: { email: resetPasswordDto.email },
      data: { password: await hash(resetPasswordDto.newPassword, 10) },
    });

    this.resetTokens.delete(resetPasswordDto.email);

    return { message: 'Senha redefinida com sucesso' };
  }

  async validateJwt(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: { profile: true, address: true },
    });

    if (!user) {
      throw new UnauthorizedException('Token invalido');
    }

    return this.sanitizeUser(user);
  }

  private async ensureClientProfile() {
    const existing = await this.prisma.profile.findFirst({ where: { name: 'CLIENTE' } });

    if (existing) {
      return existing;
    }

    return this.prisma.profile.create({ data: { name: 'CLIENTE' } });
  }

  private buildAuthResponse(user: AuthUserShape) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      profile: user.profile?.name ?? '',
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user,
    };
  }

  private sanitizeUser<T extends { password?: string }>(user: T) {
    const { password, ...safeUser } = user;
    return safeUser as Omit<T, 'password'>;
  }
}