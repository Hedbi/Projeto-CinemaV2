import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFilmeDto } from './dto/create-filme.dto';
import { UpdateFilmeDto } from './dto/update-filme.dto';

@Injectable()
export class FilmesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createFilmeDto: CreateFilmeDto) {
    await this.ensureGeneroExists(createFilmeDto.generoId);

    return this.prisma.filme.create({
      data: {
        ...createFilmeDto,
        dataInicioExibicao: createFilmeDto.dataInicioExibicao
          ? new Date(createFilmeDto.dataInicioExibicao)
          : undefined,
        dataFinalExibicao: createFilmeDto.dataFinalExibicao
          ? new Date(createFilmeDto.dataFinalExibicao)
          : undefined,
      },
      include: { genero: true },
    });
  }

  findAll() {
    return this.prisma.filme.findMany({ include: { genero: true } });
  }

  async findOne(id: number) {
    const filme = await this.prisma.filme.findUnique({
      where: { id },
      include: { genero: true },
    });

    if (!filme) {
      throw new NotFoundException(`Filme com id ${id} nao encontrado`);
    }

    return filme;
  }

  async update(id: number, updateFilmeDto: UpdateFilmeDto) {
    await this.ensureFilmeExists(id);

    if (typeof updateFilmeDto.generoId === 'number') {
      await this.ensureGeneroExists(updateFilmeDto.generoId);
    }

    return this.prisma.filme.update({
      where: { id },
      data: {
        ...updateFilmeDto,
        dataInicioExibicao: updateFilmeDto.dataInicioExibicao
          ? new Date(updateFilmeDto.dataInicioExibicao)
          : undefined,
        dataFinalExibicao: updateFilmeDto.dataFinalExibicao
          ? new Date(updateFilmeDto.dataFinalExibicao)
          : undefined,
      },
      include: { genero: true },
    });
  }

  async remove(id: number) {
    await this.ensureFilmeExists(id);
    return this.prisma.filme.delete({ where: { id } });
  }

  private async ensureGeneroExists(generoId: number) {
    const genero = await this.prisma.genero.findUnique({ where: { id: generoId } });
    if (!genero) {
      throw new NotFoundException(`Genero com id ${generoId} nao encontrado`);
    }
  }

  private async ensureFilmeExists(id: number) {
    const filme = await this.prisma.filme.findUnique({ where: { id } });
    if (!filme) {
      throw new NotFoundException(`Filme com id ${id} nao encontrado`);
    }
  }
}
