import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateSalaDto {
  @ApiProperty({ example: 'Sala 1' })
  @IsString()
  @IsNotEmpty()
  numero: string;

  @ApiProperty({ example: 120 })
  @IsInt()
  @Min(1)
  capacidade: number;
}
