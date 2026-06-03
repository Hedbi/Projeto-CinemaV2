import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateIngressoDto } from './dto/create-ingresso.dto';
import { UpdateIngressoDto } from './dto/update-ingresso.dto';
import { IngressosService } from './ingressos.service';

@ApiTags('ingressos')
@Controller('ingressos')
export class IngressosController {
  constructor(private readonly ingressosService: IngressosService) {}

  @Post()
  @ApiOperation({ summary: 'Criar ingresso com controle de capacidade' })
  create(@Body() createIngressoDto: CreateIngressoDto) {
    return this.ingressosService.create(createIngressoDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar ingressos' })
  findAll() {
    return this.ingressosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar ingresso por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ingressosService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar ingresso' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateIngressoDto: UpdateIngressoDto,
  ) {
    return this.ingressosService.update(id, updateIngressoDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover ingresso' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.ingressosService.remove(id);
  }
}
