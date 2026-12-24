import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventoTramite } from './entities/evento-tramite.entity.js';

@Injectable()
export class HistorialService {
  constructor(
    @InjectRepository(EventoTramite)
    private readonly eventoRepo: Repository<EventoTramite>,
  ) {}

  registrar(
    tramiteId: string,
    etapa: string,
    tipoEvento: string,
    descripcion: string,
    actorId?: string | null,
    actorRol?: string | null,
  ) {
    const evento = this.eventoRepo.create({
      tramiteId,
      etapa,
      tipoEvento,
      descripcion,
      actorId: actorId ?? null,
      actorRol: actorRol ?? null,
    });
    return this.eventoRepo.save(evento);
  }

  findByTramite(tramiteId: string) {
    return this.eventoRepo.find({
      where: { tramiteId },
      order: { createdAt: 'DESC' },
    });
  }
}
