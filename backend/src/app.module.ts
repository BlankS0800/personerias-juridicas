import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { CatalogoModule } from './catalogo/catalogo.module.js';
import { TramitesModule } from './tramites/tramites.module.js';
import { DocumentosModule } from './documentos/documentos.module.js';
import { ObservacionesModule } from './observaciones/observaciones.module.js';
import { PagosModule } from './pagos/pagos.module.js';
import { HistorialModule } from './historial/historial.module.js';
import { SeedModule } from './database/seed/seed.module.js';
import { Usuario } from './usuarios/entities/usuario.entity.js';
import { RubroNombre } from './catalogo/entities/rubro-nombre.entity.js';
import { TipoTramite } from './catalogo/entities/tipo-tramite.entity.js';
import { Requisito } from './catalogo/entities/requisito.entity.js';
import { Tramite } from './tramites/entities/tramite.entity.js';
import { DocumentoTramite } from './documentos/entities/documento-tramite.entity.js';
import { ObservacionTramite } from './observaciones/entities/observacion-tramite.entity.js';
import { PagoCaja } from './pagos/entities/pago-caja.entity.js';
import { EventoTramite } from './historial/entities/evento-tramite.entity.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cs: ConfigService) => ({
        type: 'postgres',
        host: cs.get('DB_HOST', 'localhost'),
        port: Number(cs.get('DB_PORT', 5432)),
        username: cs.get('DB_USERNAME', 'postgres'),
        password: cs.get('DB_PASSWORD', 'postgres'),
        database: cs.get('DB_DATABASE', 'pj_gadlp'),
        entities: [
          Usuario,
          RubroNombre,
          TipoTramite,
          Requisito,
          Tramite,
          DocumentoTramite,
          ObservacionTramite,
          PagoCaja,
          EventoTramite,
        ],
        synchronize: true,
        logging: false,
      }),
    }),
    AuthModule,
    UsuariosModule,
    CatalogoModule,
    TramitesModule,
    DocumentosModule,
    ObservacionesModule,
    PagosModule,
    HistorialModule,
    SeedModule,
  ],
})
export class AppModule {}
