import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TipoIngresso } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIngressoDto } from './dto/create-ingresso.dto';
import { UpdateIngressoDto } from './dto/update-ingresso.dto';

@Injectable()
export class IngressosService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly includeConfig = {
    sessao: {
      include: {
        filme: true,
        sala: true,
      },
    },
  } as const;

  async create(createIngressoDto: CreateIngressoDto) {
    const sessao = await this.ensureSessaoExists(createIngressoDto.sessaoId);
    await this.ensureCapacity(createIngressoDto.sessaoId);

    const valorPadrao =
      createIngressoDto.tipo === TipoIngresso.MEIA
        ? Number(sessao.valorIngresso) / 2
        : Number(sessao.valorIngresso);

    return this.prisma.ingresso.create({
      data: {
        ...createIngressoDto,
        valorPago: createIngressoDto.valorPago ?? valorPadrao,
      },
      include: this.includeConfig,
    });
  }

  findAll() {
    return this.prisma.ingresso.findMany({ include: this.includeConfig });
  }

  async findOne(id: number) {
    const ingresso = await this.prisma.ingresso.findUnique({
      where: { id },
      include: this.includeConfig,
    });

    if (!ingresso) {
      throw new NotFoundException(`Ingresso com id ${id} nao encontrado`);
    }

    return ingresso;
  }

  async update(id: number, updateIngressoDto: UpdateIngressoDto) {
    const current = await this.prisma.ingresso.findUnique({ where: { id } });

    if (!current) {
      throw new NotFoundException(`Ingresso com id ${id} nao encontrado`);
    }

    const sessaoId = updateIngressoDto.sessaoId ?? current.sessaoId;
    const tipo = updateIngressoDto.tipo ?? current.tipo;

    const sessao = await this.ensureSessaoExists(sessaoId);
    if (sessaoId !== current.sessaoId) {
      await this.ensureCapacity(sessaoId);
    }

    const valorPadrao =
      tipo === TipoIngresso.MEIA
        ? Number(sessao.valorIngresso) / 2
        : Number(sessao.valorIngresso);

    const updated = await this.prisma.ingresso.update({
      where: { id },
      data: {
        ...updateIngressoDto,
        valorPago: updateIngressoDto.valorPago ?? valorPadrao,
      },
      include: this.includeConfig,
    });

    await this.recalculateLinkedPedidos(id);
    return updated;
  }

  async remove(id: number) {
    const ingresso = await this.prisma.ingresso.findUnique({ where: { id } });

    if (!ingresso) {
      throw new NotFoundException(`Ingresso com id ${id} nao encontrado`);
    }

    await this.prisma.$transaction(async (tx) => {
      const links = await tx.pedidoIngresso.findMany({ where: { ingressoId: id } });
      const pedidoIds = [...new Set(links.map((item) => item.pedidoId))];

      if (pedidoIds.length > 0) {
        await tx.pedidoIngresso.deleteMany({ where: { ingressoId: id } });
      }

      await tx.ingresso.delete({ where: { id } });

      for (const pedidoId of pedidoIds) {
        await this.recalculatePedidoTotal(tx, pedidoId);
      }
    });

    return { message: 'Ingresso removido com sucesso' };
  }

  private async ensureSessaoExists(sessaoId: number) {
    const sessao = await this.prisma.sessao.findUnique({
      where: { id: sessaoId },
      include: { sala: true },
    });

    if (!sessao) {
      throw new NotFoundException(`Sessao com id ${sessaoId} nao encontrada`);
    }

    return sessao;
  }

  private async ensureCapacity(sessaoId: number) {
    const sessao = await this.ensureSessaoExists(sessaoId);
    const vendidos = await this.prisma.ingresso.count({ where: { sessaoId } });

    if (vendidos >= sessao.sala.capacidade) {
      throw new BadRequestException('Capacidade da sala atingida para esta sessao');
    }
  }

  private async recalculateLinkedPedidos(ingressoId: number) {
    const links = await this.prisma.pedidoIngresso.findMany({ where: { ingressoId } });
    const pedidoIds = [...new Set(links.map((item) => item.pedidoId))];

    for (const pedidoId of pedidoIds) {
      await this.recalculatePedidoTotal(this.prisma, pedidoId);
    }
  }

  private async recalculatePedidoTotal(
    tx: PrismaService | Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
    pedidoId: number,
  ) {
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
}
