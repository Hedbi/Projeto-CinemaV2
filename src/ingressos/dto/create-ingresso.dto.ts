import { ApiProperty } from '@nestjs/swagger';
import { TipoIngresso } from '../../generated/prisma/client';
import { IsEnum, IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateIngressoDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  sessaoId: number;

  @ApiProperty({ enum: TipoIngresso, example: TipoIngresso.INTEIRA })
  @IsEnum(TipoIngresso)
  tipo: TipoIngresso;

  @ApiProperty({ example: 35.5, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  valorPago?: number;
}
