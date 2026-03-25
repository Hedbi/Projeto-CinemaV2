import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';

@Injectable()
export class PedidosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createPedidoDto: CreatePedidoDto) {
    const ingressoIds = createPedidoDto.ingressoIds ?? [];
    const lanches = createPedidoDto.lanches ?? [];

    if (ingressoIds.length === 0 && lanches.length === 0) {
      throw new BadRequestException(
        'Pedido deve conter pelo menos um ingresso ou lanche/combo',
      );
    }

    const ingressos =
      ingressoIds.length > 0
        ? await this.prisma.ingresso.findMany({ where: { id: { in: ingressoIds } } })
        : [];

    if (ingressos.length !== ingressoIds.length) {
      throw new NotFoundException('Um ou mais ingressos nao foram encontrados');
    }

    if (ingressoIds.length > 0) {
      const jaEmPedido = await this.prisma.pedidoIngresso.findFirst({
        where: { ingressoId: { in: ingressoIds } },
      });

      if (jaEmPedido) {
        throw new ConflictException(
          'Ha ingresso informado que ja esta vinculado a outro pedido',
        );
      }
    }

    const lancheIds = lanches.map((item) => item.lancheComboId);
    const lancheCombos =
      lancheIds.length > 0
        ? await this.prisma.lancheCombo.findMany({ where: { id: { in: lancheIds } } })
        : [];

    if (lancheCombos.length !== lancheIds.length) {
      throw new NotFoundException('Um ou mais lanches/combos nao foram encontrados');
    }

    const totalIngressos = ingressos.reduce(
      (acc, ingresso) => acc + Number(ingresso.valorPago),
      0,
    );

    const lancheMap = new Map(lancheCombos.map((item) => [item.id, item]));
    const totalLanches = lanches.reduce((acc, item) => {
      const lanche = lancheMap.get(item.lancheComboId);
      if (!lanche) {
        return acc;
      }
      return acc + Number(lanche.preco) * item.quantidade;
    }, 0);

    const valorTotal = totalIngressos + totalLanches;

    return this.prisma.pedido.create({
      data: {
        valorTotal,
        ingressos: {
          create: ingressoIds.map((ingressoId) => ({ ingressoId })),
        },
        lancheCombos: {
          create: lanches.map((item) => ({
            lancheComboId: item.lancheComboId,
            quantidade: item.quantidade,
          })),
        },
      },
      include: {
        ingressos: { include: { ingresso: true } },
        lancheCombos: { include: { lancheCombo: true } },
      },
    });
  }

  findAll() {
    return this.prisma.pedido.findMany({
      include: {
        ingressos: {
          include: {
            ingresso: {
              include: {
                sessao: {
                  include: {
                    filme: true,
                    sala: true,
                  },
                },
              },
            },
          },
        },
        lancheCombos: { include: { lancheCombo: true } },
      },
    });
  }

  async findOne(id: number) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id },
      include: {
        ingressos: {
          include: {
            ingresso: {
              include: {
                sessao: {
                  include: {
                    filme: true,
                    sala: true,
                  },
                },
              },
            },
          },
        },
        lancheCombos: { include: { lancheCombo: true } },
      },
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido com id ${id} nao encontrado`);
    }

    return pedido;
  }
}
