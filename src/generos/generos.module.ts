import { Module } from '@nestjs/common';
import { AllowedProfilesGuard } from '../auth/guards/allowed-profiles.guard';
import { PrismaModule } from '../prisma/prisma.module';
import { GenerosController } from './generos.controller';
import { GenerosService } from './generos.service';

@Module({
  imports: [PrismaModule],
  controllers: [GenerosController],
  providers: [GenerosService, AllowedProfilesGuard],
})
export class GenerosModule {}
