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
import { CreateSalaDto } from './dto/create-sala.dto';
import { UpdateSalaDto } from './dto/update-sala.dto';
import { SalasService } from './salas.service';

@ApiTags('salas')
@Controller('salas')
export class SalasController {
  constructor(private readonly salasService: SalasService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar sala' })
  create(@Body() createSalaDto: CreateSalaDto) {
    return this.salasService.create(createSalaDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar salas' })
  findAll() {
    return this.salasService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar sala por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.salasService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar sala' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSalaDto: UpdateSalaDto,
  ) {
    return this.salasService.update(id, updateSalaDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover sala' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.salasService.remove(id);
  }
}
