import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateLancheComboDto } from './dto/create-lanche-combo.dto';
import { UpdateLancheComboDto } from './dto/update-lanche-combo.dto';
import { LanchesCombosService } from './lanches-combos.service';

@ApiTags('lanches-combos')
@Controller('lanches-combos')
export class LanchesCombosController {
  constructor(private readonly service: LanchesCombosService) {}

  @Post()
  @ApiOperation({ summary: 'Criar lanche/combo' })
  create(@Body() createDto: CreateLancheComboDto) {
    return this.service.create(createDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar lanches/combos' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar lanche/combo por id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar lanche/combo' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateLancheComboDto,
  ) {
    return this.service.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover lanche/combo' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
