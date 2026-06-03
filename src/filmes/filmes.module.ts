import { Module } from '@nestjs/common';
import { AllowedProfilesGuard } from '../auth/guards/allowed-profiles.guard';
import { PrismaModule } from '../prisma/prisma.module';
import { FilmesController } from './filmes.controller';
import { FilmesService } from './filmes.service';

@Module({
  imports: [PrismaModule],
  controllers: [FilmesController],
  providers: [FilmesService, AllowedProfilesGuard],
})
export class FilmesModule {}
