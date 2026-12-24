import {
  Controller, Get, Post, Patch, Delete, Param, Body, Res,
  UseGuards, UseInterceptors, UploadedFile, HttpCode,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { DocumentosService } from './documentos.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser, type AuthUser } from '../common/decorators/current-user.decorator.js';
import { RolUsuario } from '../common/enums/rol-usuario.enum.js';
import { EtapaRequisito } from '../common/enums/etapa-requisito.enum.js';

@Controller('tramites/:tramiteId/documentos')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DocumentosController {
  constructor(private readonly documentosService: DocumentosService) {}

  @Get()
  list(@Param('tramiteId') tramiteId: string) {
    return this.documentosService.findByTramite(tramiteId);
  }

  @Post()
  @UseInterceptors(FileInterceptor('archivo', { limits: { fileSize: 25 * 1024 * 1024 } }))
  upload(
    @Param('tramiteId') tramiteId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('requisitoId') requisitoId?: string,
    @Body('etapa') etapa?: EtapaRequisito,
    @Body('tituloDocumento') tituloDocumento?: string,
  ) {
    const parsedReqId = requisitoId ? parseInt(requisitoId, 10) : null;
    return this.documentosService.guardarDocumento(tramiteId, file, {
      requisitoId: Number.isFinite(parsedReqId) ? parsedReqId : null,
      etapa,
      tituloDocumento,
    });
  }

  @Get(':docId/archivo')
  async getArchivo(
    @Param('tramiteId') tramiteId: string,
    @Param('docId') docId: string,
    @Res() res: Response,
  ) {
    const doc = await this.documentosService.getArchivoMeta(tramiteId, docId);
    if (!doc?.rutaArchivo) {
      return res.status(404).json({ message: 'Archivo no encontrado' });
    }
    res.setHeader('Content-Type', doc.mimeType || 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(doc.nombreArchivoOriginal)}"`);
    return res.sendFile(doc.rutaArchivo);
  }

  @Patch(':docId/aprobar')
  @Roles(RolUsuario.ENCARGADO_APROBACION, RolUsuario.TECNICO)
  aprobar(
    @Param('tramiteId') tramiteId: string,
    @Param('docId') docId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { checklistVerificado?: Record<string, boolean> },
  ) {
    return this.documentosService.aprobarDocumento(tramiteId, docId, user, body?.checklistVerificado);
  }

  @Patch(':docId/observar')
  @Roles(RolUsuario.ENCARGADO_APROBACION, RolUsuario.TECNICO)
  observar(
    @Param('tramiteId') tramiteId: string,
    @Param('docId') docId: string,
    @CurrentUser() user: AuthUser,
    @Body() body: { observacion: string; checklistVerificado?: Record<string, boolean> },
  ) {
    return this.documentosService.observarDocumento(
      tramiteId,
      docId,
      user,
      body.observacion,
      body?.checklistVerificado,
    );
  }

  @Delete(':docId')
  @HttpCode(204)
  eliminar(
    @Param('tramiteId') tramiteId: string,
    @Param('docId') docId: string,
  ) {
    return this.documentosService.eliminarDocumento(tramiteId, docId);
  }
}
