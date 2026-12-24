import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Usuario } from '../../usuarios/entities/usuario.entity.js';
import { RubroNombre } from '../../catalogo/entities/rubro-nombre.entity.js';
import { TipoTramite } from '../../catalogo/entities/tipo-tramite.entity.js';
import { Requisito } from '../../catalogo/entities/requisito.entity.js';
import { Tramite } from '../../tramites/entities/tramite.entity.js';
import { DocumentoTramite } from '../../documentos/entities/documento-tramite.entity.js';
import { ObservacionTramite } from '../../observaciones/entities/observacion-tramite.entity.js';
import { PagoCaja } from '../../pagos/entities/pago-caja.entity.js';
import { EventoTramite } from '../../historial/entities/evento-tramite.entity.js';
import { RolUsuario } from '../../common/enums/rol-usuario.enum.js';
import { EstadoTramite } from '../../common/enums/estado-tramite.enum.js';
import { EstadoDocumento } from '../../common/enums/estado-documento.enum.js';
import { TipoPago } from '../../common/enums/tipo-pago.enum.js';
import { EtapaRequisito } from '../../common/enums/etapa-requisito.enum.js';
import { RUBROS_NOMBRE_SEED, TIPOS_TRAMITE_SEED } from './catalogo-data.js';
import { generarPdfDemo } from './pdf-generator.js';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Usuario) private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(RubroNombre) private readonly rubroRepo: Repository<RubroNombre>,
    @InjectRepository(TipoTramite) private readonly tipoRepo: Repository<TipoTramite>,
    @InjectRepository(Requisito) private readonly reqRepo: Repository<Requisito>,
    @InjectRepository(Tramite) private readonly tramiteRepo: Repository<Tramite>,
    @InjectRepository(DocumentoTramite) private readonly docRepo: Repository<DocumentoTramite>,
    @InjectRepository(ObservacionTramite) private readonly obsRepo: Repository<ObservacionTramite>,
    @InjectRepository(PagoCaja) private readonly pagoRepo: Repository<PagoCaja>,
    @InjectRepository(EventoTramite) private readonly eventoRepo: Repository<EventoTramite>,
  ) {}

  async seed() {
    this.logger.log('Verificando datos semilla de Personerías Jurídicas...');
    const usuarios = await this.seedUsuarios();
    const rubros = await this.seedRubros();
    const tipos = await this.seedTiposYRequisitos();
    await this.seedTramitesDemo(usuarios, rubros, tipos);
    this.logger.log('Seed de Personerías Jurídicas completado.');
  }

  private async seedUsuarios(): Promise<Record<string, Usuario>> {
    const passwordHash = await bcrypt.hash('Demo1234!', 10);
    const definitions = [
      { key: 'usuario1', nombre: 'Juan Carlos', apellido: 'Mamani Quispe', email: 'solicitante1@demo.bo', ci: '6784512 LP', celular: '71234567', rol: RolUsuario.USUARIO },
      { key: 'usuario2', nombre: 'María Elena', apellido: 'Condori Apaza', email: 'solicitante2@demo.bo', ci: '4829103 LP', celular: '72345678', rol: RolUsuario.USUARIO },
      { key: 'secretaria', nombre: 'Lucía', apellido: 'Paredes Flores', email: 'secretaria@gadlp.gob.bo', ci: '5190234 LP', celular: '73110011', rol: RolUsuario.SECRETARIA },
      { key: 'jefa', nombre: 'Dra. Patricia', apellido: 'Choque Miranda', email: 'jefa.unidad@gadlp.gob.bo', ci: '3912874 LP', celular: '73220022', rol: RolUsuario.JEFA_UNIDAD },
      { key: 'encargado', nombre: 'Lic. Roberto', apellido: 'Ticona Callisaya', email: 'aprobacion.nombre@gadlp.gob.bo', ci: '4456120 LP', celular: '73330033', rol: RolUsuario.ENCARGADO_APROBACION },
      { key: 'tecnico1', nombre: 'Dr. Marcelo', apellido: 'Vargas Torrez', email: 'tecnico1@gadlp.gob.bo', ci: '4901122 LP', celular: '73440044', rol: RolUsuario.TECNICO },
      { key: 'tecnico2', nombre: 'Dra. Daniela', apellido: 'Quispe Huanca', email: 'tecnico2@gadlp.gob.bo', ci: '5288311 LP', celular: '73550055', rol: RolUsuario.TECNICO },
      { key: 'notificadora', nombre: 'Sonia', apellido: 'Mendoza Cruz', email: 'notificadora@gadlp.gob.bo', ci: '4721908 LP', celular: '73660066', rol: RolUsuario.NOTIFICADORA },
    ];

    const map: Record<string, Usuario> = {};
    for (const def of definitions) {
      let existing = await this.usuarioRepo.findOne({ where: { email: def.email } });
      if (!existing) {
        existing = await this.usuarioRepo.save(
          this.usuarioRepo.create({
            nombre: def.nombre,
            apellido: def.apellido,
            email: def.email,
            passwordHash,
            ci: def.ci,
            celular: def.celular,
            rol: def.rol,
            activo: true,
          }),
        );
      }
      map[def.key] = existing;
    }
    return map;
  }

  private async seedRubros(): Promise<Record<string, RubroNombre>> {
    const map: Record<string, RubroNombre> = {};
    for (const r of RUBROS_NOMBRE_SEED) {
      let existing = await this.rubroRepo.findOne({ where: { codigo: r.codigo } });
      if (!existing) {
        existing = await this.rubroRepo.save(this.rubroRepo.create(r));
      }
      map[r.codigo] = existing;
    }
    return map;
  }

  private async seedTiposYRequisitos(): Promise<Record<string, TipoTramite>> {
    const map: Record<string, TipoTramite> = {};
    for (const tData of TIPOS_TRAMITE_SEED) {
      let tipo = await this.tipoRepo.findOne({ where: { codigo: tData.codigo } });
      if (!tipo) {
        tipo = await this.tipoRepo.save(
          this.tipoRepo.create({
            codigo: tData.codigo,
            nombre: tData.nombre,
            descripcion: tData.descripcion,
            categoria: tData.categoria,
            ambito: tData.ambito,
            baseLegal: tData.baseLegal,
            requiereAprobacionNombre: tData.requiereAprobacionNombre,
            esExentoArancel: tData.esExentoArancel,
            orden: tData.orden,
          }),
        );
      }
      const reqCount = await this.reqRepo.count({ where: { tipoTramiteId: tipo.id } });
      if (reqCount === 0) {
        for (const r of tData.requisitos) {
          await this.reqRepo.save(
            this.reqRepo.create({
              tipoTramiteId: tipo.id,
              etapa: r.etapa,
              orden: r.orden,
              nombre: r.nombre,
              descripcion: r.descripcion,
              baseLegal: r.baseLegal,
              esObligatorio: r.esObligatorio,
              formatosPermitidos: r.formatosPermitidos,
              maxTamanioMb: r.maxTamanioMb,
              checklistItems: r.checklistItems ?? null,
            }),
          );
        }
      }
      map[tData.codigo] = await this.tipoRepo.findOneOrFail({
        where: { id: tipo.id },
        relations: { requisitos: true },
      });
      map[tData.codigo].requisitos.sort((a, b) => a.orden - b.orden);
    }
    return map;
  }

  private async seedTramitesDemo(
    u: Record<string, Usuario>,
    rubros: Record<string, RubroNombre>,
    tipos: Record<string, TipoTramite>,
  ) {
    const count = await this.tramiteRepo.count();
    if (count > 0) return;

    const now = new Date();
    const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000);
    const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000);

    // ─── 1. PJ-2026-00001: LISTO PARA REVISIÓN HORIZONTAL 1 POR 1 (Técnico 1) ──
    const tipoAsoc = tipos['OTORG-ASOC-EFC'];
    const t1 = await this.tramiteRepo.save(
      this.tramiteRepo.create({
        codigoTramite: 'PJ-2026-00001',
        hojaRutaInterna: 'HR-PJ-2026-0101',
        codigoHojaReserva: 'RES-NOM-2026-1042',
        codigoCertificadoNombre: 'CERT-NOM-2026-1042',
        denominacionEntidad: 'Asociación de Artesanos y Productores del Altiplano Paceño',
        sigla: 'AAPAP',
        municipio: 'El Alto',
        provincia: 'Murillo',
        tipoTramiteId: tipoAsoc.id,
        rubroNombreId: rubros['RUB-06'].id,
        solicitanteId: u.usuario1.id,
        encargadoAprobacionId: u.encargado.id,
        tecnicoId: u.tecnico1.id,
        estado: EstadoTramite.E2_REVISION_TECNICA,
        etapaActual: '2',
        fechaInicio: daysAgo(9),
        fechaLimite30Dias: daysFromNow(21),
        fechaAprobacionNombre: daysAgo(5),
        fechaSorteo: daysAgo(1),
      }),
    );
    await this.pagoRepo.save([
      this.pagoRepo.create({ tramiteId: t1.id, tipoPago: TipoPago.APROBACION_NOMBRE_75, montoBs: 75, numeroBoleta: 'BOL-CAJA-75-1001', fechaPago: daysAgo(6), verificado: true, verificadoPorId: u.encargado.id }),
      this.pagoRepo.create({ tramiteId: t1.id, tipoPago: TipoPago.OTORGACION_CARPETA_165, montoBs: 165, numeroBoleta: 'BOL-CAJA-165-2041', fechaPago: daysAgo(3), verificado: true }),
    ]);

    for (const req of tipoAsoc.requisitos) {
      const esEstatuto = req.orden === 6;
      const pdf = await generarPdfDemo(`pj1_req_${req.orden}.pdf`, {
        titulo: `REQUISITO ${req.orden}: ${req.nombre}`,
        subtitulo: 'Carpeta de Otorgacion de Personalidad Juridica - Etapa 2',
        codigo: t1.codigoTramite,
        entidad: t1.denominacionEntidad,
        baseLegal: req.baseLegal,
        cuerpo: [
          `Respaldo documental correspondiente al requisito Nro. ${req.orden} exigido para la otorgacion de personalidad juridica de ${t1.denominacionEntidad} (${t1.sigla}).`,
          `Detalle normativo: ${req.descripcion}`,
          esEstatuto
            ? 'Contenido incluido en el proyecto de Estatuto Organico: constitucion, denominacion, domicilio en El Alto, duracion indefinida, principios Ley 045 y Ley 348, objetivos, admision/exclusion de asociados, estructura organica, patrimonio, fuente de recursos, disolucion (Art. 64 CC) y liquidacion (Art. 65 CC). Verificar firma de abogado en la ultima foja.'
            : 'Este documento digital forma parte del expediente oficial asignado para revision tecnica conforme a las Leyes Departamentales Nro. 133 y Nro. 166.',
          esEstatuto
            ? 'Nota de pre-validacion automatica: verificar que el inciso u) Firma del abogado y el Art. 64/65 del Codigo Civil esten expresamente consignados.'
            : 'Estado de legibilidad digital: OK. Resolucion apta para verificacion manual.',
        ],
      });
      const doc = await this.docRepo.save(
        this.docRepo.create({
          tramiteId: t1.id,
          requisitoId: req.id,
          etapa: EtapaRequisito.ETAPA_2,
          tituloDocumento: req.nombre,
          nombreArchivoOriginal: `0${req.orden}_${req.nombre.slice(0, 32).replace(/[^a-zA-Z0-9]/g, '_')}.pdf`,
          mimeType: 'application/pdf',
          rutaArchivo: pdf.ruta,
          tamanioBytes: pdf.bytes,
          estado: esEstatuto ? EstadoDocumento.PREVALIDO : EstadoDocumento.PREVALIDO,
          justificacionSolicitante: esEstatuto
            ? 'La firma del abogado patrocinante se incluyó en el anexo final del Estatuto escaneado.'
            : null,
        }),
      );
      if (esEstatuto) {
        await this.obsRepo.save(
          this.obsRepo.create({
            tramiteId: t1.id,
            documentoId: doc.id,
            requisitoId: req.id,
            origen: 'SISTEMA',
            familia: 'ESTATUTO_ART19',
            descripcion: 'Alerta preventiva de pre-validación: confirmar manualmente los incisos q), r) y u) del Art. 19 Par. I en el Estatuto Orgánico.',
            baseLegal: 'Art. 19 Par. I — LD N° 133',
            justificacionSolicitante: 'La firma del abogado patrocinante se incluyó en el anexo final del Estatuto escaneado.',
            resuelta: false,
          }),
        );
      }
    }
    await this.eventoRepo.save([
      this.eventoRepo.create({ tramiteId: t1.id, etapa: '1', tipoEvento: 'TRAMITE_CREADO', descripcion: 'Trámite iniciado en Etapa 1 (Aprobación de Nombre).', actorId: u.usuario1.id, actorRol: RolUsuario.USUARIO, createdAt: daysAgo(9) }),
      this.eventoRepo.create({ tramiteId: t1.id, etapa: '1', tipoEvento: 'E1_HOJA_RUTA_GENERADA', descripcion: 'Secretaría generó Hoja de Ruta Interna HR-PJ-2026-0101.', actorId: u.secretaria.id, actorRol: RolUsuario.SECRETARIA, createdAt: daysAgo(8) }),
      this.eventoRepo.create({ tramiteId: t1.id, etapa: '1', tipoEvento: 'E1_CERTIFICADO_EMITIDO', descripcion: 'Encargado verificó boleta de 75 Bs y emitió Certificado CERT-NOM-2026-1042.', actorId: u.encargado.id, actorRol: RolUsuario.ENCARGADO_APROBACION, createdAt: daysAgo(5) }),
      this.eventoRepo.create({ tramiteId: t1.id, etapa: '2', tipoEvento: 'E2_PREVALIDACION_OK', descripcion: 'Pre-validación automática completada con 1 alerta preventiva en Estatuto Orgánico.', actorId: null, actorRol: 'SISTEMA', createdAt: daysAgo(2) }),
      this.eventoRepo.create({ tramiteId: t1.id, etapa: '2', tipoEvento: 'E2_SORTEO_REALIZADO', descripcion: 'Jefa de Unidad sorteó la carpeta al técnico Dr. Marcelo Vargas Torrez.', actorId: u.jefa.id, actorRol: RolUsuario.JEFA_UNIDAD, createdAt: daysAgo(1) }),
    ]);

    // ─── 2. PJ-2026-00002: ETAPA 1 - REVISIÓN DEL ENCARGADO DE APROBACIÓN ────
    const tipoFund = tipos['OTORG-FUND'];
    const t2 = await this.tramiteRepo.save(
      this.tramiteRepo.create({
        codigoTramite: 'PJ-2026-00002',
        hojaRutaInterna: 'HR-PJ-2026-0102',
        denominacionEntidad: 'Fundación Educativa Semillas del Illimani',
        sigla: 'FESI',
        municipio: 'La Paz',
        provincia: 'Murillo',
        tipoTramiteId: tipoFund.id,
        rubroNombreId: rubros['RUB-11'].id,
        solicitanteId: u.usuario2.id,
        encargadoAprobacionId: u.encargado.id,
        estado: EstadoTramite.E1_REVISION_ENCARGADO,
        etapaActual: '1',
        fechaInicio: daysAgo(3),
        fechaLimite30Dias: daysFromNow(27),
      }),
    );
    const e1Pdf1 = await generarPdfDemo('pj2_e1_solicitud.pdf', {
      titulo: 'SOLICITUD DE APROBACION DE NOMBRE',
      subtitulo: 'Etapa 1 - Unidad Especial de Personerias Juridicas',
      codigo: t2.codigoTramite,
      entidad: t2.denominacionEntidad,
      baseLegal: 'Art. 10 inc. 11 - LD Nro. 133',
      cuerpo: [
        'Senora Jefa de la Unidad Especial de Personerias Juridicas del Gobierno Autonomo Departamental de La Paz.',
        `Solicitamos la verificacion de disponibilidad y reserva de denominacion para: "${t2.denominacionEntidad}" (${t2.sigla}).`,
        'Declaramos que la entidad es de derecho privado sin fines de lucro orientada a la educacion comunitaria en la ciudad de La Paz.',
      ],
    });
    const e1Pdf2 = await generarPdfDemo('pj2_e1_respaldo.pdf', {
      titulo: 'RESPALDO DE RUBRO Y ACTIVIDAD',
      subtitulo: 'Documentacion de soporte para Etapa 1',
      codigo: t2.codigoTramite,
      entidad: t2.denominacionEntidad,
      baseLegal: 'Art. 10 inc. 11 - LD Nro. 133',
      cuerpo: [
        'Se adjunta nota explicativa del objeto social, listado inicial de fundadores y domicilio referencial para efectos de reserva de denominacion.',
        'La documentacion cumple con los criterios formales de Etapa 1 para la emision de la Hoja de Reserva y posterior pago de 75 Bs en Caja.',
      ],
    });
    await this.docRepo.save([
      this.docRepo.create({ tramiteId: t2.id, etapa: EtapaRequisito.ETAPA_1, tituloDocumento: 'Nota de Solicitud de Aprobación de Nombre', nombreArchivoOriginal: 'Solicitud_Nombre_FESI.pdf', mimeType: 'application/pdf', rutaArchivo: e1Pdf1.ruta, tamanioBytes: e1Pdf1.bytes, estado: EstadoDocumento.PENDIENTE }),
      this.docRepo.create({ tramiteId: t2.id, etapa: EtapaRequisito.ETAPA_1, tituloDocumento: 'Documentación de Respaldo del Rubro (Art. 10)', nombreArchivoOriginal: 'Respaldo_Actividad_FESI.pdf', mimeType: 'application/pdf', rutaArchivo: e1Pdf2.ruta, tamanioBytes: e1Pdf2.bytes, estado: EstadoDocumento.PENDIENTE }),
    ]);
    await this.eventoRepo.save([
      this.eventoRepo.create({ tramiteId: t2.id, etapa: '1', tipoEvento: 'TRAMITE_CREADO', descripcion: 'Usuario inició trámite de Aprobación de Nombre.', actorId: u.usuario2.id, actorRol: RolUsuario.USUARIO, createdAt: daysAgo(3) }),
      this.eventoRepo.create({ tramiteId: t2.id, etapa: '1', tipoEvento: 'E1_HOJA_RUTA_GENERADA', descripcion: 'Secretaría generó Hoja de Ruta Interna HR-PJ-2026-0102.', actorId: u.secretaria.id, actorRol: RolUsuario.SECRETARIA, createdAt: daysAgo(2) }),
      this.eventoRepo.create({ tramiteId: t2.id, etapa: '1', tipoEvento: 'E1_SELLADO_DERIVADO', descripcion: 'Jefa de Unidad selló y derivó al Encargado de Aprobación.', actorId: u.jefa.id, actorRol: RolUsuario.JEFA_UNIDAD, createdAt: daysAgo(1) }),
    ]);

    // ─── 3. PJ-2026-00003: ETAPA 2 - EN SORTEO DE JEFA DE UNIDAD ─────────────
    const tipoJunta = tipos['OTORG-JUNTA-VECINAL'];
    const t3 = await this.tramiteRepo.save(
      this.tramiteRepo.create({
        codigoTramite: 'PJ-2026-00003',
        hojaRutaInterna: 'HR-PJ-2026-0103',
        denominacionEntidad: 'Junta Vecinal Urbanización Bella Vista Sur',
        sigla: 'JV-BVS',
        municipio: 'Viacha',
        provincia: 'Ingavi',
        tipoTramiteId: tipoJunta.id,
        solicitanteId: u.usuario1.id,
        estado: EstadoTramite.E2_SORTEO_JEFA,
        etapaActual: '2',
        fechaInicio: daysAgo(4),
        fechaLimite30Dias: daysFromNow(26),
      }),
    );
    await this.pagoRepo.save(
      this.pagoRepo.create({ tramiteId: t3.id, tipoPago: TipoPago.OTORGACION_CARPETA_165, montoBs: 0, numeroBoleta: 'EXENTO-ART41-2026', fechaPago: daysAgo(4), verificado: true }),
    );
    const pdfT3 = await generarPdfDemo('pj3_carpeta.pdf', {
      titulo: 'CARPETA DE JUNTA VECINAL - SORTEO',
      subtitulo: 'Art. 16 LD Nro. 133 (mod. LD Nro. 166 Art. 2.V)',
      codigo: t3.codigoTramite,
      entidad: t3.denominacionEntidad,
      baseLegal: 'Art. 16 LD Nro. 133 / LD Nro. 166',
      cuerpo: [
        'Expediente completo de otorgacion de personalidad juridica para la Junta Vecinal Urbanizacion Bella Vista Sur.',
        'Pre-validacion automatica superada. Listo para sorteo entre los tecnicos juridicos por parte de la Jefa de Unidad.',
      ],
    });
    await this.docRepo.save(
      this.docRepo.create({ tramiteId: t3.id, requisitoId: tipoJunta.requisitos[0].id, etapa: EtapaRequisito.ETAPA_2, tituloDocumento: 'Expediente Digital — Junta Vecinal', nombreArchivoOriginal: 'Carpeta_JV_Bella_Vista.pdf', mimeType: 'application/pdf', rutaArchivo: pdfT3.ruta, tamanioBytes: pdfT3.bytes, estado: EstadoDocumento.PREVALIDO }),
    );
    await this.eventoRepo.save([
      this.eventoRepo.create({ tramiteId: t3.id, etapa: '2', tipoEvento: 'TRAMITE_CREADO', descripcion: 'Carpeta ingresada directamente en Etapa 2 (Organización Social Territorial).', actorId: u.usuario1.id, actorRol: RolUsuario.USUARIO, createdAt: daysAgo(4) }),
      this.eventoRepo.create({ tramiteId: t3.id, etapa: '2', tipoEvento: 'E2_PREVALIDACION_OK', descripcion: 'Pre-validación automática aprobada. Enviada a bandeja de sorteo de Jefa de Unidad.', actorId: null, actorRol: 'SISTEMA', createdAt: daysAgo(2) }),
    ]);

    // ─── 4. PJ-2026-00004: ETAPA 2.1 - SUBSANACIÓN DE OBSERVACIONES ──────────
    const tipoCom = tipos['OTORG-COMUNIDAD'];
    const t4 = await this.tramiteRepo.save(
      this.tramiteRepo.create({
        codigoTramite: 'PJ-2026-00004',
        hojaRutaInterna: 'HR-PJ-2026-0104',
        denominacionEntidad: 'Comunidad Originaria Kala Uta',
        sigla: 'CO-KU',
        municipio: 'Achacachi',
        provincia: 'Omasuyos',
        tipoTramiteId: tipoCom.id,
        solicitanteId: u.usuario2.id,
        tecnicoId: u.tecnico2.id,
        estado: EstadoTramite.E21_NOTA_SUBSANACION,
        etapaActual: '2.1',
        observacionGeneral: 'Se observan 2 requisitos conforme al Art. 15 y Art. 19 Par. III (Ley Departamental N° 166).',
        fechaInicio: daysAgo(12),
        fechaLimite30Dias: daysFromNow(18),
        fechaSorteo: daysAgo(8),
      }),
    );
    const pdfT4Obs1 = await generarPdfDemo('pj4_estatuto_obs.pdf', {
      titulo: 'ESTATUTO ORGANICO - OBSERVADO',
      subtitulo: 'Art. 15 inc. 5 y Art. 19 Par. III (LD Nro. 166)',
      codigo: t4.codigoTramite,
      entidad: t4.denominacionEntidad,
      baseLegal: 'Art. 19 Par. III — LD Nro. 166',
      cuerpo: [
        'Estatuto Organico presentado por la Comunidad Originaria Kala Uta.',
        'Observacion tecnica: falta incorporar el Marco Legal expreso (CPE Arts. 21.4, 30, 31, 32, 190 y 192; Leyes 073, 031, 348 y 045) y el acapite Tierra y Territorio.',
      ],
    });
    const pdfT4Obs2 = await generarPdfDemo('pj4_nomina_obs.pdf', {
      titulo: 'NOMINA DE AFILIADOS - OBSERVADA',
      subtitulo: 'Art. 15 inc. 10 incorporado por LD Nro. 166',
      codigo: t4.codigoTramite,
      entidad: t4.denominacionEntidad,
      baseLegal: 'Art. 15 inc. 10 — LD Nro. 166',
      cuerpo: [
        'Nomina adjuntada contiene solamente 16 afiliados. Conforme al Art. 15 inc. 10 incorporado por la LD Nro. 166 se exige un minimo de 20 afiliados verificados mediante inspeccion ocular.',
      ],
    });
    const d4a = await this.docRepo.save(
      this.docRepo.create({ tramiteId: t4.id, requisitoId: tipoCom.requisitos[4].id, etapa: EtapaRequisito.ETAPA_2, tituloDocumento: tipoCom.requisitos[4].nombre, nombreArchivoOriginal: 'Estatuto_Kala_Uta.pdf', mimeType: 'application/pdf', rutaArchivo: pdfT4Obs1.ruta, tamanioBytes: pdfT4Obs1.bytes, estado: EstadoDocumento.OBSERVADO, observacionRevisor: 'Falta incluir Marco Legal (inc. d) y Tierra y Territorio (inc. o) exigidos por el Art. 19 Par. III de la LD N° 166.' }),
    );
    const d4b = await this.docRepo.save(
      this.docRepo.create({ tramiteId: t4.id, requisitoId: tipoCom.requisitos[9].id, etapa: EtapaRequisito.ETAPA_2, tituloDocumento: tipoCom.requisitos[9].nombre, nombreArchivoOriginal: 'Nomina_16_Afiliados.pdf', mimeType: 'application/pdf', rutaArchivo: pdfT4Obs2.ruta, tamanioBytes: pdfT4Obs2.bytes, estado: EstadoDocumento.OBSERVADO, observacionRevisor: 'La nómina solo lista 16 afiliados; la LD N° 166 exige mínimo 20 afiliados verificados con inspección ocular.' }),
    );
    await this.obsRepo.save([
      this.obsRepo.create({ tramiteId: t4.id, documentoId: d4a.id, requisitoId: tipoCom.requisitos[4].id, origen: 'TECNICO', familia: 'ESTATUTO_ART19', descripcion: 'Falta incluir Marco Legal (inc. d) y Tierra y Territorio (inc. o) exigidos por el Art. 19 Par. III de la LD N° 166.', baseLegal: 'Art. 19 Par. III — LD N° 166', resuelta: false }),
      this.obsRepo.create({ tramiteId: t4.id, documentoId: d4b.id, requisitoId: tipoCom.requisitos[9].id, origen: 'TECNICO', familia: 'REQUISITO_LEGAL', descripcion: 'La nómina solo lista 16 afiliados; la LD N° 166 exige mínimo 20 afiliados verificados con inspección ocular.', baseLegal: 'Art. 15 inc. 10 — LD N° 166', resuelta: false }),
    ]);
    await this.eventoRepo.save([
      this.eventoRepo.create({ tramiteId: t4.id, etapa: '2', tipoEvento: 'E2_SORTEO_REALIZADO', descripcion: 'Asignado a técnica Dra. Daniela Quispe Huanca.', actorId: u.jefa.id, actorRol: RolUsuario.JEFA_UNIDAD, createdAt: daysAgo(8) }),
      this.eventoRepo.create({ tramiteId: t4.id, etapa: '2.1', tipoEvento: 'E2_FICHA_OBSERVACION_EMITIDA', descripcion: 'Emitida Hoja de Observación con 2 requisitos observados. Pasa a Etapa 2.1 (Subsanación).', actorId: u.tecnico2.id, actorRol: RolUsuario.TECNICO, createdAt: daysAgo(3) }),
    ]);

    // ─── 5. PJ-2026-00005: ETAPA 2.2 - LISTO PARA NOTIFICACIÓN ───────────────
    const tipoOng = tipos['OTORG-ONG'];
    const t5 = await this.tramiteRepo.save(
      this.tramiteRepo.create({
        codigoTramite: 'PJ-2026-00005',
        hojaRutaInterna: 'HR-PJ-2026-0098',
        codigoHojaReserva: 'RES-NOM-2026-0988',
        codigoCertificadoNombre: 'CERT-NOM-2026-0988',
        informeTecnicoNumero: 'INF-TEC-PJ-088/2026',
        informeTecnicoResumen: 'La documentación cumple íntegramente los Arts. 13 y 19 Par. I de la Ley Departamental N° 133.',
        certificadoNumero: 'CERT-PJ-088/2026',
        numeroResolucion: 'RAD-PJ-088/2026',
        resolucionTexto: 'RESUELVE: ARTÍCULO PRIMERO.- OTORGAR la Personalidad Jurídica a favor de la Organización No Gubernamental "Salud y Vida Andina", con domicilio legal en el municipio de La Paz, para desarrollar actividades asistenciales sin fines de lucro conforme a su Estatuto Orgánico y Reglamento Interno.',
        denominacionEntidad: 'ONG Salud y Vida Andina',
        sigla: 'SAVIA',
        municipio: 'La Paz',
        provincia: 'Murillo',
        tipoTramiteId: tipoOng.id,
        rubroNombreId: rubros['RUB-11'].id,
        solicitanteId: u.usuario1.id,
        encargadoAprobacionId: u.encargado.id,
        tecnicoId: u.tecnico2.id,
        notificadoraId: u.notificadora.id,
        estado: EstadoTramite.E22_NOTIFICACION_USUARIO,
        etapaActual: '2.2',
        fechaInicio: daysAgo(19),
        fechaLimite30Dias: daysFromNow(11),
        fechaAprobacionNombre: daysAgo(15),
        fechaSorteo: daysAgo(11),
        fechaResolucion: daysAgo(1),
      }),
    );
    await this.pagoRepo.save([
      this.pagoRepo.create({ tramiteId: t5.id, tipoPago: TipoPago.APROBACION_NOMBRE_75, montoBs: 75, numeroBoleta: 'BOL-CAJA-75-0922', fechaPago: daysAgo(16), verificado: true, verificadoPorId: u.encargado.id }),
      this.pagoRepo.create({ tramiteId: t5.id, tipoPago: TipoPago.OTORGACION_CARPETA_165, montoBs: 165, numeroBoleta: 'BOL-CAJA-165-1844', fechaPago: daysAgo(12), verificado: true }),
    ]);
    await this.eventoRepo.save([
      this.eventoRepo.create({ tramiteId: t5.id, etapa: '2.2', tipoEvento: 'E22_PROYECTO_EMITIDO', descripcion: 'Técnico elaboró Informe Técnico INF-TEC-PJ-088/2026 y Proyecto de Resolución.', actorId: u.tecnico2.id, actorRol: RolUsuario.TECNICO, createdAt: daysAgo(4) }),
      this.eventoRepo.create({ tramiteId: t5.id, etapa: '2.2', tipoEvento: 'E22_RESOLUCION_FIRMADA', descripcion: 'Gobernador firmó la Resolución RAD-PJ-088/2026. Remitida a Notificadora.', actorId: u.secretaria.id, actorRol: RolUsuario.SECRETARIA, createdAt: daysAgo(1) }),
    ]);

    // ─── 6. PJ-2026-00006: ETAPA 1 - RECEPCIÓN EN SECRETARÍA ─────────────────
    const t6 = await this.tramiteRepo.save(
      this.tramiteRepo.create({
        codigoTramite: 'PJ-2026-00006',
        denominacionEntidad: 'Asociación Municipal de Futsal Palca',
        sigla: 'AMFP',
        municipio: 'Palca',
        provincia: 'Murillo',
        tipoTramiteId: tipoAsoc.id,
        rubroNombreId: rubros['RUB-09'].id,
        solicitanteId: u.usuario2.id,
        estado: EstadoTramite.E1_RECEPCION_SECRETARIA,
        etapaActual: '1',
        fechaInicio: daysAgo(1),
        fechaLimite30Dias: daysFromNow(29),
      }),
    );
    const pdfT6 = await generarPdfDemo('pj6_e1_deporte.pdf', {
      titulo: 'SOLICITUD DE APROBACION DE NOMBRE - DEPORTE MUNICIPAL',
      subtitulo: 'Art. 10 inc. 9 LD Nro. 133 (mod. LD Nro. 166 Art. 2.I)',
      codigo: t6.codigoTramite,
      entidad: t6.denominacionEntidad,
      baseLegal: 'Art. 10 inc. 9 — LD Nro. 166',
      cuerpo: [
        'Se adjunta certificacion otorgada por la autoridad competente del Gobierno Autonomo Municipal de Palca (reforma de la Ley Departamental Nro. 166).',
        'Pendiente de recepcion en Secretaria para generacion de Hoja de Ruta Interna.',
      ],
    });
    await this.docRepo.save(
      this.docRepo.create({ tramiteId: t6.id, etapa: EtapaRequisito.ETAPA_1, tituloDocumento: 'Certificación Municipal de Deportes + Solicitud', nombreArchivoOriginal: 'Certificacion_GAM_Palca.pdf', mimeType: 'application/pdf', rutaArchivo: pdfT6.ruta, tamanioBytes: pdfT6.bytes, estado: EstadoDocumento.PENDIENTE }),
    );
    await this.eventoRepo.save([
      this.eventoRepo.create({ tramiteId: t6.id, etapa: '1', tipoEvento: 'E1_ENVIADO_SECRETARIA', descripcion: 'Usuario entregó solicitud de aprobación de nombre (rubro municipal deportivo LD 166) a Secretaría.', actorId: u.usuario2.id, actorRol: RolUsuario.USUARIO, createdAt: daysAgo(1) }),
    ]);
  }
}
