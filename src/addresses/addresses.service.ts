import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class AddressesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createAddressDto: CreateAddressDto) {
    await this.ensureUserExists(createAddressDto.userId);

    try {
      return await this.prisma.address.create({
        data: createAddressDto,
        include: { user: { include: { profile: true } } },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  findAll() {
    return this.prisma.address.findMany({
      include: { user: { include: { profile: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const address = await this.prisma.address.findUnique({
      where: { id },
      include: { user: { include: { profile: true } } },
    });

    if (!address) {
      throw new NotFoundException(`Address com id ${id} nao encontrado`);
    }

    return address;
  }

  async update(id: string, updateAddressDto: UpdateAddressDto) {
    if (updateAddressDto.userId) {
      await this.ensureUserExists(updateAddressDto.userId);
    }

    try {
      return await this.prisma.address.update({
        where: { id },
        data: updateAddressDto,
        include: { user: { include: { profile: true } } },
      });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.address.delete({ where: { id } });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  private async ensureUserExists(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User com id ${userId} nao encontrado`);
    }
  }

  private handlePrismaError(error: unknown, id?: string): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ConflictException('User informado ja possui endereco');
      }

      if (error.code === 'P2003') {
        throw new NotFoundException('User informado nao existe');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException(
          id ? `Address com id ${id} nao encontrado` : 'Address nao encontrado',
        );
      }
    }

    throw error;
  }
}
