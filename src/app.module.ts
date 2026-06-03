import { Module } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import { AddressesModule } from './addresses/addresses.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { FilmesModule } from './filmes/filmes.module';
import { GenerosModule } from './generos/generos.module';
import { IngressosModule } from './ingressos/ingressos.module';
import { LanchesCombosModule } from './lanches-combos/lanches-combos.module';
import { PedidosModule } from './pedidos/pedidos.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProfilesModule } from './profiles/profiles.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { SalasModule } from './salas/salas.module';
import { SessoesModule } from './sessoes/sessoes.module';
import { UsersModule } from './users/users.module';
import { SeedService } from './seed/seed.service';

@Module({
  imports: [
    PrismaModule,
    ProfilesModule,
    AuthModule,
    UsersModule,
    AddressesModule,
    GenerosModule,
    FilmesModule,
    SalasModule,
    SessoesModule,
    IngressosModule,
    LanchesCombosModule,
    PedidosModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    SeedService,
    Reflector,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
