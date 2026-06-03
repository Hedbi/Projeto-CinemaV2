import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from 'bcryptjs';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    await this.ensureProfileExists(createUserDto.profileId);

    try {
      const password = await hash(createUserDto.password, 10);

      const user = await this.prisma.user.create({
        data: {
          ...createUserDto,
          password,
        },
        include: {
          profile: true,
          address: true,
        },
      });

      return this.sanitizeUser(user);
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
      include: {
        profile: true,
        address: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user) => this.sanitizeUser(user));
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        profile: true,
        address: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User com id ${id} nao encontrado`);
    }

    return this.sanitizeUser(user);
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    if (updateUserDto.profileId) {
      await this.ensureProfileExists(updateUserDto.profileId);
    }

    try {
      const data = {
        ...updateUserDto,
        ...(updateUserDto.password
          ? { password: await hash(updateUserDto.password, 10) }
          : {}),
      };

      const user = await this.prisma.user.update({
        where: { id },
        data,
        include: {
          profile: true,
          address: true,
        },
      });

      return this.sanitizeUser(user);
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  async remove(id: string) {
    try {
      const user = await this.prisma.user.delete({
        where: { id },
        include: {
          profile: true,
          address: true,
        },
      });

      return this.sanitizeUser(user);
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  private sanitizeUser<T extends { password: string }>(user: T) {
    const { password, ...safeUser } = user;
    return safeUser;
  }

  private async ensureProfileExists(profileId: string) {
    const profile = await this.prisma.profile.findUnique({ where: { id: profileId } });
    if (!profile) {
      throw new NotFoundException(`Profile com id ${profileId} nao encontrado`);
    }
  }

  private handlePrismaError(error: unknown, id?: string): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('Email ja cadastrado');
      }

      if (error.code === 'P2003') {
        throw new NotFoundException('Profile informado nao existe');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException(
          id ? `User com id ${id} nao encontrado` : 'User nao encontrado',
        );
      }
    }

    throw error;
  }
}
