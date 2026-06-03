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
import { CreateFilmeDto } from './dto/create-filme.dto';
import { UpdateFilmeDto } from './dto/update-filme.dto';
import { FilmesService } from './filmes.service';

@ApiTags('filmes')
@Controller('filmes')
export class FilmesController {
  constructor(private readonly filmesService: FilmesService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar filme' })
  create(@Body() createFilmeDto: CreateFilmeDto) {
    return this.filmesService.create(createFilmeDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar filmes com genero' })
  findAll() {
    return this.filmesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar filme por id com genero' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.filmesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar filme' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFilmeDto: UpdateFilmeDto,
  ) {
    return this.filmesService.update(id, updateFilmeDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover filme' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.filmesService.remove(id);
  }
}
