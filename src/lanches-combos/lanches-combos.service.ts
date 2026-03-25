import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLancheComboDto } from './dto/create-lanche-combo.dto';
import { UpdateLancheComboDto } from './dto/update-lanche-combo.dto';

@Injectable()
export class LanchesCombosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createDto: CreateLancheComboDto) {
    try {
      return await this.prisma.lancheCombo.create({ data: createDto });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  findAll() {
    return this.prisma.lancheCombo.findMany({ orderBy: { nome: 'asc' } });
  }

  async findOne(id: number) {
    const item = await this.prisma.lancheCombo.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException(`LancheCombo com id ${id} nao encontrado`);
    }
    return item;
  }

  async update(id: number, updateDto: UpdateLancheComboDto) {
    try {
      return await this.prisma.lancheCombo.update({
        where: { id },
        data: updateDto,
      });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.lancheCombo.delete({ where: { id } });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  private handlePrismaError(error: unknown, id?: number): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('Ja existe lanche/combo com este nome');
      }
      if (error.code === 'P2025') {
        throw new NotFoundException(
          id
            ? `LancheCombo com id ${id} nao encontrado`
            : 'LancheCombo nao encontrado',
        );
      }
    }

    throw error;
  }
}
