import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Tramite } from './entities/tramite.entity.js';
import { TipoTramite } from '../catalogo/entities/tipo-tramite.entity.js';
import { DocumentoTramite } from '../documentos/entities/documento-tramite.entity.js';
import { ObservacionTramite } from '../observaciones/entities/observacion-tramite.entity.js';
import { PagoCaja } from '../pagos/entities/pago-caja.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { EstadoTramite } from '../common/enums/estado-tramite.enum.js';
import { EstadoDocumento } from '../common/enums/estado-documento.enum.js';
import { TipoPago } from '../common/enums/tipo-pago.enum.js';
import { EtapaRequisito } from '../common/enums/etapa-requisito.enum.js';
import { RolUsuario } from '../common/enums/rol-usuario.enum.js';
import { HistorialService } from '../historial/historial.service.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';

@Injectable()
export class TramitesService {
  constructor(
    @InjectRepository(Tramite) private readonly tramiteRepo: Repository<Tramite>,
    @InjectRepository(TipoTramite) private readonly tipoRepo: Repository<TipoTramite>,
    @InjectRepository(DocumentoTramite) private readonly docRepo: Repository<DocumentoTramite>,
    @InjectRepository(ObservacionTramite) private readonly obsRepo: Repository<ObservacionTramite>,
    @InjectRepository(PagoCaja) private readonly pagoRepo: Repository<PagoCaja>,
    @InjectRepository(Usuario) private readonly usuarioRepo: Repository<Usuario>,
    private readonly historialService: HistorialService,
  ) {}

  async findAll(user: AuthUser, vista?: string) {
    const qb = this.tramiteRepo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.tipoTramite', 'tt')
      .leftJoinAndSelect('t.rubroNombre', 'rn')
      .leftJoinAndSelect('t.solicitante', 'sol')
      .leftJoinAndSelect('t.tecnico', 'tec')
      .leftJoinAndSelect('t.encargadoAprobacion', 'enc')
      .leftJoinAndSelect('t.pagos', 'pag')
      .orderBy('t.updatedAt', 'DESC');

    if (user.rol === RolUsuario.USUARIO && vista !== 'todos') {
      qb.where('t.solicitante_id = :id', { id: user.id });
    } else if (user.rol === RolUsuario.TECNICO && vista !== 'todos') {
      qb.where('t.tecnico_id = :id', { id: user.id });
    }

    const items = await qb.getMany();
    return items.map((t) => this.sanitizeUsers(t));
  }

  async findById(id: string) {
    const t = await this.tramiteRepo.findOne({
      where: { id },
      relations: {
        tipoTramite: { requisitos: true },
        rubroNombre: true,
        solicitante: true,
        encargadoAprobacion: true,
        tecnico: true,
        notificadora: true,
        documentos: { requisito: true },
        observaciones: true,
        pagos: true,
        historial: true,
      },
    });
    if (!t) throw new NotFoundException('Trámite no encontrado');
    if (t.tipoTramite?.requisitos) {
      t.tipoTramite.requisitos.sort((a, b) => a.orden - b.orden);
    }
    if (t.documentos) {
      t.documentos.sort((a, b) => {
        if (a.etapa !== b.etapa) return a.etapa.localeCompare(b.etapa);
        const ordA = a.requisito?.orden ?? 999;
        const ordB = b.requisito?.orden ?? 999;
        if (ordA !== ordB) return ordA - ordB;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
    }
    if (t.historial) {
      t.historial.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    if (t.observaciones) {
      t.observaciones.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return this.sanitizeUsers(t);
  }

  async resumenKpis(user: AuthUser) {
    const all = await this.tramiteRepo.find();
    const myItems =
      user.rol === RolUsuario.USUARIO
        ? all.filter((t) => t.solicitanteId === user.id)
        : all;

    return {
      total: myItems.length,
      etapa1: myItems.filter((t) => t.etapaActual === '1').length,
      etapa2: myItems.filter((t) => t.etapaActual === '2').length,
      etapa21: myItems.filter((t) => t.etapaActual === '2.1').length,
      etapa22: myItems.filter((t) => t.etapaActual === '2.2' && t.estado !== EstadoTramite.E22_PROTOCOLIZADO).length,
      protocolizados: myItems.filter((t) => t.estado === EstadoTramite.E22_PROTOCOLIZADO).length,
      pendientesRol: this.countPendientesPorRol(all, user),
    };
  }

  private countPendientesPorRol(all: Tramite[], user: AuthUser): number {
    switch (user.rol) {
      case RolUsuario.USUARIO:
        return all.filter(
          (t) =>
            t.solicitanteId === user.id &&
            [
              EstadoTramite.E1_BORRADOR,
              EstadoTramite.E1_OBSERVADO_NOMBRE,
              EstadoTramite.E1_PAGO_CAJA_75,
              EstadoTramite.E2_CARGA_CARPETA,
              EstadoTramite.E2_OBS_AUTOMATICAS,
              EstadoTramite.E21_NOTA_SUBSANACION,
              EstadoTramite.E21_PAGO_CAJA_20,
              EstadoTramite.E22_VERIFICACION_CONFORMIDAD,
              EstadoTramite.E22_PAGO_PROTOCOLIZACION,
            ].includes(t.estado),
        ).length;
      case RolUsuario.SECRETARIA:
        return all.filter((t) =>
          [
            EstadoTramite.E1_RECEPCION_SECRETARIA,
            EstadoTramite.E21_RECEPCION_SECRETARIA,
            EstadoTramite.E22_GESTION_FIRMA_SECRETARIA,
            EstadoTramite.E22_FIRMA_GOBERNADOR,
          ].includes(t.estado),
        ).length;
      case RolUsuario.JEFA_UNIDAD:
        return all.filter((t) =>
          [EstadoTramite.E1_DERIVACION_JEFA, EstadoTramite.E2_SORTEO_JEFA].includes(t.estado),
        ).length;
      case RolUsuario.ENCARGADO_APROBACION:
        return all.filter((t) =>
          [EstadoTramite.E1_REVISION_ENCARGADO, EstadoTramite.E1_VERIFICACION_PAGO_75].includes(t.estado),
        ).length;
      case RolUsuario.TECNICO:
        return all.filter(
          (t) =>
            t.tecnicoId === user.id &&
            [
              EstadoTramite.E2_REVISION_TECNICA,
              EstadoTramite.E21_VERIFICACION_TECNICO,
              EstadoTramite.E22_ELABORACION_RESOLUCION,
              EstadoTramite.E22_ENMIENDA_TECNICO,
            ].includes(t.estado),
        ).length;
      case RolUsuario.NOTIFICADORA:
        return all.filter((t) =>
          [
            EstadoTramite.E22_NOTIFICACION_USUARIO,
            EstadoTramite.E22_VERIFICACION_CONFORMIDAD,
            EstadoTramite.E22_PAGO_PROTOCOLIZACION,
          ].includes(t.estado),
        ).length;
      default:
        return 0;
    }
  }

  async crear(
    actor: AuthUser,
    dto: {
      tipoTramiteId: number;
      rubroNombreId?: number | null;
      denominacionEntidad: string;
      sigla?: string;
      municipio?: string;
      provincia?: string;
      esCambioNombre?: boolean;
    },
  ) {
    const tipo = await this.tipoRepo.findOne({ where: { id: dto.tipoTramiteId } });
    if (!tipo) throw new NotFoundException('Tipo de trámite no encontrado');
    if (!dto.denominacionEntidad?.trim()) {
      throw new BadRequestException('Debe ingresar la denominación de la entidad.');
    }

    const pasaPorEtapa1 = tipo.requiereAprobacionNombre || Boolean(dto.esCambioNombre);
    const year = new Date().getFullYear();
    const count = await this.tramiteRepo.count();
    const codigoTramite = `PJ-${year}-${String(count + 1).padStart(5, '0')}`;
    const fechaInicio = new Date();
    const fechaLimite30Dias = new Date(fechaInicio);
    fechaLimite30Dias.setDate(fechaLimite30Dias.getDate() + 30);

    const tramite = this.tramiteRepo.create({
      codigoTramite,
      denominacionEntidad: dto.denominacionEntidad.trim(),
      sigla: dto.sigla?.trim() || null,
      municipio: dto.municipio?.trim() || 'La Paz',
      provincia: dto.provincia?.trim() || 'Murillo',
      esCambioNombre: Boolean(dto.esCambioNombre),
      tipoTramiteId: tipo.id,
      rubroNombreId: pasaPorEtapa1 ? (dto.rubroNombreId ?? null) : null,
      solicitanteId: actor.id,
      estado: pasaPorEtapa1 ? EstadoTramite.E1_BORRADOR : EstadoTramite.E2_CARGA_CARPETA,
      etapaActual: pasaPorEtapa1 ? '1' : '2',
      fechaInicio,
      fechaLimite30Dias,
    });

    const saved = await this.tramiteRepo.save(tramite);
    await this.historialService.registrar(
      saved.id,
      pasaPorEtapa1 ? '1' : '2',
      'TRAMITE_CREADO',
      pasaPorEtapa1
        ? `Trámite iniciado en Etapa 1 (Aprobación de Nombre) para "${saved.denominacionEntidad}". Plazo máximo: 30 días calendario (Art. 27 LD 133).`
        : `Trámite iniciado directamente en Etapa 2 (${tipo.nombre}) sin requerir aprobación de nombre.`,
      actor.id,
      actor.rol,
    );

    return this.findById(saved.id);
  }

  // ─── ETAPA 1: RECEPCIÓN Y APROBACIÓN DE NOMBRE ─────────────────────────────

  async e1EnviarSecretaria(id: string, actor: AuthUser) {
    const t = await this.requireEstado(id, [EstadoTramite.E1_BORRADOR]);
    if (t.solicitanteId !== actor.id) throw new ForbiddenException('Solo el solicitante puede enviar el trámite.');
    await this.tramiteRepo.update(id, { estado: EstadoTramite.E1_RECEPCION_SECRETARIA });
    await this.historialService.registrar(
      id,
      '1',
      'E1_ENVIADO_SECRETARIA',
      'Usuario entregó la documentación de solicitud de aprobación de nombre a Secretaría.',
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e1GenerarHojaRuta(id: string, actor: AuthUser) {
    const t = await this.requireEstado(id, [EstadoTramite.E1_RECEPCION_SECRETARIA]);
    const count = await this.tramiteRepo.count();
    const hojaRutaInterna =
      t.hojaRutaInterna ?? `HR-PJ-${new Date().getFullYear()}-${String(count + 100).padStart(4, '0')}`;
    await this.tramiteRepo.update(id, {
      hojaRutaInterna,
      estado: EstadoTramite.E1_DERIVACION_JEFA,
    });
    await this.historialService.registrar(
      id,
      '1',
      'E1_HOJA_RUTA_GENERADA',
      `Secretaría recibió la documentación, generó la Hoja de Ruta Interna ${hojaRutaInterna} y remitió a Jefa de Unidad.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e1SellarDerivar(id: string, actor: AuthUser) {
    await this.requireEstado(id, [EstadoTramite.E1_DERIVACION_JEFA]);
    const encargado = await this.usuarioRepo.findOne({
      where: { rol: RolUsuario.ENCARGADO_APROBACION, activo: true },
    });
    await this.tramiteRepo.update(id, {
      estado: EstadoTramite.E1_REVISION_ENCARGADO,
      encargadoAprobacionId: encargado?.id ?? null,
    });
    await this.historialService.registrar(
      id,
      '1',
      'E1_SELLADO_DERIVADO',
      'Jefa de Unidad selló y derivó el trámite al Encargado de Aprobación de Nombre.',
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e1DictamenEncargado(
    id: string,
    actor: AuthUser,
    body: { decision: 'RESERVAR' | 'OBSERVAR'; observacion?: string },
  ) {
    await this.requireEstado(id, [EstadoTramite.E1_REVISION_ENCARGADO]);

    if (body.decision === 'OBSERVAR') {
      const obs = body.observacion?.trim() || 'Se formularon observaciones en la denominación o respaldo legal.';
      await this.tramiteRepo.update(id, {
        estado: EstadoTramite.E1_OBSERVADO_NOMBRE,
        observacionGeneral: obs,
        encargadoAprobacionId: actor.id,
      });
      await this.historialService.registrar(
        id,
        '1',
        'E1_NOMBRE_OBSERVADO',
        `Encargado de Aprobación observó el trámite de nombre: ${obs}`,
        actor.id,
        actor.rol,
      );
      return this.findById(id);
    }

    const year = new Date().getFullYear();
    const codigoHojaReserva = `RES-NOM-${year}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    await this.tramiteRepo.update(id, {
      estado: EstadoTramite.E1_PAGO_CAJA_75,
      codigoHojaReserva,
      observacionGeneral: null,
      encargadoAprobacionId: actor.id,
    });
    await this.historialService.registrar(
      id,
      '1',
      'E1_HOJA_RESERVA_EMITIDA',
      `Conforme. Encargado de Aprobación emitió Hoja de Reserva ${codigoHojaReserva}. Corresponde pago de 75 Bs en Caja.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e1SubsanarNombre(id: string, actor: AuthUser, body: { denominacionEntidad?: string; nota?: string }) {
    const t = await this.requireEstado(id, [EstadoTramite.E1_OBSERVADO_NOMBRE]);
    if (t.solicitanteId !== actor.id) throw new ForbiddenException();

    await this.tramiteRepo.update(id, {
      ...(body.denominacionEntidad?.trim() ? { denominacionEntidad: body.denominacionEntidad.trim() } : {}),
      estado: EstadoTramite.E1_REVISION_ENCARGADO,
    });
    await this.historialService.registrar(
      id,
      '1',
      'E1_NOMBRE_SUBSANADO',
      `Usuario subsanó observaciones de Etapa 1${body.nota ? `: ${body.nota}` : '.'}`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e1RegistrarPago75(id: string, actor: AuthUser, body: { numeroBoleta: string }) {
    const t = await this.requireEstado(id, [EstadoTramite.E1_PAGO_CAJA_75]);
    if (t.solicitanteId !== actor.id) throw new ForbiddenException();
    if (!body.numeroBoleta?.trim()) throw new BadRequestException('Ingrese el número de boleta de Caja.');

    await this.pagoRepo.save(
      this.pagoRepo.create({
        tramiteId: id,
        tipoPago: TipoPago.APROBACION_NOMBRE_75,
        montoBs: 75,
        numeroBoleta: body.numeroBoleta.trim(),
        fechaPago: new Date(),
        verificado: false,
      }),
    );
    await this.tramiteRepo.update(id, { estado: EstadoTramite.E1_VERIFICACION_PAGO_75 });
    await this.historialService.registrar(
      id,
      '1',
      'E1_PAGO_75_REGISTRADO',
      `Usuario pagó 75 Bs en Caja (Boleta N° ${body.numeroBoleta.trim()}) y entregó comprobante al Encargado de Aprobación.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e1EmitirCertificadoNombre(id: string, actor: AuthUser) {
    await this.requireEstado(id, [EstadoTramite.E1_VERIFICACION_PAGO_75]);
    const pago = await this.pagoRepo.findOne({
      where: { tramiteId: id, tipoPago: TipoPago.APROBACION_NOMBRE_75 },
      order: { createdAt: 'DESC' },
    });
    if (pago) {
      await this.pagoRepo.update(pago.id, { verificado: true, verificadoPorId: actor.id });
    }
    const year = new Date().getFullYear();
    const codigoCertificadoNombre = `CERT-NOM-${year}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    await this.tramiteRepo.update(id, {
      codigoCertificadoNombre,
      fechaAprobacionNombre: new Date(),
      estado: EstadoTramite.E2_CARGA_CARPETA,
      etapaActual: '2',
      encargadoAprobacionId: actor.id,
    });
    await this.historialService.registrar(
      id,
      '1',
      'E1_CERTIFICADO_EMITIDO',
      `Encargado de Aprobación verificó el pago de 75 Bs y emitió el Certificado de Aprobación de Nombre ${codigoCertificadoNombre}. Etapa 1 concluida.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  // ─── ETAPA 2: PRESENTACIÓN, PRE-VALIDACIÓN, SORTEO Y REVISIÓN TÉCNICA ─────

  async e2RegistrarPago165(id: string, actor: AuthUser, body: { numeroBoleta?: string; esExento?: boolean }) {
    const t = await this.requireEstado(id, [EstadoTramite.E2_CARGA_CARPETA, EstadoTramite.E2_OBS_AUTOMATICAS]);
    if (t.solicitanteId !== actor.id) throw new ForbiddenException();

    const boleta = body.esExento
      ? `EXENTO-ART41-${new Date().getFullYear()}`
      : body.numeroBoleta?.trim();
    if (!boleta) throw new BadRequestException('Ingrese el número de boleta de Caja (165 Bs).');

    const existente = await this.pagoRepo.findOne({
      where: { tramiteId: id, tipoPago: TipoPago.OTORGACION_CARPETA_165 },
    });
    if (!existente) {
      await this.pagoRepo.save(
        this.pagoRepo.create({
          tramiteId: id,
          tipoPago: TipoPago.OTORGACION_CARPETA_165,
          montoBs: body.esExento ? 0 : 165,
          numeroBoleta: boleta,
          fechaPago: new Date(),
          verificado: true,
        }),
      );
      await this.historialService.registrar(
        id,
        '2',
        'E2_PAGO_165_REGISTRADO',
        body.esExento
          ? 'Trámite registrado como exento de arancel conforme al Art. 41 LD N° 133.'
          : `Usuario registró pago de 165 Bs en Caja (Boleta N° ${boleta}) para presentación de carpeta.`,
        actor.id,
        actor.rol,
      );
    }
    return this.findById(id);
  }

  async e2EnviarCarpeta(id: string, actor: AuthUser) {
    const t = await this.requireEstado(id, [EstadoTramite.E2_CARGA_CARPETA]);
    if (t.solicitanteId !== actor.id) throw new ForbiddenException();

    const pago165 = await this.pagoRepo.findOne({
      where: { tramiteId: id, tipoPago: TipoPago.OTORGACION_CARPETA_165 },
    });
    if (!pago165) {
      throw new BadRequestException('Debe registrar la boleta de pago de 165 Bs en Caja (o exención Art. 41) antes de enviar la carpeta.');
    }

    await this.tramiteRepo.update(id, {
      estado: EstadoTramite.E2_PREVALIDACION_AUTOMATICA,
      etapaActual: '2',
    });
    await this.historialService.registrar(
      id,
      '2',
      'E2_PREVALIDACION_INICIADA',
      'Carpeta enviada a pre-validación automática asistida (reglas LD 133 / LD 166).',
      actor.id,
      actor.rol,
    );

    setTimeout(() => {
      void this.ejecutarPrevalidacionSimulada(id, actor);
    }, 2000);

    return this.findById(id);
  }

  private async ejecutarPrevalidacionSimulada(id: string, actor: AuthUser) {
    const t = await this.tramiteRepo.findOne({
      where: { id },
      relations: { tipoTramite: { requisitos: true }, documentos: { requisito: true } },
    });
    if (!t || t.estado !== EstadoTramite.E2_PREVALIDACION_AUTOMATICA) return;

    const docsE2 = (t.documentos ?? []).filter((d) => d.etapa === EtapaRequisito.ETAPA_2);
    const reqsObligatorios = (t.tipoTramite?.requisitos ?? []).filter(
      (r) => r.etapa === EtapaRequisito.ETAPA_2 && r.esObligatorio,
    );

    let obsCount = 0;

    // 1. Verificar completitud básica
    const reqIdsConDoc = new Set(docsE2.map((d) => d.requisitoId).filter(Boolean));
    for (const req of reqsObligatorios) {
      if (!reqIdsConDoc.has(req.id)) {
        obsCount++;
        await this.obsRepo.save(
          this.obsRepo.create({
            tramiteId: id,
            requisitoId: req.id,
            origen: 'SISTEMA',
            familia: 'COMPLETITUD',
            descripcion: `No se cargó archivo digital para el requisito obligatorio: "${req.nombre}".`,
            baseLegal: req.baseLegal,
            resuelta: false,
          }),
        );
      }
    }

    // 2. Revisar cada archivo cargado con reglas simuladas
    for (const doc of docsE2) {
      const lowerName = doc.nombreArchivoOriginal.toLowerCase();
      if (lowerName.includes('vencid') || lowerName.includes('expirad')) {
        obsCount++;
        await this.docRepo.update(doc.id, {
          estado: EstadoDocumento.OBSERVADO,
          observacionRevisor: 'Alerta automática: el documento presenta indicio de vigencia vencida.',
        });
        await this.obsRepo.save(
          this.obsRepo.create({
            tramiteId: id,
            documentoId: doc.id,
            requisitoId: doc.requisitoId,
            origen: 'SISTEMA',
            familia: 'VIGENCIA',
            descripcion: `Posible documento vencido detectado en "${doc.nombreArchivoOriginal}".`,
            baseLegal: doc.requisito?.baseLegal ?? 'LD 133 / LD 166',
            resuelta: false,
          }),
        );
      } else if (lowerName.includes('borrador') || lowerName.includes('incompleto') || lowerName.includes('error')) {
        obsCount++;
        await this.docRepo.update(doc.id, {
          estado: EstadoDocumento.OBSERVADO,
          observacionRevisor: 'Alerta automática: se detectaron campos incompletos o incongruencias preliminares.',
        });
        await this.obsRepo.save(
          this.obsRepo.create({
            tramiteId: id,
            documentoId: doc.id,
            requisitoId: doc.requisitoId,
            origen: 'SISTEMA',
            familia: doc.requisito?.checklistItems?.length ? 'ESTATUTO_ART19' : 'IDENTIDAD',
            descripcion: `Revisión preliminar sugiere verificar contenido en "${doc.nombreArchivoOriginal}".`,
            baseLegal: doc.requisito?.baseLegal ?? 'Art. 19 LD 133 / LD 166',
            resuelta: false,
          }),
        );
      } else {
        await this.docRepo.update(doc.id, { estado: EstadoDocumento.PREVALIDO });
      }
    }

    if (obsCount > 0) {
      await this.tramiteRepo.update(id, { estado: EstadoTramite.E2_OBS_AUTOMATICAS });
      await this.historialService.registrar(
        id,
        '2',
        'E2_PREVALIDACION_CON_OBS',
        `Pre-validación automática detectó ${obsCount} observación(es) preventiva(s). El usuario puede corregir o justificar antes del sorteo.`,
        actor.id,
        'SISTEMA',
      );
    } else {
      await this.tramiteRepo.update(id, { estado: EstadoTramite.E2_SORTEO_JEFA });
      await this.historialService.registrar(
        id,
        '2',
        'E2_PREVALIDACION_OK',
        'Pre-validación automática superada sin alertas críticas. Carpeta remitida a Jefa de Unidad para sorteo entre técnicos.',
        actor.id,
        'SISTEMA',
      );
    }
  }

  async e2JustificarDoc(id: string, docId: string, actor: AuthUser, justificacion: string) {
    const t = await this.requireEstado(id, [EstadoTramite.E2_OBS_AUTOMATICAS]);
    if (t.solicitanteId !== actor.id) throw new ForbiddenException();
    if (!justificacion?.trim()) throw new BadRequestException('Ingrese una justificación.');

    const doc = await this.docRepo.findOne({ where: { id: docId, tramiteId: id } });
    if (!doc) throw new NotFoundException('Documento no encontrado');

    await this.docRepo.update(docId, {
      estado: EstadoDocumento.JUSTIFICADO,
      justificacionSolicitante: justificacion.trim(),
    });
    await this.obsRepo.update(
      { tramiteId: id, documentoId: docId, resuelta: false },
      { justificacionSolicitante: justificacion.trim() },
    );
    await this.historialService.registrar(
      id,
      '2',
      'E2_DOC_JUSTIFICADO',
      `Usuario justificó alerta preventiva en "${doc.tituloDocumento}": ${justificacion.trim()}`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e2ConfirmarPrevalidacion(id: string, actor: AuthUser) {
    const t = await this.requireEstado(id, [EstadoTramite.E2_OBS_AUTOMATICAS]);
    if (t.solicitanteId !== actor.id) throw new ForbiddenException();

    await this.tramiteRepo.update(id, { estado: EstadoTramite.E2_SORTEO_JEFA });
    await this.historialService.registrar(
      id,
      '2',
      'E2_ENVIADO_SORTEO',
      'Usuario atendió/justificó las alertas de pre-validación. Carpeta remitida a Jefa de Unidad para sorteo.',
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e2SortearTecnico(id: string, actor: AuthUser, tecnicoId?: string) {
    await this.requireEstado(id, [EstadoTramite.E2_SORTEO_JEFA]);

    const tecnicos = await this.usuarioRepo.find({
      where: { rol: RolUsuario.TECNICO, activo: true },
      order: { nombre: 'ASC' },
    });
    if (tecnicos.length === 0) throw new BadRequestException('No hay técnicos registrados.');

    let elegido: Usuario;
    if (tecnicoId) {
      const found = tecnicos.find((u) => u.id === tecnicoId);
      if (!found) throw new NotFoundException('Técnico seleccionado no encontrado.');
      elegido = found;
    } else {
      // Sorteo balanceado: prioriza menor carga activa con desempate aleatorio
      const conCarga = await Promise.all(
        tecnicos.map(async (u) => ({
          u,
          carga: await this.tramiteRepo.count({
            where: {
              tecnicoId: u.id,
              estado: In([
                EstadoTramite.E2_REVISION_TECNICA,
                EstadoTramite.E21_VERIFICACION_TECNICO,
                EstadoTramite.E22_ELABORACION_RESOLUCION,
              ]),
            },
          }),
        })),
      );
      const minCarga = Math.min(...conCarga.map((x) => x.carga));
      const candidatos = conCarga.filter((x) => x.carga === minCarga).map((x) => x.u);
      elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
    }

    await this.tramiteRepo.update(id, {
      tecnicoId: elegido.id,
      fechaSorteo: new Date(),
      estado: EstadoTramite.E2_REVISION_TECNICA,
      etapaActual: '2',
    });
    await this.historialService.registrar(
      id,
      '2',
      'E2_SORTEO_REALIZADO',
      `Jefa de Unidad sorteó la carpeta y la asignó al técnico ${elegido.nombre} ${elegido.apellido}.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e2DictamenTecnico(id: string, actor: AuthUser, observacionGeneral?: string) {
    const t = await this.requireEstado(id, [EstadoTramite.E2_REVISION_TECNICA]);
    const docsE2 = await this.docRepo.find({
      where: { tramiteId: id, etapa: EtapaRequisito.ETAPA_2 },
    });

    const sinRevisar = docsE2.filter(
      (d) => d.estado !== EstadoDocumento.VALIDO && d.estado !== EstadoDocumento.OBSERVADO,
    );
    if (sinRevisar.length > 0) {
      throw new BadRequestException(
        `Aún quedan ${sinRevisar.length} documento(s) sin dictamen manual del técnico.`,
      );
    }

    const observados = docsE2.filter((d) => d.estado === EstadoDocumento.OBSERVADO);
    if (observados.length > 0) {
      await this.tramiteRepo.update(id, {
        estado: EstadoTramite.E21_NOTA_SUBSANACION,
        etapaActual: '2.1',
        observacionGeneral:
          observacionGeneral?.trim() ||
          `Se emitió Ficha de Observación con ${observados.length} requisito(s) observado(s) conforme a LD 133 y LD 166.`,
      });
      await this.historialService.registrar(
        id,
        '2.1',
        'E2_FICHA_OBSERVACION_EMITIDA',
        `Técnico emitió Ficha de Observación (${observados.length} documento(s) observado(s)). El trámite pasa a Etapa 2.1 (Subsanación).`,
        actor.id,
        actor.rol,
      );
    } else {
      await this.tramiteRepo.update(id, {
        estado: EstadoTramite.E22_ELABORACION_RESOLUCION,
        etapaActual: '2.2',
        observacionGeneral: null,
      });
      await this.historialService.registrar(
        id,
        '2.2',
        'E2_REVISION_CONFORME',
        'Revisión técnica conforme (sin observaciones). El trámite pasa directamente a Etapa 2.2 para elaboración de Informe Técnico, Certificado y Resolución.',
        actor.id,
        actor.rol,
      );
    }
    return this.findById(id);
  }

  // ─── ETAPA 2.1: SUBSANACIÓN DE OBSERVACIONES (20 Bs) ──────────────────────

  async e21PresentarSubsanacion(id: string, actor: AuthUser, notaSubsanacion: string) {
    const t = await this.requireEstado(id, [EstadoTramite.E21_NOTA_SUBSANACION]);
    if (t.solicitanteId !== actor.id) throw new ForbiddenException();
    if (!notaSubsanacion?.trim()) {
      throw new BadRequestException('Debe redactar la nota de subsanación.');
    }

    await this.tramiteRepo.update(id, {
      notaSubsanacion: notaSubsanacion.trim(),
      estado: EstadoTramite.E21_VERIFICACION_TECNICO,
      etapaActual: '2.1',
    });
    await this.historialService.registrar(
      id,
      '2.1',
      'E21_NOTA_PRESENTADA',
      `Usuario elaboró y presentó la Nota de Subsanación: "${notaSubsanacion.trim().slice(0, 140)}".`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e21VerificarSubsanacion(
    id: string,
    actor: AuthUser,
    body: { conforme: boolean; observacion?: string },
  ) {
    await this.requireEstado(id, [EstadoTramite.E21_VERIFICACION_TECNICO]);
    if (!body.conforme) {
      const obs = body.observacion?.trim() || 'La nota o respaldo de subsanación requiere ajustes.';
      await this.tramiteRepo.update(id, {
        estado: EstadoTramite.E21_NOTA_SUBSANACION,
        observacionGeneral: obs,
      });
      await this.historialService.registrar(
        id,
        '2.1',
        'E21_SUBSANACION_RECHAZADA',
        `Técnico devolvió la subsanación para ajuste: ${obs}`,
        actor.id,
        actor.rol,
      );
      return this.findById(id);
    }

    await this.obsRepo.update({ tramiteId: id, resuelta: false }, { resuelta: true });
    await this.tramiteRepo.update(id, {
      estado: EstadoTramite.E21_PAGO_CAJA_20,
      observacionGeneral: null,
    });
    await this.historialService.registrar(
      id,
      '2.1',
      'E21_SUBSANACION_CONFORME',
      'Técnico verificó conforme la Nota de Subsanación y derivó a Caja para pago de 20 Bs.',
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e21RegistrarPago20(id: string, actor: AuthUser, body: { numeroBoleta: string }) {
    const t = await this.requireEstado(id, [EstadoTramite.E21_PAGO_CAJA_20]);
    if (t.solicitanteId !== actor.id) throw new ForbiddenException();
    if (!body.numeroBoleta?.trim()) throw new BadRequestException('Ingrese el número de boleta de 20 Bs.');

    await this.pagoRepo.save(
      this.pagoRepo.create({
        tramiteId: id,
        tipoPago: TipoPago.SUBSANACION_20,
        montoBs: 20,
        numeroBoleta: body.numeroBoleta.trim(),
        fechaPago: new Date(),
        verificado: true,
      }),
    );
    await this.tramiteRepo.update(id, { estado: EstadoTramite.E21_RECEPCION_SECRETARIA });
    await this.historialService.registrar(
      id,
      '2.1',
      'E21_PAGO_20_REGISTRADO',
      `Usuario pagó 20 Bs por subsanación en Caja (Boleta N° ${body.numeroBoleta.trim()}). Documentación remitida a Secretaría.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e21DevolverTecnico(id: string, actor: AuthUser) {
    await this.requireEstado(id, [EstadoTramite.E21_RECEPCION_SECRETARIA]);
    await this.tramiteRepo.update(id, {
      estado: EstadoTramite.E22_ELABORACION_RESOLUCION,
      etapaActual: '2.2',
    });
    await this.historialService.registrar(
      id,
      '2.1',
      'E21_EXPEDIENTE_DEVUELTO_TECNICO',
      'Secretaría recibió toda la documentación subsanada y devolvió el expediente al Técnico. Continúa en Etapa 2.2.',
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  // ─── ETAPA 2.2: RESOLUCIÓN, FIRMA, NOTIFICACIÓN Y PROTOCOLIZACIÓN ─────────

  async e22EmitirProyectoResolucion(
    id: string,
    actor: AuthUser,
    body: {
      informeTecnicoNumero?: string;
      informeTecnicoResumen: string;
      certificadoNumero?: string;
      resolucionTexto: string;
    },
  ) {
    await this.requireEstado(id, [EstadoTramite.E22_ELABORACION_RESOLUCION]);
    const year = new Date().getFullYear();
    const rand = String(Math.floor(100 + Math.random() * 900));
    const infNum = body.informeTecnicoNumero?.trim() || `INF-TEC-PJ-${rand}/${year}`;
    const certNum = body.certificadoNumero?.trim() || `CERT-PJ-${rand}/${year}`;

    await this.tramiteRepo.update(id, {
      informeTecnicoNumero: infNum,
      informeTecnicoResumen: body.informeTecnicoResumen?.trim() || 'Cumple requisitos de Leyes Departamentales N° 133 y N° 166.',
      certificadoNumero: certNum,
      resolucionTexto: body.resolucionTexto?.trim() || 'Proyecto de Resolución Administrativa Departamental.',
      estado: EstadoTramite.E22_GESTION_FIRMA_SECRETARIA,
      etapaActual: '2.2',
    });
    await this.historialService.registrar(
      id,
      '2.2',
      'E22_PROYECTO_EMITIDO',
      `Técnico elaboró Informe Técnico (${infNum}), Certificado (${certNum}) y Proyecto de Resolución. Enviado a Secretaría.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e22EnviarNotariaFirma(id: string, actor: AuthUser) {
    await this.requireEstado(id, [EstadoTramite.E22_GESTION_FIRMA_SECRETARIA]);
    await this.tramiteRepo.update(id, { estado: EstadoTramite.E22_FIRMA_GOBERNADOR });
    await this.historialService.registrar(
      id,
      '2.2',
      'E22_ENVIADO_FIRMA',
      'Secretaría remitió el expediente a Notaría de la Gobernación para obtención de firma del Gobernador.',
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e22RegistrarFirmaGobernador(id: string, actor: AuthUser, body: { numeroResolucion?: string }) {
    await this.requireEstado(id, [EstadoTramite.E22_FIRMA_GOBERNADOR]);
    const year = new Date().getFullYear();
    const numRes = body.numeroResolucion?.trim() || `RAD-PJ-${String(Math.floor(100 + Math.random() * 900))}/${year}`;
    const notificadora = await this.usuarioRepo.findOne({
      where: { rol: RolUsuario.NOTIFICADORA, activo: true },
    });

    await this.tramiteRepo.update(id, {
      numeroResolucion: numRes,
      fechaResolucion: new Date(),
      notificadoraId: notificadora?.id ?? null,
      estado: EstadoTramite.E22_NOTIFICACION_USUARIO,
    });
    await this.historialService.registrar(
      id,
      '2.2',
      'E22_RESOLUCION_FIRMADA',
      `Notaría de la Gobernación obtuvo la firma del Gobernador (${numRes}). Secretaría recibió el expediente firmado y remitió a Notificadora.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e22NotificarUsuario(id: string, actor: AuthUser) {
    await this.requireEstado(id, [EstadoTramite.E22_NOTIFICACION_USUARIO]);
    await this.tramiteRepo.update(id, {
      estado: EstadoTramite.E22_VERIFICACION_CONFORMIDAD,
      notificadoraId: actor.id,
      conformeUsuario: null,
    });
    await this.historialService.registrar(
      id,
      '2.2',
      'E22_NOTIFICADO',
      'Notificadora entregó la Resolución firmada a los usuarios para verificación de conformidad.',
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e22RespuestaConformidad(
    id: string,
    actor: AuthUser,
    body: { conforme: boolean; motivoEnmienda?: string },
  ) {
    await this.requireEstado(id, [EstadoTramite.E22_VERIFICACION_CONFORMIDAD]);
    if (!body.conforme) {
      const motivo = body.motivoEnmienda?.trim() || 'Error tipográfico o dato a enmendar en la resolución.';
      await this.tramiteRepo.update(id, {
        conformeUsuario: false,
        motivoEnmienda: motivo,
        estado: EstadoTramite.E22_ENMIENDA_TECNICO,
      });
      await this.historialService.registrar(
        id,
        '2.2',
        'E22_NO_CONFORME_ENMIENDA',
        `Usuario no conforme con la resolución. Se solicita enmienda al Técnico: ${motivo}`,
        actor.id,
        actor.rol,
      );
      return this.findById(id);
    }

    await this.tramiteRepo.update(id, {
      conformeUsuario: true,
      motivoEnmienda: null,
      estado: EstadoTramite.E22_PAGO_PROTOCOLIZACION,
    });
    await this.historialService.registrar(
      id,
      '2.2',
      'E22_USUARIO_CONFORME',
      'Usuario manifestó su conformidad con la resolución. Corresponde pago de arancel de protocolización en Caja.',
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e22CompletarEnmienda(id: string, actor: AuthUser, body: { resolucionTexto?: string; detalleEnmienda: string }) {
    await this.requireEstado(id, [EstadoTramite.E22_ENMIENDA_TECNICO]);
    await this.tramiteRepo.update(id, {
      ...(body.resolucionTexto?.trim() ? { resolucionTexto: body.resolucionTexto.trim() } : {}),
      motivoEnmienda: null,
      estado: EstadoTramite.E22_NOTIFICACION_USUARIO,
    });
    await this.historialService.registrar(
      id,
      '2.2',
      'E22_ENMIENDA_COMPLETADA',
      `Técnico completó la enmienda con el usuario (${body.detalleEnmienda.trim() || 'ajuste realizado'}) y remitió nuevamente a Notificadora.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  async e22RegistrarProtocolizacion(
    id: string,
    actor: AuthUser,
    body: { numeroBoleta: string; montoBs?: number },
  ) {
    await this.requireEstado(id, [EstadoTramite.E22_PAGO_PROTOCOLIZACION]);
    if (!body.numeroBoleta?.trim()) {
      throw new BadRequestException('Debe registrar el número de boleta de protocolización.');
    }

    await this.pagoRepo.save(
      this.pagoRepo.create({
        tramiteId: id,
        tipoPago: TipoPago.PROTOCOLIZACION,
        montoBs: Number(body.montoBs) > 0 ? Number(body.montoBs) : 120,
        numeroBoleta: body.numeroBoleta.trim(),
        fechaPago: new Date(),
        verificado: true,
        verificadoPorId: actor.id,
      }),
    );
    await this.tramiteRepo.update(id, {
      fechaProtocolizacion: new Date(),
      estado: EstadoTramite.E22_PROTOCOLIZADO,
      etapaActual: '2.2',
    });
    await this.historialService.registrar(
      id,
      '2.2',
      'E22_PROTOCOLIZADO_FINAL',
      `Pago de protocolización registrado (Boleta N° ${body.numeroBoleta.trim()}). Notaría de Gobierno completó la protocolización. Trámite concluido.`,
      actor.id,
      actor.rol,
    );
    return this.findById(id);
  }

  private async requireEstado(id: string, permitidos: EstadoTramite[]): Promise<Tramite> {
    const t = await this.tramiteRepo.findOne({ where: { id } });
    if (!t) throw new NotFoundException('Trámite no encontrado');
    if (!permitidos.includes(t.estado)) {
      throw new BadRequestException(
        `Acción no permitida en el estado actual (${t.estado}). Se esperaba: ${permitidos.join(', ')}.`,
      );
    }
    return t;
  }

  private sanitizeUsers(t: Tramite) {
    const strip = (u?: Usuario | null) => {
      if (!u) return null;
      const { passwordHash: _ignored, ...rest } = u;
      return rest;
    };
    return {
      ...t,
      solicitante: strip(t.solicitante),
      encargadoAprobacion: strip(t.encargadoAprobacion),
      tecnico: strip(t.tecnico),
      notificadora: strip(t.notificadora),
    };
  }
}
