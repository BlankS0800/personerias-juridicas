import { EtapaRequisito } from '../../common/enums/etapa-requisito.enum.js';

export interface RubroSeed {
  codigo: string;
  nombre: string;
  descripcion: string;
  requisitoRespaldo: string;
  baseLegal: string;
  orden: number;
}

export interface RequisitoSeed {
  etapa: EtapaRequisito;
  orden: number;
  nombre: string;
  descripcion: string;
  baseLegal: string;
  esObligatorio: boolean;
  formatosPermitidos: string[];
  maxTamanioMb: number;
  checklistItems?: string[];
}

export interface TipoTramiteSeed {
  codigo: string;
  nombre: string;
  descripcion: string;
  categoria: 'OTORGACION' | 'MODIFICACION_ACTUALIZACION';
  ambito: 'ENTIDAD_CIVIL' | 'ORGANIZACION_SOCIAL';
  baseLegal: string;
  requiereAprobacionNombre: boolean;
  esExentoArancel: boolean;
  orden: number;
  requisitos: RequisitoSeed[];
}

// Art. 19 Parágrafo I de la Ley Departamental N° 133 (21 incisos)
export const CHECKLIST_ESTATUTO_ART19_PAR_I: string[] = [
  'a) Constitución de la entidad',
  'b) Denominación',
  'c) Domicilio específico',
  'd) Duración de la entidad',
  'e) Principios previstos en el Art. 2 de la Ley N° 045 y Ley N° 348',
  'f) Objetivo general',
  'g) Objetivos específicos',
  'h) Admisión de los asociados',
  'i) Exclusión de los asociados',
  'j) Derechos y obligaciones de los asociados',
  'k) Estructura Orgánica',
  'l) Atribuciones de los miembros del Directorio',
  'm) Responsabilidad del Directorio (mancomunada o solidaria)',
  'n) Patrimonio',
  'o) Fuente de sus recursos',
  'p) Administración de los recursos',
  'q) Extinción según el Art. 64 del Código Civil',
  'r) Liquidación según el Art. 65 del Código Civil',
  's) Modificación del Estatuto Orgánico',
  't) Firma del Directorio',
  'u) Firma del abogado',
];

// Art. 19 Parágrafo III incorporado por la Ley Departamental N° 166 (17 incisos)
export const CHECKLIST_ESTATUTO_ART19_PAR_III: string[] = [
  'a) Constitución',
  'b) Denominación',
  'c) Domicilio específico',
  'd) Marco Legal (CPE Arts. 21.4, 30, 31, 32, 190 y 192; Leyes 073, 031, 348, 045)',
  'e) Principios del Art. 2 de la Ley 045 y Art. 4 de la Ley 348',
  'f) Admisión de los afiliados',
  'g) Exclusión de los afiliados',
  'h) Derechos y obligaciones de los afiliados',
  'i) Estructura Orgánica',
  'j) Atribuciones de los miembros del Directorio',
  'k) Requisitos para ser elegido como directorio',
  'l) Asambleas de la comunidad (ordinaria y extraordinaria)',
  'm) Quórum para la aprobación de las asambleas',
  'n) Patrimonio',
  'o) Tierra y Territorio',
  'p) Modificación del Estatuto Orgánico señalando quórum',
  'q) Firma del Directorio',
];

// Art. 10 LD N° 133 (numeral 9 modificado por LD N° 166)
export const RUBROS_NOMBRE_SEED: RubroSeed[] = [
  {
    codigo: 'RUB-01',
    nombre: 'Asociaciones de Comerciantes Minoristas',
    descripcion: 'Asociaciones gremiales y de comercio minorista en el Departamento de La Paz.',
    requisitoRespaldo: 'Fotocopia simple de Ordenanza Municipal, pago de patentes municipales y/o certificación de la Alcaldía que autorice el asentamiento.',
    baseLegal: 'Art. 10 inc. 1 — LD N° 133',
    orden: 1,
  },
  {
    codigo: 'RUB-02',
    nombre: 'Asociación de Tiendas, Panificadores y afines',
    descripcion: 'Asociaciones productivas o comerciales de tiendas, panificadores y rubros afines.',
    requisitoRespaldo: 'Fotocopia simple de licencias de funcionamiento o comprobante de pago de patentes municipales.',
    baseLegal: 'Art. 10 inc. 2 — LD N° 133',
    orden: 2,
  },
  {
    codigo: 'RUB-03',
    nombre: 'Asociación de Medicina Tradicional, Natural y Ancestral',
    descripcion: 'Organizaciones de médicos tradicionales, parteras y terapeutas naturales.',
    requisitoRespaldo: 'Fotocopia simple de licencias de funcionamiento o patentes municipales y credencial que acredite su calidad de médico tradicional.',
    baseLegal: 'Art. 10 inc. 3 — LD N° 133',
    orden: 3,
  },
  {
    codigo: 'RUB-04',
    nombre: 'Asociación de Transportistas',
    descripcion: 'Entidades del sector transporte sindicalizado o libre.',
    requisitoRespaldo: 'Fotocopias de licencias de conducir de los asociados y certificación emitida por su ente matriz del rubro.',
    baseLegal: 'Art. 10 inc. 4 — LD N° 133',
    orden: 4,
  },
  {
    codigo: 'RUB-05',
    nombre: 'Asociación de Copropietarios de Propiedad Horizontal',
    descripcion: 'Asociaciones de edificios, condominios o propiedad horizontal.',
    requisitoRespaldo: 'Fotocopias de los folios reales o informe de Derechos Reales que acredite el derecho propietario.',
    baseLegal: 'Art. 10 inc. 5 — LD N° 133',
    orden: 5,
  },
  {
    codigo: 'RUB-06',
    nombre: 'Asociación de Actividades Técnicas o afines',
    descripcion: 'Asociaciones técnicas, artesanales u oficios especializados.',
    requisitoRespaldo: 'Documentación que acredite su condición de técnico en el área declarada.',
    baseLegal: 'Art. 10 inc. 6 — LD N° 133',
    orden: 6,
  },
  {
    codigo: 'RUB-07',
    nombre: 'Asociación de Personas con Discapacidad',
    descripcion: 'Organizaciones conformadas por personas con discapacidad.',
    requisitoRespaldo: 'Carnet de discapacidad vigente de los asociados.',
    baseLegal: 'Art. 10 inc. 7 — LD N° 133',
    orden: 7,
  },
  {
    codigo: 'RUB-08',
    nombre: 'Asociación Departamental de Deportes',
    descripcion: 'Asociaciones deportivas de alcance departamental.',
    requisitoRespaldo: 'Certificación u otro documento otorgado por el Servicio Departamental de Deportes (SEDEDE).',
    baseLegal: 'Art. 10 inc. 8 — LD N° 133',
    orden: 8,
  },
  {
    codigo: 'RUB-09',
    nombre: 'Asociación Municipal de Deportes',
    descripcion: 'Asociaciones deportivas de alcance municipal (modificado por Ley Departamental N° 166).',
    requisitoRespaldo: 'Certificación u otro documento otorgado por la autoridad competente de los Gobiernos Municipales del departamento.',
    baseLegal: 'Art. 10 inc. 9 — LD N° 133 (mod. LD N° 166 Art. 2.I)',
    orden: 9,
  },
  {
    codigo: 'RUB-10',
    nombre: 'Federación',
    descripcion: 'Federaciones constituidas por al menos cinco asociaciones legalmente reconocidas.',
    requisitoRespaldo: 'Fotocopias simples de Testimonio de reconocimiento de Personalidad Jurídica y/o Resolución Administrativa Departamental de no menos de cinco (5) asociaciones.',
    baseLegal: 'Art. 10 inc. 10 — LD N° 133',
    orden: 10,
  },
  {
    codigo: 'RUB-11',
    nombre: 'Otras entidades civiles sin fines de lucro',
    descripcion: 'Fundaciones, ONGs, entidades culturales, académicas, sociales u otras no enumeradas.',
    requisitoRespaldo: 'Nota de solicitud de reserva y documentación de respaldo de la actividad u objeto social.',
    baseLegal: 'Art. 10 inc. 11 — LD N° 133',
    orden: 11,
  },
];

// Catálogo completo de 9 tipos de trámite (LD 133 + reformas e incorporaciones LD 166)
export const TIPOS_TRAMITE_SEED: TipoTramiteSeed[] = [
  {
    codigo: 'OTORG-ASOC-EFC',
    nombre: 'Otorgación — Asociaciones y Entidades Financieras Comunales',
    descripcion: 'Reconocimiento de personalidad jurídica para asociaciones civiles sin fines de lucro y Entidades Financieras Comunales (EFC).',
    categoria: 'OTORGACION',
    ambito: 'ENTIDAD_CIVIL',
    baseLegal: 'Art. 11 LD N° 133 (mod. LD N° 166 Art. 2.II y 2.III)',
    requiereAprobacionNombre: true,
    esExentoArancel: false,
    orden: 1,
    requisitos: [
      { etapa: EtapaRequisito.ETAPA_2, orden: 1, nombre: 'Nota o Memorial de solicitud dirigido al Gobernador', descripcion: 'Firmado por el Directorio o por el apoderado legalmente acreditado.', baseLegal: 'Art. 11 inc. 1 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 2, nombre: 'Certificado de aprobación de nombre (original)', descripcion: 'Emitido en la Etapa 1 por el Encargado de Aprobación de Nombre.', baseLegal: 'Art. 11 inc. 2 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 3, nombre: 'Poder especial del representante legal y/o abogado', descripcion: 'Otorgado por el Directorio en pleno, con transcripción del Acta de Elección y Posesión del directorio actual.', baseLegal: 'Art. 11 inc. 3 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 4, nombre: 'Acta de fundación notariada', descripcion: 'Debe contemplar domicilio, nombres, números de cédula de identidad y firma de los fundadores (texto reformado por LD N° 166: se elimina el requisito de 2 años de antigüedad).', baseLegal: 'Art. 11 inc. 4 — LD N° 133 (mod. LD N° 166)', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 5, nombre: 'Acta de Elección y Posesión del Directorio', descripcion: 'Especificando el tiempo de gestión, firmada por la Asamblea de Asociados con nombre completo y número de cédula de identidad.', baseLegal: 'Art. 11 inc. 5 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 6, nombre: 'Estatuto Orgánico original y Reglamento Interno', descripcion: 'Ambos firmados por el Directorio y abogado. Debe cumplir los 21 requisitos mínimos del Art. 19 Par. I.', baseLegal: 'Art. 11 inc. 6 y Art. 19 Par. I — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20, checklistItems: CHECKLIST_ESTATUTO_ART19_PAR_I },
      { etapa: EtapaRequisito.ETAPA_2, orden: 7, nombre: 'Acta de aprobación del Estatuto Orgánico y Reglamento Interno', descripcion: 'Firmada por el Directorio y por los asociados.', baseLegal: 'Art. 11 inc. 7 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 8, nombre: 'Lista de asociados (mínimo 15 asociados)', descripcion: 'Nómina actualizada con mínimo 15 asociados conforme a la reforma de la Ley Departamental N° 166.', baseLegal: 'Art. 11 inc. 8 — LD N° 133 (mod. LD N° 166)', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 9, nombre: 'Fotocopias de Cédula de Identidad', descripcion: 'Cédulas de identidad vigentes de los asociados y directorio.', baseLegal: 'Art. 11 inc. 9 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 10, nombre: 'Documentación digital en CD / Formato Word', descripcion: 'Respaldo editable de actas, estatuto orgánico y reglamento interno en formato Word (.docx) o PDF de referencia.', baseLegal: 'Art. 11 inc. 10 — LD N° 133', esObligatorio: true, formatosPermitidos: ['DOCX', 'DOC', 'PDF'], maxTamanioMb: 20 },
    ],
  },
  {
    codigo: 'OTORG-FUND',
    nombre: 'Otorgación — Fundaciones sin Fines de Lucro',
    descripcion: 'Otorgación de personalidad jurídica para fundaciones con patrimonio afectado mínimo de Bs 20.000.',
    categoria: 'OTORGACION',
    ambito: 'ENTIDAD_CIVIL',
    baseLegal: 'Art. 12 LD N° 133',
    requiereAprobacionNombre: true,
    esExentoArancel: false,
    orden: 2,
    requisitos: [
      { etapa: EtapaRequisito.ETAPA_2, orden: 1, nombre: 'Nota o Memorial de solicitud dirigido al Gobernador', descripcion: 'Firmado por el Directorio o apoderado.', baseLegal: 'Art. 12 inc. 1 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 2, nombre: 'Certificado de aprobación de nombre (original)', descripcion: 'Certificado emitido en la Etapa 1.', baseLegal: 'Art. 12 inc. 2 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 3, nombre: 'Poder especial en original del Representante legal', descripcion: 'Otorgado por el Directorio en pleno con acta de elección y posesión transcrita.', baseLegal: 'Art. 12 inc. 3 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 4, nombre: 'Escritura pública de constitución de la Fundación', descripcion: 'Testimonio notarial de constitución.', baseLegal: 'Art. 12 inc. 4 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 5, nombre: 'Minuta de manifestación de liberalidad o donación', descripcion: 'Con reconocimiento de firmas ante Notaría de Fe Pública, monto mínimo Bs 20.000.-', baseLegal: 'Art. 12 inc. 5 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 6, nombre: 'Estado de cuenta bancaria y/o certificación bancaria', descripcion: 'Respaldo bancario del depósito del patrimonio fundacional.', baseLegal: 'Art. 12 inc. 6 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 7, nombre: 'Balance de apertura', descripcion: 'Firmado por auditor o contador habilitado.', baseLegal: 'Art. 12 inc. 7 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 8, nombre: 'Perfil de Pre-factibilidad', descripcion: 'Documento técnico de sostenibilidad y alcance de la fundación.', baseLegal: 'Art. 12 inc. 8 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 9, nombre: 'Acta de Elección y Posesión del Directorio', descripcion: 'Debe especificar el tiempo de gestión del directorio.', baseLegal: 'Art. 12 inc. 9 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 10, nombre: 'Estatuto Orgánico y Reglamento Interno (original)', descripcion: 'Firmados por el Directorio y abogado. Cumplir Art. 19 Par. I LD 133.', baseLegal: 'Art. 12 inc. 10 y Art. 19 Par. I — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20, checklistItems: CHECKLIST_ESTATUTO_ART19_PAR_I },
      { etapa: EtapaRequisito.ETAPA_2, orden: 11, nombre: 'Acta de aprobación del Estatuto y Reglamento Interno', descripcion: 'Firmado por el Directorio y asociados.', baseLegal: 'Art. 12 inc. 11 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 12, nombre: 'Lista de asociados y fotocopias de CI vigentes', descripcion: 'Cédulas de identidad vigentes y firmadas.', baseLegal: 'Art. 12 inc. 12 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 13, nombre: 'Documentación digital en CD / Formato Word', descripcion: 'Transcripción digital de la carpeta en formato Word.', baseLegal: 'Art. 12 inc. 13 — LD N° 133', esObligatorio: true, formatosPermitidos: ['DOCX', 'DOC', 'PDF'], maxTamanioMb: 20 },
    ],
  },
  {
    codigo: 'OTORG-ONG',
    nombre: 'Otorgación — ONGs sin Fines de Lucro',
    descripcion: 'Otorgación de personalidad jurídica para Organizaciones No Gubernamentales sin fines de lucro.',
    categoria: 'OTORGACION',
    ambito: 'ENTIDAD_CIVIL',
    baseLegal: 'Art. 13 LD N° 133',
    requiereAprobacionNombre: true,
    esExentoArancel: false,
    orden: 3,
    requisitos: [
      { etapa: EtapaRequisito.ETAPA_2, orden: 1, nombre: 'Nota o memorial de solicitud al Gobernador', descripcion: 'Firmado por el Directorio o por el Apoderado.', baseLegal: 'Art. 13 inc. 1 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 2, nombre: 'Certificado de Aprobación de nombre', descripcion: 'Otorgado por el GADLP en Etapa 1.', baseLegal: 'Art. 13 inc. 2 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 3, nombre: 'Escritura Pública de Constitución de ONG', descripcion: 'Testimonio de escritura pública de constitución.', baseLegal: 'Art. 13 inc. 3 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 4, nombre: 'Minuta de manifestación de liberalidad o donación', descripcion: 'Respaldo patrimonial de constitución.', baseLegal: 'Art. 13 inc. 4 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 5, nombre: 'Estado de cuenta bancaria certificado', descripcion: 'Acreditado por certificación bancaria.', baseLegal: 'Art. 13 inc. 5 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 6, nombre: 'Balance de apertura', descripcion: 'Con firma de auditor o contador.', baseLegal: 'Art. 13 inc. 6 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 7, nombre: 'Perfil de pre-factibilidad', descripcion: 'Programa, objetivos y factibilidad del trabajo social.', baseLegal: 'Art. 13 inc. 7 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 8, nombre: 'Acta de elección y Posesión del Directorio', descripcion: 'Firmado por el Directorio especificando los datos completos.', baseLegal: 'Art. 13 inc. 8 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 9, nombre: 'Estatuto Orgánico y Reglamento Interno (original)', descripcion: 'Firmados por el Directorio y abogado. Cumplir Art. 19 Par. I.', baseLegal: 'Art. 13 inc. 9 y Art. 19 Par. I — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20, checklistItems: CHECKLIST_ESTATUTO_ART19_PAR_I },
      { etapa: EtapaRequisito.ETAPA_2, orden: 10, nombre: 'Acta de aprobación de Estatuto y Reglamento Interno', descripcion: 'Firmado por el Directorio y miembros.', baseLegal: 'Art. 13 inc. 10 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 11, nombre: 'Lista de asociados y fotocopias de CI vigentes y firmadas', descripcion: 'Nómina completa y respaldos de identidad.', baseLegal: 'Art. 13 inc. 11 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 12, nombre: 'Documentación digital en CD / Formato Word', descripcion: 'Archivos editables en formato Word.', baseLegal: 'Art. 13 inc. 12 — LD N° 133', esObligatorio: true, formatosPermitidos: ['DOCX', 'DOC', 'PDF'], maxTamanioMb: 20 },
    ],
  },
  {
    codigo: 'OTORG-COMUNIDAD',
    nombre: 'Otorgación — Comunidades Indígenas, Originarias, Campesinas y Agrarias',
    descripcion: 'Comunidades IOC, afrobolivianas, interculturales, agrarias y afines. Incluye reforma de mínimo 20 afiliados con inspección ocular (LD 166).',
    categoria: 'OTORGACION',
    ambito: 'ORGANIZACION_SOCIAL',
    baseLegal: 'Art. 15 LD N° 133 (mod. LD N° 166 Art. 2.IV y Art. 3.I)',
    requiereAprobacionNombre: false,
    esExentoArancel: true,
    orden: 4,
    requisitos: [
      { etapa: EtapaRequisito.ETAPA_2, orden: 1, nombre: 'Nota o memorial de solicitud al Gobernador', descripcion: 'Firmada por el Directorio de la comunidad.', baseLegal: 'Art. 15 inc. 1 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 2, nombre: 'Acta de Fundación legalizada', descripcion: 'Fotocopia legalizada por la máxima autoridad de la Comunidad.', baseLegal: 'Art. 15 inc. 2 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 3, nombre: 'Acta de Elección y Posesión legalizada', descripcion: 'Fotocopia legalizada por la máxima autoridad de la Comunidad.', baseLegal: 'Art. 15 inc. 3 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 4, nombre: 'Actas de conformidad de comunidades colindantes', descripcion: 'Certificación o conformidad territorial de las comunidades vecinas.', baseLegal: 'Art. 15 inc. 4 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 5, nombre: 'Estatuto Orgánico y Reglamento Interno', descripcion: 'Ambos firmados por la Directiva. Debe cumplir los 17 puntos del Art. 19 Par. III (LD N° 166).', baseLegal: 'Art. 15 inc. 5 y Art. 19 Par. III — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20, checklistItems: CHECKLIST_ESTATUTO_ART19_PAR_III },
      { etapa: EtapaRequisito.ETAPA_2, orden: 6, nombre: 'Acta de Aprobación del Estatuto y Reglamento Interno (original)', descripcion: 'Firmada por el Directorio y todos los afiliados.', baseLegal: 'Art. 15 inc. 6 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 7, nombre: 'Certificación de vida orgánica (original)', descripcion: 'Emitida por el ente matriz en original.', baseLegal: 'Art. 15 inc. 7 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 8, nombre: 'Resolución u Ordenanza Municipal (original o copia legalizada)', descripcion: 'Que reconozca la existencia de la Comunidad (modificado por LD N° 166).', baseLegal: 'Art. 15 inc. 8 — LD N° 133 (mod. LD N° 166)', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 9, nombre: 'Documentación digital en CD / Formato Word', descripcion: 'Respaldo editable de la documentación.', baseLegal: 'Art. 15 inc. 9 — LD N° 133', esObligatorio: true, formatosPermitidos: ['DOCX', 'DOC', 'PDF'], maxTamanioMb: 20 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 10, nombre: 'Nómina de mínimo 20 afiliados e informe de inspección ocular', descripcion: 'Requisito incorporado por la LD N° 166 para comunidades nuevas: mínimo 20 afiliados verificados por inspección ocular.', baseLegal: 'Art. 15 inc. 10 — incorporado por LD N° 166 Art. 3.I', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 15 },
    ],
  },
  {
    codigo: 'OTORG-FEDERACION',
    nombre: 'Otorgación — Federaciones y Organizaciones sin Fines de Lucro',
    descripcion: 'Incorporado por el Artículo 15 bis de la Ley Departamental N° 166. Requiere mínimo 5 asociaciones con personalidad jurídica.',
    categoria: 'OTORGACION',
    ambito: 'ENTIDAD_CIVIL',
    baseLegal: 'Art. 15 bis — incorporado por LD N° 166 Art. 3.II',
    requiereAprobacionNombre: true,
    esExentoArancel: false,
    orden: 5,
    requisitos: [
      { etapa: EtapaRequisito.ETAPA_2, orden: 1, nombre: 'Nota o memorial de solicitud al Gobernador', descripcion: 'Firmada por la autoridad debidamente acreditada.', baseLegal: 'Art. 15 bis inc. 1 — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 2, nombre: 'Certificado original de aprobación de Nombre', descripcion: 'Emitido en la Etapa 1.', baseLegal: 'Art. 15 bis inc. 2 — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 3, nombre: 'Poder especial del representante legal', descripcion: 'Otorgado por el directorio en pleno con inserción del acta de elección y posesión.', baseLegal: 'Art. 15 bis inc. 3 — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 4, nombre: 'Acta de fundación', descripcion: 'Identificando domicilio legal, nombre completo, profesión/ocupación, domicilio y CI de los fundadores.', baseLegal: 'Art. 15 bis inc. 4 — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 5, nombre: 'Acta de elección y posesión del directorio', descripcion: 'Firmada por Directorio y representantes de las asociaciones pertenecientes, con tiempo de gestión.', baseLegal: 'Art. 15 bis inc. 5 — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 6, nombre: 'Actas de decisión voluntaria de participación', descripcion: 'Debidamente firmadas por el Directorio de cada asociación integrante.', baseLegal: 'Art. 15 bis inc. 6 — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 7, nombre: 'Estatuto Orgánico y Reglamento Interno impreso', descripcion: 'Con nombre y firma de los miembros del directorio y firma del abogado.', baseLegal: 'Art. 15 bis inc. 7 y Art. 19 Par. I — LD N° 133/166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20, checklistItems: CHECKLIST_ESTATUTO_ART19_PAR_I },
      { etapa: EtapaRequisito.ETAPA_2, orden: 8, nombre: 'Acta de aprobación de Estatuto y Reglamento Interno', descripcion: 'Firmada por el Directorio y representantes de las asociaciones integrantes.', baseLegal: 'Art. 15 bis inc. 8 — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 9, nombre: 'Personalidades Jurídicas de mínimo 5 asociaciones', descripcion: 'Fotocopia legalizada de Testimonio y/o RAD de no menos de cinco (5) asociaciones fundadoras.', baseLegal: 'Art. 15 bis inc. 9 — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 25 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 10, nombre: 'Lista o nómina de representantes de cada asociación', descripcion: 'Nómina oficial de delegados acreditados.', baseLegal: 'Art. 15 bis inc. 10 — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 11, nombre: 'CD con transcripción en formato Word', descripcion: 'Actas, estatuto orgánico, reglamento interno y lista de asociados en Word.', baseLegal: 'Art. 15 bis inc. 11 — LD N° 166', esObligatorio: true, formatosPermitidos: ['DOCX', 'DOC', 'PDF'], maxTamanioMb: 20 },
    ],
  },
  {
    codigo: 'OTORG-JUNTA-VECINAL',
    nombre: 'Otorgación — Urbanizaciones y Juntas Vecinales',
    descripcion: 'Otorgación de personalidad jurídica para urbanizaciones y juntas vecinales con planimetría aprobada.',
    categoria: 'OTORGACION',
    ambito: 'ORGANIZACION_SOCIAL',
    baseLegal: 'Art. 16 LD N° 133 (mod. LD N° 166 Art. 2.V)',
    requiereAprobacionNombre: false,
    esExentoArancel: true,
    orden: 6,
    requisitos: [
      { etapa: EtapaRequisito.ETAPA_2, orden: 1, nombre: 'Nota o memorial de solicitud al Gobernador', descripcion: 'Firmada por el Directorio de la Junta Vecinal.', baseLegal: 'Art. 16 inc. 1 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 2, nombre: 'Acta de fundación legalizada', descripcion: 'Legalizada por el presidente de la Junta de Vecinos.', baseLegal: 'Art. 16 inc. 2 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 3, nombre: 'Acta de Elección y Posesión legalizada', descripcion: 'Legalizada por el presidente de la Junta de Vecinos.', baseLegal: 'Art. 16 inc. 3 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 4, nombre: 'Estatuto Orgánico y Reglamento Interno (original)', descripcion: 'Firmado por el Directorio. Cumplir contenido mínimo Art. 19 Par. III (LD N° 166).', baseLegal: 'Art. 16 inc. 4 y Art. 19 Par. III — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20, checklistItems: CHECKLIST_ESTATUTO_ART19_PAR_III },
      { etapa: EtapaRequisito.ETAPA_2, orden: 5, nombre: 'Acta de Aprobación del Estatuto y Reglamento Interno', descripcion: 'Firmada por el Directorio.', baseLegal: 'Art. 16 inc. 5 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 6, nombre: 'Certificación de vida orgánica (FEJUVE / ente matriz)', descripcion: 'Emitida por la FEJUVE o ente matriz correspondiente.', baseLegal: 'Art. 16 inc. 6 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 7, nombre: 'Resolución u Ordenanza Municipal legalizada', descripcion: 'Que apruebe la Planimetría y/o reconozca a la Urbanización o Junta Vecinal (modificado por LD N° 166).', baseLegal: 'Art. 16 inc. 7 — LD N° 133 (mod. LD N° 166)', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 8, nombre: 'Planimetría aprobada o plano visado', descripcion: 'Fotocopia legalizada.', baseLegal: 'Art. 16 inc. 8 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 20 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 9, nombre: 'Lista de afiliados firmada', descripcion: 'Especificando nombres y apellidos.', baseLegal: 'Art. 16 inc. 9 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 10, nombre: 'Fotocopias de CI y credenciales del directorio', descripcion: 'Cédulas de identidad y credenciales vigentes.', baseLegal: 'Art. 16 inc. 10 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 11, nombre: 'Documentación digital en CD / Formato Word', descripcion: 'Respaldo editable de actas, estatuto y reglamento.', baseLegal: 'Art. 16 inc. 11 — LD N° 133', esObligatorio: true, formatosPermitidos: ['DOCX', 'DOC', 'PDF'], maxTamanioMb: 20 },
    ],
  },
  {
    codigo: 'OTORG-CENTRAL-SIND',
    nombre: 'Otorgación — Subcentrales, Centrales Agrarias, Markas, Ayllus y Sindicatos Agrarios',
    descripcion: 'Organizaciones territoriales matrices. Incluye explícitamente a los Sindicatos Agrarios (mod. LD N° 166 Art. 2.VI).',
    categoria: 'OTORGACION',
    ambito: 'ORGANIZACION_SOCIAL',
    baseLegal: 'Art. 17 LD N° 133 (mod. LD N° 166 Art. 2.VI)',
    requiereAprobacionNombre: false,
    esExentoArancel: true,
    orden: 7,
    requisitos: [
      { etapa: EtapaRequisito.ETAPA_2, orden: 1, nombre: 'Nota o memorial de solicitud al Gobernador', descripcion: 'Firmada por el Directorio.', baseLegal: 'Art. 17 inc. 1 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 2, nombre: 'Acta de Fundación legalizada', descripcion: 'Con nombres de comunidades, subcentrales, centrales y sindicatos agrarios; legalizada por autoridad de la Central o Ejecutivo.', baseLegal: 'Art. 17 inc. 2 — LD N° 133 (mod. LD N° 166)', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 3, nombre: 'Acta de Elección y Posesión legalizada', descripcion: 'Fotocopia legalizada por la Central o el Ejecutivo.', baseLegal: 'Art. 17 inc. 3 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 4, nombre: 'Estatuto Orgánico y Reglamento Interno (original)', descripcion: 'Firmados por la Directiva. Cumplir contenido mínimo Art. 19 Par. III (LD N° 166).', baseLegal: 'Art. 17 inc. 4 y Art. 19 Par. III — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20, checklistItems: CHECKLIST_ESTATUTO_ART19_PAR_III },
      { etapa: EtapaRequisito.ETAPA_2, orden: 5, nombre: 'Acta de Aprobación de Estatuto y Reglamento', descripcion: 'Firmada por el Directorio y directorios de comunidades, subcentrales, centrales o sindicatos agrarios afiliados (legalizada).', baseLegal: 'Art. 17 inc. 5 — LD N° 133 (mod. LD N° 166)', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 6, nombre: 'Certificación de Vida Orgánica (original)', descripcion: 'Emitida por el ente matriz en original.', baseLegal: 'Art. 17 inc. 6 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 7, nombre: 'Lista de dirigentes afiliados', descripcion: 'Comunidades, subcentrales, centrales y sindicatos agrarios afiliados.', baseLegal: 'Art. 17 inc. 7 — LD N° 133 (mod. LD N° 166)', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 8, nombre: 'Fotocopias simples de Cédulas de Identidad vigentes', descripcion: 'Del directorio y representantes.', baseLegal: 'Art. 17 inc. 8 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 9, nombre: 'Fotocopias de credenciales del directorio', descripcion: 'Credenciales vigentes emitidas por ente matriz.', baseLegal: 'Art. 17 inc. 9 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 10, nombre: 'Documentación digital en CD / Formato Word', descripcion: 'Transcripción editable en formato Word.', baseLegal: 'Art. 17 inc. 10 — LD N° 133', esObligatorio: true, formatosPermitidos: ['DOCX', 'DOC', 'PDF'], maxTamanioMb: 20 },
    ],
  },
  {
    codigo: 'MOD-ENTIDAD-CIVIL',
    nombre: 'Actualización, Modificación o Cambio de Nombre — Entidades Civiles',
    descripcion: 'Reforma de Estatuto/Reglamento, cambio de denominación (requiere Etapa 1) o actualización de certificado de Estado Plurinacional a Departamental.',
    categoria: 'MODIFICACION_ACTUALIZACION',
    ambito: 'ENTIDAD_CIVIL',
    baseLegal: 'Art. 14 LD N° 133',
    requiereAprobacionNombre: false,
    esExentoArancel: false,
    orden: 8,
    requisitos: [
      { etapa: EtapaRequisito.ETAPA_2, orden: 1, nombre: 'Nota o memorial de solicitud al Gobernador', descripcion: 'Firmada por el Directorio o apoderado.', baseLegal: 'Art. 14 inc. 1 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 2, nombre: 'Certificado de aprobación de nombre (solo cambio de nombre)', descripcion: 'Obligatorio únicamente cuando se modifica la denominación de la entidad.', baseLegal: 'Art. 14 inc. 2 — LD N° 133', esObligatorio: false, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 3, nombre: 'Poder especial otorgado por el Directorio en pleno', descripcion: 'Con transcripción del Acta de Elección y Posesión del Directorio vigente.', baseLegal: 'Art. 14 inc. 3 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 4, nombre: 'Acta de decisión de modificar Estatuto/Reglamento o Nombre', descripcion: 'Aprobada por la Asamblea de Asociados conforme a sus estatutos.', baseLegal: 'Art. 14 inc. 4 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 5, nombre: 'Original o copia legalizada de la Resolución anterior', descripcion: 'Resolución Prefectural/Departamental de reconocimiento anterior.', baseLegal: 'Art. 14 inc. 5 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 6, nombre: 'Estatuto Orgánico y Reglamento Interno modificado', descripcion: 'Con firma del Directorio y abogado. Cumplir Art. 19 Par. I.', baseLegal: 'Art. 14 inc. 6 y Art. 19 Par. I — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20, checklistItems: CHECKLIST_ESTATUTO_ART19_PAR_I },
      { etapa: EtapaRequisito.ETAPA_2, orden: 7, nombre: 'Acta de aprobación aclarando modificaciones realizadas', descripcion: 'Firmada por Directorio y asociados detallando artículos modificados.', baseLegal: 'Art. 14 inc. 7 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 8, nombre: 'Lista de asociados y fotocopias de CI vigentes', descripcion: 'Vigentes y firmadas.', baseLegal: 'Art. 14 inc. 8 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 9, nombre: 'Documentación digital en CD / Formato Word', descripcion: 'Respaldo digital editable.', baseLegal: 'Art. 14 inc. 9 — LD N° 133', esObligatorio: true, formatosPermitidos: ['DOCX', 'DOC', 'PDF'], maxTamanioMb: 20 },
    ],
  },
  {
    codigo: 'MOD-ORG-SOCIAL',
    nombre: 'Actualización, Modificación, Cambio de Nombre o Jurisdicción — Org. Sociales',
    descripcion: 'Para Federaciones, Centrales, Subcentrales, Comunidades, Juntas Vecinales, Markas, Ayllus y otros.',
    categoria: 'MODIFICACION_ACTUALIZACION',
    ambito: 'ORGANIZACION_SOCIAL',
    baseLegal: 'Art. 18 LD N° 133',
    requiereAprobacionNombre: false,
    esExentoArancel: true,
    orden: 9,
    requisitos: [
      { etapa: EtapaRequisito.ETAPA_2, orden: 1, nombre: 'Nota o memorial dirigido al Gobernador', descripcion: 'Firmado por el Directorio.', baseLegal: 'Art. 18 inc. 1 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 2, nombre: 'Acta de elección y Posesión del Directorio', descripcion: 'Firmada por el Directorio.', baseLegal: 'Art. 18 inc. 2 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 3, nombre: 'Acta de decisión de modificación / cambio de jurisdicción', descripcion: 'Aprobada en asamblea general y firmada por el Directorio.', baseLegal: 'Art. 18 inc. 3 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 4, nombre: 'Original o copia de reconocimiento anterior (+ declaración jurada si es simple)', descripcion: 'Reconocimiento de personalidad jurídica anterior.', baseLegal: 'Art. 18 inc. 4 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 5, nombre: 'Estatuto Orgánico y Reglamento Interno modificado', descripcion: 'Original firmado por el Directorio. Cumplir Art. 19 Par. III LD N° 166.', baseLegal: 'Art. 18 inc. 5 y Art. 19 Par. III — LD N° 166', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 20, checklistItems: CHECKLIST_ESTATUTO_ART19_PAR_III },
      { etapa: EtapaRequisito.ETAPA_2, orden: 6, nombre: 'Acta de aprobación aclarando las modificaciones realizadas', descripcion: 'Firmada por el Directorio.', baseLegal: 'Art. 18 inc. 6 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 7, nombre: 'Lista de afiliados (fotocopia simple)', descripcion: 'Nómina actualizada de la organización.', baseLegal: 'Art. 18 inc. 7 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF'], maxTamanioMb: 10 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 8, nombre: 'Fotocopias de Cédulas de Identidad vigentes', descripcion: 'Del directorio y afiliados.', baseLegal: 'Art. 18 inc. 8 — LD N° 133', esObligatorio: true, formatosPermitidos: ['PDF', 'JPG', 'PNG'], maxTamanioMb: 15 },
      { etapa: EtapaRequisito.ETAPA_2, orden: 9, nombre: 'Documentación digital en CD / Formato Word', descripcion: 'Transcripción digital editable.', baseLegal: 'Art. 18 inc. 9 — LD N° 133', esObligatorio: true, formatosPermitidos: ['DOCX', 'DOC', 'PDF'], maxTamanioMb: 20 },
    ],
  },
];
