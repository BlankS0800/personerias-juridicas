import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs/promises';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { DocumentoTramite } from './entities/documento-tramite.entity.js';
import { ObservacionTramite } from '../observaciones/entities/observacion-tramite.entity.js';
import { Tramite } from '../tramites/entities/tramite.entity.js';
import { EstadoDocumento } from '../common/enums/estado-documento.enum.js';
import { EtapaRequisito } from '../common/enums/etapa-requisito.enum.js';
import { HistorialService } from '../historial/historial.service.js';
import type { AuthUser } from '../common/decorators/current-user.decorator.js';

@Injectable()
export class DocumentosService {
  constructor(
    @InjectRepository(DocumentoTramite)
    private readonly docRepo: Repository<DocumentoTramite>,
    @InjectRepository(ObservacionTramite)
    private readonly obsRepo: Repository<ObservacionTramite>,
    @InjectRepository(Tramite)
    private readonly tramiteRepo: Repository<Tramite>,
    private readonly historialService: HistorialService,
  ) {}

  findByTramite(tramiteId: string) {
    return this.docRepo.find({
      where: { tramiteId },
      relations: { requisito: true },
      order: { etapa: 'ASC', createdAt: 'ASC' },
    });
  }

  async guardarDocumento(
    tramiteId: string,
    file: Express.Multer.File,
    opts: {
      requisitoId?: number | null;
      etapa?: EtapaRequisito;
      tituloDocumento?: string;
    },
  ): Promise<DocumentoTramite> {
    if (!file) throw new BadRequestException('Debe adjuntar un archivo.');
    const tramite = await this.tramiteRepo.findOne({ where: { id: tramiteId } });
    if (!tramite) throw new NotFoundException('Trámite no encontrado');

    const etapa = opts.etapa ?? EtapaRequisito.ETAPA_2;
    const uploadDir = path.join(
      process.cwd(),
      'uploads',
      tramiteId,
      opts.requisitoId ? String(opts.requisitoId) : etapa,
    );
    await fs.mkdir(uploadDir, { recursive: true });

    const ext = path.extname(file.originalname) || '.pdf';
    const fileName = `${randomUUID()}${ext}`;
    const filePath = path.join(uploadDir, fileName);
    await fs.writeFile(filePath, file.buffer);

    // Si es reemplazo de un archivo observado del mismo requisito, marcarlo SUBSANADO
    const hasObserved = opts.requisitoId
      ? await this.docRepo.findOne({
          where: {
            tramiteId,
            requisitoId: opts.requisitoId,
            estado: EstadoDocumento.OBSERVADO,
          },
        })
      : null;

    const doc = this.docRepo.create({
      tramiteId,
      requisitoId: opts.requisitoId ?? null,
      etapa,
      tituloDocumento: opts.tituloDocumento?.trim() || file.originalname,
      nombreArchivoOriginal: file.originalname,
      mimeType: file.mimetype || this.inferMimeType(ext),
      rutaArchivo: filePath,
      tamanioBytes: file.size,
      estado: hasObserved ? EstadoDocumento.SUBSANADO : EstadoDocumento.PENDIENTE,
    });
    const saved = await this.docRepo.save(doc);

    if (hasObserved) {
      await this.obsRepo.update(
        { tramiteId, documentoId: hasObserved.id, resuelta: false },
        { resuelta: true },
      );
    }

    return this.docRepo.findOneOrFail({
      where: { id: saved.id },
      relations: { requisito: true },
    });
  }

  async aprobarDocumento(
    tramiteId: string,
    docId: string,
    actor: AuthUser,
    checklistVerificado?: Record<string, boolean>,
  ) {
    const doc = await this.docRepo.findOne({
      where: { id: docId, tramiteId },
      relations: { requisito: true },
    });
    if (!doc) throw new NotFoundException('Documento no encontrado');

    await this.docRepo.update(docId, {
      estado: EstadoDocumento.VALIDO,
      observacionRevisor: null,
      revisadoPorId: actor.id,
      ...(checklistVerificado ? { checklistVerificado } : {}),
    });

    await this.obsRepo.update(
      { tramiteId, documentoId: docId, resuelta: false },
      { resuelta: true },
    );

    const tramite = await this.tramiteRepo.findOne({ where: { id: tramiteId } });
    await this.historialService.registrar(
      tramiteId,
      tramite?.etapaActual ?? '2',
      'DOCUMENTO_APROBADO',
      `Documento aprobado: "${doc.tituloDocumento}" (${doc.nombreArchivoOriginal}).`,
      actor.id,
      actor.rol,
    );

    return this.docRepo.findOneOrFail({
      where: { id: docId },
      relations: { requisito: true },
    });
  }

  async observarDocumento(
    tramiteId: string,
    docId: string,
    actor: AuthUser,
    observacion: string,
    checklistVerificado?: Record<string, boolean>,
  ) {
    if (!observacion?.trim()) {
      throw new BadRequestException('Debe indicar el motivo de la observación.');
    }
    const doc = await this.docRepo.findOne({
      where: { id: docId, tramiteId },
      relations: { requisito: true },
    });
    if (!doc) throw new NotFoundException('Documento no encontrado');

    await this.docRepo.update(docId, {
      estado: EstadoDocumento.OBSERVADO,
      observacionRevisor: observacion.trim(),
      revisadoPorId: actor.id,
      ...(checklistVerificado ? { checklistVerificado } : {}),
    });

    const origen = actor.rol === 'ENCARGADO_APROBACION' ? 'ENCARGADO' : 'TECNICO';
    await this.obsRepo.save(
      this.obsRepo.create({
        tramiteId,
        documentoId: docId,
        requisitoId: doc.requisitoId,
        origen,
        familia: doc.requisito?.checklistItems?.length ? 'ESTATUTO_ART19' : 'REQUISITO_LEGAL',
        descripcion: observacion.trim(),
        baseLegal: doc.requisito?.baseLegal ?? 'LD N° 133 / LD N° 166',
        resuelta: false,
      }),
    );

    const tramite = await this.tramiteRepo.findOne({ where: { id: tramiteId } });
    await this.historialService.registrar(
      tramiteId,
      tramite?.etapaActual ?? '2',
      'DOCUMENTO_OBSERVADO',
      `Observación en "${doc.tituloDocumento}": ${observacion.trim()}`,
      actor.id,
      actor.rol,
    );

    return this.docRepo.findOneOrFail({
      where: { id: docId },
      relations: { requisito: true },
    });
  }

  async eliminarDocumento(tramiteId: string, docId: string): Promise<void> {
    const doc = await this.docRepo.findOne({ where: { id: docId, tramiteId } });
    if (!doc) throw new NotFoundException('Documento no encontrado');
    if (doc.rutaArchivo && !doc.rutaArchivo.includes(`${path.sep}seed${path.sep}`)) {
      await fs.unlink(doc.rutaArchivo).catch(() => {});
    }
    await this.docRepo.remove(doc);
  }

  async getArchivoMeta(tramiteId: string, docId: string) {
    const doc = await this.docRepo.findOne({ where: { id: docId, tramiteId } });
    if (!doc) return null;
    return doc;
  }

  private inferMimeType(ext: string): string {
    const e = ext.toLowerCase();
    if (e === '.pdf') return 'application/pdf';
    if (e === '.png') return 'image/png';
    if (e === '.jpg' || e === '.jpeg') return 'image/jpeg';
    if (e === '.webp') return 'image/webp';
    if (e === '.docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    return 'application/octet-stream';
  }
}
