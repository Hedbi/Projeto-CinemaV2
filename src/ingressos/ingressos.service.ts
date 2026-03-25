import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TipoIngresso } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIngressoDto } from './dto/create-ingresso.dto';

@Injectable()
export class IngressosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createIngressoDto: CreateIngressoDto) {
    const sessao = await this.prisma.sessao.findUnique({
      where: { id: createIngressoDto.sessaoId },
      include: { sala: true },
    });

    if (!sessao) {
      throw new NotFoundException(
        `Sessao com id ${createIngressoDto.sessaoId} nao encontrada`,
      );
    }

    const vendidos = await this.prisma.ingresso.count({
      where: { sessaoId: createIngressoDto.sessaoId },
    });

    if (vendidos >= sessao.sala.capacidade) {
      throw new BadRequestException(
        'Capacidade da sala atingida para esta sessao',
      );
    }

    const valorPadrao =
      createIngressoDto.tipo === TipoIngresso.MEIA
        ? Number(sessao.valorIngresso) / 2
        : Number(sessao.valorIngresso);

    return this.prisma.ingresso.create({
      data: {
        ...createIngressoDto,
        valorPago: createIngressoDto.valorPago ?? valorPadrao,
      },
      include: {
        sessao: {
          include: {
            filme: true,
            sala: true,
          },
        },
      },
    });
  }

  findAll() {
    return this.prisma.ingresso.findMany({
      include: {
        sessao: {
          include: {
            filme: true,
            sala: true,
          },
        },
      },
    });
  }

  async findOne(id: number) {
    const ingresso = await this.prisma.ingresso.findUnique({
      where: { id },
      include: {
        sessao: {
          include: {
            filme: true,
            sala: true,
          },
        },
      },
    });

    if (!ingresso) {
      throw new NotFoundException(`Ingresso com id ${id} nao encontrado`);
    }

    return ingresso;
  }
}
