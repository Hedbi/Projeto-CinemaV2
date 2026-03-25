import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProfileDto: CreateProfileDto) {
    try {
      return await this.prisma.profile.create({ data: createProfileDto });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  findAll() {
    return this.prisma.profile.findMany({
      include: { users: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { id },
      include: { users: true },
    });

    if (!profile) {
      throw new NotFoundException(`Profile com id ${id} nao encontrado`);
    }

    return profile;
  }

  async update(id: string, updateProfileDto: UpdateProfileDto) {
    try {
      return await this.prisma.profile.update({
        where: { id },
        data: updateProfileDto,
      });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.profile.delete({ where: { id } });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  private handlePrismaError(error: unknown, id?: string): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('Ja existe profile com esse nome');
      }

      if (error.code === 'P2003') {
        throw new ConflictException(
          'Nao e possivel remover profile associado a usuarios',
        );
      }

      if (error.code === 'P2025') {
        throw new NotFoundException(
          id ? `Profile com id ${id} nao encontrado` : 'Profile nao encontrado',
        );
      }
    }

    throw error;
  }
}
