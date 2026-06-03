import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AllowedProfiles } from '../auth/decorators/allowed-profiles.decorator';
import { AllowedProfilesGuard } from '../auth/guards/allowed-profiles.guard';
import { CreateGeneroDto } from './dto/create-genero.dto';
import { UpdateGeneroDto } from './dto/update-genero.dto';
import { GenerosService } from './generos.service';

@ApiTags('generos')
@Controller('generos')
export class GenerosController {
  constructor(private readonly generosService: GenerosService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar genero' })
  create(@Body() createGeneroDto: CreateGeneroDto) {
    return this.generosService.create(createGeneroDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar generos' })
  findAll() {
    return this.generosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar genero por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.generosService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar genero' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateGeneroDto: UpdateGeneroDto,
  ) {
    return this.generosService.update(id, updateGeneroDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover genero' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.generosService.remove(id);
  }
}
