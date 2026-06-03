import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSessaoDto } from './dto/create-sessao.dto';
import { UpdateSessaoDto } from './dto/update-sessao.dto';

@Injectable()
export class SessoesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createSessaoDto: CreateSessaoDto) {
    const filme = await this.ensureFilmeExists(createSessaoDto.filmeId);
    await this.ensureSalaExists(createSessaoDto.salaId);

    await this.ensureNoOverlap(
      createSessaoDto.salaId,
      new Date(createSessaoDto.horarioInicio),
      filme.duracaoMinutos,
    );

    return this.prisma.sessao.create({
      data: {
        ...createSessaoDto,
        horarioInicio: new Date(createSessaoDto.horarioInicio),
      },
      include: { filme: true, sala: true },
    });
  }

  findAll() {
    return this.prisma.sessao.findMany({ include: { filme: true, sala: true } });
  }

  async findOne(id: number) {
    const sessao = await this.prisma.sessao.findUnique({
      where: { id },
      include: { filme: true, sala: true },
    });

    if (!sessao) {
      throw new NotFoundException(`Sessao com id ${id} nao encontrada`);
    }

    return sessao;
  }

  async update(id: number, updateSessaoDto: UpdateSessaoDto) {
    const current = await this.prisma.sessao.findUnique({
      where: { id },
      include: { filme: true },
    });

    if (!current) {
      throw new NotFoundException(`Sessao com id ${id} nao encontrada`);
    }

    const filmeId = updateSessaoDto.filmeId ?? current.filmeId;
    const salaId = updateSessaoDto.salaId ?? current.salaId;
    const horarioInicio = updateSessaoDto.horarioInicio
      ? new Date(updateSessaoDto.horarioInicio)
      : current.horarioInicio;

    const filme = await this.ensureFilmeExists(filmeId);
    await this.ensureSalaExists(salaId);

    await this.ensureNoOverlap(salaId, horarioInicio, filme.duracaoMinutos, id);

    return this.prisma.sessao.update({
      where: { id },
      data: {
        ...updateSessaoDto,
        horarioInicio: updateSessaoDto.horarioInicio
          ? new Date(updateSessaoDto.horarioInicio)
          : undefined,
      },
      include: { filme: true, sala: true },
    });
  }

  async remove(id: number) {
    const sessao = await this.prisma.sessao.findUnique({ where: { id } });
    if (!sessao) {
      throw new NotFoundException(`Sessao com id ${id} nao encontrada`);
    }

    await this.prisma.$transaction(async (tx) => {
      const ingressos = await tx.ingresso.findMany({
        where: { sessaoId: id },
        select: { id: true },
      });

      const ingressoIds = ingressos.map((item) => item.id);

      if (ingressoIds.length > 0) {
        const links = await tx.pedidoIngresso.findMany({
          where: { ingressoId: { in: ingressoIds } },
          select: { pedidoId: true },
        });

        const pedidoIds = [...new Set(links.map((item) => item.pedidoId))];

        await tx.pedidoIngresso.deleteMany({
          where: { ingressoId: { in: ingressoIds } },
        });

        await tx.ingresso.deleteMany({ where: { id: { in: ingressoIds } } });

        for (const pedidoId of pedidoIds) {
          await this.recalculatePedidoTotal(tx, pedidoId);
        }
      }

      await tx.sessao.delete({ where: { id } });
    });

    return { message: 'Sessao removida com sucesso' };
  }

  private async recalculatePedidoTotal(tx: Prisma.TransactionClient, pedidoId: number) {
    const pedido = await tx.pedido.findUnique({
      where: { id: pedidoId },
      include: {
        ingressos: { include: { ingresso: true } },
        lancheCombos: { include: { lancheCombo: true } },
      },
    });

    if (!pedido) {
      return;
    }

    const totalIngressos = pedido.ingressos.reduce(
      (acc, item) => acc + Number(item.ingresso.valorPago),
      0,
    );

    const totalLanches = pedido.lancheCombos.reduce(
      (acc, item) => acc + Number(item.lancheCombo.preco) * item.quantidade,
      0,
    );

    const valorTotal = totalIngressos + totalLanches;

    if (valorTotal <= 0) {
      await tx.pedido.delete({ where: { id: pedidoId } });
      return;
    }

    await tx.pedido.update({ where: { id: pedidoId }, data: { valorTotal } });
  }

  private async ensureNoOverlap(
    salaId: number,
    novoInicio: Date,
    duracaoMinutos: number,
    ignoreSessaoId?: number,
  ) {
    const novoFim = new Date(novoInicio.getTime() + duracaoMinutos * 60_000);

    const sessoesSala = await this.prisma.sessao.findMany({
      where: {
        salaId,
        ...(ignoreSessaoId ? { id: { not: ignoreSessaoId } } : {}),
      },
      include: { filme: true },
    });

    const overlap = sessoesSala.some((sessao) => {
      const inicioExistente = sessao.horarioInicio;
      const fimExistente = new Date(
        inicioExistente.getTime() + sessao.filme.duracaoMinutos * 60_000,
      );
      return novoInicio < fimExistente && novoFim > inicioExistente;
    });

    if (overlap) {
      throw new BadRequestException(
        'A sala ja possui sessao em horario sobreposto',
      );
    }
  }

  private async ensureFilmeExists(id: number) {
    const filme = await this.prisma.filme.findUnique({ where: { id } });
    if (!filme) {
      throw new NotFoundException(`Filme com id ${id} nao encontrado`);
    }
    return filme;
  }

  private async ensureSalaExists(id: number) {
    const sala = await this.prisma.sala.findUnique({ where: { id } });
    if (!sala) {
      throw new NotFoundException(`Sala com id ${id} nao encontrada`);
    }
    return sala;
  }
}
