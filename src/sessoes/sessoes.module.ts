import { Module } from '@nestjs/common';
import { AllowedProfilesGuard } from '../auth/guards/allowed-profiles.guard';
import { PrismaModule } from '../prisma/prisma.module';
import { SessoesController } from './sessoes.controller';
import { SessoesService } from './sessoes.service';

@Module({
  imports: [PrismaModule],
  controllers: [SessoesController],
  providers: [SessoesService, AllowedProfilesGuard],
})
export class SessoesModule {}
