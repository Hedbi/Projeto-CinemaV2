import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateFilmeDto {
  @ApiProperty({ example: 'Interstellar' })
  @IsString()
  @IsNotEmpty()
  titulo: string;

  @ApiProperty({ example: 'Exploracao espacial e sobrevivencia', required: false })
  @IsString()
  @IsOptional()
  sinopse?: string;

  @ApiProperty({ example: '12 anos' })
  @IsString()
  @IsNotEmpty()
  classificacaoEtaria: string;

  @ApiProperty({ example: 169 })
  @IsInt()
  @Min(1)
  duracaoMinutos: number;

  @ApiProperty({ example: 'Matthew McConaughey, Anne Hathaway', required: false })
  @IsString()
  @IsOptional()
  elenco?: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  generoId: number;

  @ApiProperty({ example: '2026-03-01T00:00:00.000Z', required: false })
  @IsDateString()
  @IsOptional()
  dataInicioExibicao?: string;

  @ApiProperty({ example: '2026-04-01T00:00:00.000Z', required: false })
  @IsDateString()
  @IsOptional()
  dataFinalExibicao?: string;
}
