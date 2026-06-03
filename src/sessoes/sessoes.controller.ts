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
import { CreateSessaoDto } from './dto/create-sessao.dto';
import { UpdateSessaoDto } from './dto/update-sessao.dto';
import { SessoesService } from './sessoes.service';

@ApiTags('sessoes')
@Controller('sessoes')
export class SessoesController {
  constructor(private readonly sessoesService: SessoesService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar sessao com validacao de sobreposicao' })
  create(@Body() createSessaoDto: CreateSessaoDto) {
    return this.sessoesService.create(createSessaoDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar sessoes' })
  findAll() {
    return this.sessoesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar sessao por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.sessoesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar sessao com validacao de sobreposicao' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSessaoDto: UpdateSessaoDto,
  ) {
    return this.sessoesService.update(id, updateSessaoDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), AllowedProfilesGuard)
  @AllowedProfiles('ADMIN', 'OPERADOR')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover sessao' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.sessoesService.remove(id);
  }
}
