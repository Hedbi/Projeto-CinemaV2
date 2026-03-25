import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGeneroDto } from './dto/create-genero.dto';
import { UpdateGeneroDto } from './dto/update-genero.dto';

@Injectable()
export class GenerosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createGeneroDto: CreateGeneroDto) {
    try {
      return await this.prisma.genero.create({ data: createGeneroDto });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  findAll() {
    return this.prisma.genero.findMany({ orderBy: { nome: 'asc' } });
  }

  async findOne(id: number) {
    const genero = await this.prisma.genero.findUnique({ where: { id } });
    if (!genero) {
      throw new NotFoundException(`Genero com id ${id} nao encontrado`);
    }
    return genero;
  }

  async update(id: number, updateGeneroDto: UpdateGeneroDto) {
    try {
      return await this.prisma.genero.update({
        where: { id },
        data: updateGeneroDto,
      });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.genero.delete({ where: { id } });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  private handlePrismaError(error: unknown, id?: number): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('Genero com este nome ja existe');
      }
      if (error.code === 'P2025') {
        throw new NotFoundException(
          id ? `Genero com id ${id} nao encontrado` : 'Genero nao encontrado',
        );
      }
      if (error.code === 'P2003') {
        throw new ConflictException(
          'Nao e possivel remover genero com filmes vinculados',
        );
      }
    }

    throw error;
  }
}
