import { Module } from '@nestjs/common';
import { AllowedProfilesGuard } from '../auth/guards/allowed-profiles.guard';
import { PrismaModule } from '../prisma/prisma.module';
import { SalasController } from './salas.controller';
import { SalasService } from './salas.service';

@Module({
  imports: [PrismaModule],
  controllers: [SalasController],
  providers: [SalasService, AllowedProfilesGuard],
})
export class SalasModule {}
