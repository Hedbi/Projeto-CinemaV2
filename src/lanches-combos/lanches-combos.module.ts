import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { LanchesCombosController } from './lanches-combos.controller';
import { LanchesCombosService } from './lanches-combos.service';

@Module({
  imports: [PrismaModule],
  controllers: [LanchesCombosController],
  providers: [LanchesCombosService],
})
export class LanchesCombosModule {}
