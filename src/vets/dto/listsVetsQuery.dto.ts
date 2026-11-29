import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { UserStatus } from '../../generated/prisma/enums';

export class ListVetsQueryDto {
  @ApiPropertyOptional({
    description: 'Termo de busca (CPF, nome ou e-mail do usuário, ou CRMV)',
    example: 'Maria',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description:
      'Filtra pelo status do usuário do veterinário. Aceita um ou mais valores separados por vírgula; sem o parâmetro, retorna todos',
    example: 'ACTIVE',
    enum: UserStatus,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.split(',').map((s) => s.trim()).filter(Boolean)
      : value,
  )
  @IsEnum(UserStatus, { each: true })
  status?: UserStatus[];

  @ApiPropertyOptional({
    description: 'Número da página (começa em 1)',
    example: 1,
    default: 1,
    minimum: 1,
    type: Number,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;
}
