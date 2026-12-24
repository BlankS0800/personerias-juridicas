import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards } from '@nestjs/common';
import { TramitesService } from './tramites.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser, type AuthUser } from '../common/decorators/current-user.decorator.js';
import { RolUsuario } from '../common/enums/rol-usuario.enum.js';

@Controller('tramites')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TramitesController {
  constructor(private readonly tramitesService: TramitesService) {}

  @Get()
  findAll(@CurrentUser() user: AuthUser, @Query('vista') vista?: string) {
    return this.tramitesService.findAll(user, vista);
  }

  @Get('resumen-kpis')
  kpis(@CurrentUser() user: AuthUser) {
    return this.tramitesService.resumenKpis(user);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tramitesService.findById(id);
  }

  @Post()
  @Roles(RolUsuario.USUARIO)
  crear(
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      tipoTramiteId: number;
      rubroNombreId?: number | null;
      denominacionEntidad: string;
      sigla?: string;
      municipio?: string;
      provincia?: string;
      esCambioNombre?: boolean;
    },
  ) {
    return this.tramitesService.crear(user, body);
  }

  // Etapa 1
  @Patch(':id/e1/enviar-secretaria')
  @Roles(RolUsuario.USUARIO)
  e1Enviar(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tramitesService.e1EnviarSecretaria(id, user);
  }

  @Patch(':id/e1/generar-hoja-ruta')
  @Roles(RolUsuario.SECRETARIA)
  e1HojaRuta(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tramitesService.e1GenerarHojaRuta(id, user);
  }

  @Patch(':id/e1/sellar-derivar')
  @Roles(RolUsuario.JEFA_UNIDAD)
  e1Sellar(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tramitesService.e1SellarDerivar(id, user);
  }

  @Patch(':id/e1/dictamen-encargado')
  @Roles(RolUsuario.ENCARGADO_APROBACION)
  e1Dictamen(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { decision: 'RESERVAR' | 'OBSERVAR'; observacion?: string },
  ) {
    return this.tramitesService.e1DictamenEncargado(id, user, body);
  }

  @Patch(':id/e1/subsanar-nombre')
  @Roles(RolUsuario.USUARIO)
  e1Subsanar(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { denominacionEntidad?: string; nota?: string },
  ) {
    return this.tramitesService.e1SubsanarNombre(id, user, body);
  }

  @Post(':id/e1/registrar-pago-75')
  @Roles(RolUsuario.USUARIO)
  e1Pago75(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { numeroBoleta: string },
  ) {
    return this.tramitesService.e1RegistrarPago75(id, user, body);
  }

  @Patch(':id/e1/emitir-certificado-nombre')
  @Roles(RolUsuario.ENCARGADO_APROBACION)
  e1Certificado(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tramitesService.e1EmitirCertificadoNombre(id, user);
  }

  // Etapa 2
  @Post(':id/e2/registrar-pago-165')
  @Roles(RolUsuario.USUARIO)
  e2Pago165(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { numeroBoleta?: string; esExento?: boolean },
  ) {
    return this.tramitesService.e2RegistrarPago165(id, user, body);
  }

  @Patch(':id/e2/enviar-carpeta')
  @Roles(RolUsuario.USUARIO)
  e2Enviar(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tramitesService.e2EnviarCarpeta(id, user);
  }

  @Patch(':id/e2/justificar-doc/:docId')
  @Roles(RolUsuario.USUARIO)
  e2Justificar(
    @Param('id') id: string,
    @Param('docId') docId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { justificacion: string },
  ) {
    return this.tramitesService.e2JustificarDoc(id, docId, user, body.justificacion);
  }

  @Patch(':id/e2/confirmar-prevalidacion')
  @Roles(RolUsuario.USUARIO)
  e2ConfirmarPrev(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tramitesService.e2ConfirmarPrevalidacion(id, user);
  }

  @Patch(':id/e2/sortear-tecnico')
  @Roles(RolUsuario.JEFA_UNIDAD)
  e2Sortear(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { tecnicoId?: string },
  ) {
    return this.tramitesService.e2SortearTecnico(id, user, body?.tecnicoId);
  }

  @Patch(':id/e2/dictamen-tecnico')
  @Roles(RolUsuario.TECNICO)
  e2Dictamen(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { observacionGeneral?: string },
  ) {
    return this.tramitesService.e2DictamenTecnico(id, user, body?.observacionGeneral);
  }

  // Etapa 2.1
  @Patch(':id/e21/presentar-subsanacion')
  @Roles(RolUsuario.USUARIO)
  e21Presentar(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { notaSubsanacion: string },
  ) {
    return this.tramitesService.e21PresentarSubsanacion(id, user, body.notaSubsanacion);
  }

  @Patch(':id/e21/verificar-subsanacion')
  @Roles(RolUsuario.TECNICO)
  e21Verificar(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { conforme: boolean; observacion?: string },
  ) {
    return this.tramitesService.e21VerificarSubsanacion(id, user, body);
  }

  @Post(':id/e21/registrar-pago-20')
  @Roles(RolUsuario.USUARIO)
  e21Pago20(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { numeroBoleta: string },
  ) {
    return this.tramitesService.e21RegistrarPago20(id, user, body);
  }

  @Patch(':id/e21/devolver-tecnico')
  @Roles(RolUsuario.SECRETARIA)
  e21Devolver(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tramitesService.e21DevolverTecnico(id, user);
  }

  // Etapa 2.2
  @Patch(':id/e22/emitir-proyecto-resolucion')
  @Roles(RolUsuario.TECNICO)
  e22Proyecto(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body()
    body: {
      informeTecnicoNumero?: string;
      informeTecnicoResumen: string;
      certificadoNumero?: string;
      resolucionTexto: string;
    },
  ) {
    return this.tramitesService.e22EmitirProyectoResolucion(id, user, body);
  }

  @Patch(':id/e22/enviar-notaria-firma')
  @Roles(RolUsuario.SECRETARIA)
  e22EnviarFirma(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tramitesService.e22EnviarNotariaFirma(id, user);
  }

  @Patch(':id/e22/registrar-firma-gobernador')
  @Roles(RolUsuario.SECRETARIA)
  e22RegistrarFirma(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { numeroResolucion?: string },
  ) {
    return this.tramitesService.e22RegistrarFirmaGobernador(id, user, body);
  }

  @Patch(':id/e22/notificar-usuario')
  @Roles(RolUsuario.NOTIFICADORA)
  e22Notificar(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.tramitesService.e22NotificarUsuario(id, user);
  }

  @Patch(':id/e22/respuesta-conformidad')
  @Roles(RolUsuario.USUARIO, RolUsuario.NOTIFICADORA)
  e22Conformidad(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { conforme: boolean; motivoEnmienda?: string },
  ) {
    return this.tramitesService.e22RespuestaConformidad(id, user, body);
  }

  @Patch(':id/e22/completar-enmienda')
  @Roles(RolUsuario.TECNICO)
  e22Enmienda(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { resolucionTexto?: string; detalleEnmienda: string },
  ) {
    return this.tramitesService.e22CompletarEnmienda(id, user, body);
  }

  @Post(':id/e22/registrar-protocolizacion')
  @Roles(RolUsuario.USUARIO, RolUsuario.NOTIFICADORA)
  e22Protocolizar(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { numeroBoleta: string; montoBs?: number },
  ) {
    return this.tramitesService.e22RegistrarProtocolizacion(id, user, body);
  }
}
