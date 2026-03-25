import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsInt,
  IsOptional,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class PedidoLancheItemDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  lancheComboId: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  quantidade: number;
}

export class CreatePedidoDto {
  @ApiProperty({ example: [1, 2], required: false })
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @IsOptional()
  ingressoIds?: number[];

  @ApiProperty({ type: [PedidoLancheItemDto], required: false })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PedidoLancheItemDto)
  @IsOptional()
  lanches?: PedidoLancheItemDto[];
}
