// src/procedure/procedure.controller.ts
import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ProcedureService } from './procedure.service';
import { CreateProcedureDto } from './dto/create-procedure.dto';
import { ListProceduresQueryDto } from './dto/list-procedure-query.dto';
import { ListProceduresResponseDto } from './dto/list-procedure-responser.dto';
import { ExtraNoteDto, ExtraNoteResponseDto } from './dto/extra-note.dto';
import { ProcedureResponseDto } from './dto/response-procedure.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/role.guard';
import { StatusGuard } from '../auth/guards/status.guard';
import { Roles } from '../auth/decorator/role.decorator';
import { AllowedStatus } from '../auth/decorator/status.decorator';

@ApiTags('Procedures')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard, StatusGuard)
@Roles('ADMIN', 'VET')
@AllowedStatus('ACTIVE')
@Controller('procedures')
export class ProcedureController {
  constructor(private readonly procedureService: ProcedureService) {}

  @Post()
  @ApiOperation({
    summary: 'Cria um procedimento',
    description:
      'Registra um novo procedimento (consulta, vacina ou exame) para um pet, vinculado a um veterinário.',
  })
  @ApiCreatedResponse({
    description: 'Procedimento criado com sucesso',
    schema: {
      example: {
        id: '1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
        type: 'CONSULTATION',
        notes: 'Paciente apresentou febre e perda de apetite.',
        dateTime: '2026-11-22T14:30:00.000Z',
        petId: '3f2b8c1e-4a5d-4e8f-9b7a-1c2d3e4f5a6b',
        vetId: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
        createdAt: '2026-11-22T14:31:02.000Z',
        extraNotes: [],
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Dados inválidos no corpo da requisição' })
  @ApiNotFoundResponse({ description: 'Pet ou veterinário não encontrado' })
  create(@Body() dto: CreateProcedureDto) {
    return this.procedureService.create(dto);
  }


  @Roles('ADMIN', 'VET', 'RECEP')
  @Get()
  @ApiOperation({
    summary: 'Lista procedimentos',
    description:
      'Retorna os procedimentos paginados, ordenados do mais recente para o mais antigo (`dateTime` desc). Todos os filtros são opcionais e combináveis.',
  })
  @ApiOkResponse({
    description: 'Lista paginada de procedimentos',
    type: ListProceduresResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Parâmetros de query inválidos',
  })
  list(@Query() query: ListProceduresQueryDto) {
    return this.procedureService.list(query);
  }


  @Post(':id/notes')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Adiciona uma nota extra ao procedimento',
    description:
      'Cria uma nova nota vinculada ao procedimento informado. As notas são retornadas em `extraNotes` da listagem, da mais recente para a mais antiga.',
  })
  @ApiParam({
    name: 'id',
    format: 'uuid',
    description: 'ID do procedimento',
  })
  @ApiCreatedResponse({
    description: 'Nota extra criada com sucesso',
    type: ProcedureResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  @ApiNotFoundResponse({ description: 'Procedimento não encontrado' })
  addExtraNote(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ExtraNoteDto,
  ) {
    return this.procedureService.addExtraNote(id, dto);
  } 

  @Roles('ADMIN', 'VET', 'RECEP')
  @Get(':id')
  @ApiOperation({
    summary: 'Busca um procedimento pelo ID',
    description:
      'Retorna o procedimento com o resumo do pet, o resumo do veterinário e as notas extras (da mais recente para a mais antiga).',
  })
  @ApiParam({
    name: 'id',
    format: 'uuid',
    description: 'ID do procedimento',
    example: '45986740-79af-4dd6-97e0-4d6a4828b919',
  })
  @ApiOkResponse({
    description: 'Procedimento encontrado',
    type: ProcedureResponseDto,
  })
  @ApiBadRequestResponse({ description: 'ID inválido (não é um UUID)' })
  @ApiNotFoundResponse({ description: 'Procedimento não encontrado' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ProcedureResponseDto> {
    return this.procedureService.findOne(id);
  }
}
