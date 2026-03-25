import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSalaDto } from './dto/create-sala.dto';
import { UpdateSalaDto } from './dto/update-sala.dto';

@Injectable()
export class SalasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createSalaDto: CreateSalaDto) {
    try {
      return await this.prisma.sala.create({ data: createSalaDto });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  findAll() {
    return this.prisma.sala.findMany({ orderBy: { numero: 'asc' } });
  }

  async findOne(id: number) {
    const sala = await this.prisma.sala.findUnique({ where: { id } });
    if (!sala) {
      throw new NotFoundException(`Sala com id ${id} nao encontrada`);
    }
    return sala;
  }

  async update(id: number, updateSalaDto: UpdateSalaDto) {
    try {
      return await this.prisma.sala.update({
        where: { id },
        data: updateSalaDto,
      });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.sala.delete({ where: { id } });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  private handlePrismaError(error: unknown, id?: number): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('Ja existe sala com este numero');
      }
      if (error.code === 'P2025') {
        throw new NotFoundException(
          id ? `Sala com id ${id} nao encontrada` : 'Sala nao encontrada',
        );
      }
      if (error.code === 'P2003') {
        throw new ConflictException('Nao e possivel remover sala com sessoes');
      }
    }

    throw error;
  }
}
