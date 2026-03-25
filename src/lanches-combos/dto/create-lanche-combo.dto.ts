import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateLancheComboDto {
  @ApiProperty({ example: 'Combo Pipoca + Refri' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'Pipoca grande e refrigerante 700ml' })
  @IsString()
  @IsNotEmpty()
  descricao: string;

  @ApiProperty({ example: 28.9 })
  @IsNumber()
  @Min(0)
  preco: number;

  @ApiProperty({ example: 'Pipoca grande, Refrigerante 700ml', required: false })
  @IsString()
  @IsOptional()
  itensDescricao?: string;
}
