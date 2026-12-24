import * as fs from 'fs/promises';
import * as path from 'path';

function escapePdfText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxLen = 78): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= maxLen) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generarPdfDemo(
  fileName: string,
  meta: {
    titulo: string;
    subtitulo: string;
    codigo: string;
    entidad: string;
    baseLegal: string;
    cuerpo: string[];
    notaPie?: string;
  },
): Promise<{ ruta: string; bytes: number }> {
  const dir = path.join(process.cwd(), 'uploads', 'seed');
  await fs.mkdir(dir, { recursive: true });
  const ruta = path.join(dir, fileName);

  const ops: string[] = [];

  // Encabezado carmesí institucional
  ops.push('0.498 0.114 0.114 rg');
  ops.push('0 725 595 117 re f');
  // Franja dorada
  ops.push('0.706 0.325 0.035 rg');
  ops.push('0 718 595 7 re f');

  // Fondo papel cálido sutil
  ops.push('0.980 0.973 0.961 rg');
  ops.push('28 40 539 658 re f');
  ops.push('0.85 0.80 0.74 RG 0.8 w');
  ops.push('28 40 539 658 re S');

  // Texto encabezado
  ops.push('1 1 1 rg');
  ops.push('BT /F2 10 Tf 40 812 Td (GOBIERNO AUTONOMO DEPARTAMENTAL DE LA PAZ) Tj ET');
  ops.push('BT /F1 9 Tf 40 795 Td (Unidad Especial de Personerias Juridicas - Secretaria de Asuntos Juridicos) Tj ET');
  ops.push(`BT /F2 15 Tf 40 764 Td (${escapePdfText(meta.titulo).slice(0, 56)}) Tj ET`);
  ops.push(`BT /F1 10 Tf 40 742 Td (${escapePdfText(meta.subtitulo).slice(0, 82)}) Tj ET`);

  // Bloque metadatos
  ops.push('0.945 0.922 0.890 rg');
  ops.push('44 612 507 66 re f');
  ops.push('0.706 0.325 0.035 RG 1.2 w');
  ops.push('44 612 4 66 re f');
  ops.push('0.11 0.10 0.09 rg');
  ops.push(`BT /F2 10 Tf 58 656 Td (Expediente: ${escapePdfText(meta.codigo)}) Tj ET`);
  ops.push(`BT /F1 10 Tf 58 640 Td (Entidad: ${escapePdfText(meta.entidad).slice(0, 68)}) Tj ET`);
  ops.push(`BT /F1 9 Tf 58 624 Td (Base Legal: ${escapePdfText(meta.baseLegal).slice(0, 72)}) Tj ET`);

  // Cuerpo
  let y = 578;
  ops.push('0.15 0.14 0.13 rg');
  for (const parrafo of meta.cuerpo) {
    const lines = wrapLines(parrafo, 78);
    for (const line of lines) {
      if (y < 110) break;
      ops.push(`BT /F1 10.5 Tf 48 ${y} Td (${escapePdfText(line)}) Tj ET`);
      y -= 16;
    }
    y -= 10;
  }

  // Bloque de firma referencial
  ops.push('0.45 0.40 0.36 RG 0.7 w');
  ops.push('100 130 m 265 130 l S');
  ops.push('330 130 m 495 130 l S');
  ops.push('0.25 0.22 0.20 rg');
  ops.push('BT /F1 8.5 Tf 122 116 Td (Firma Representante / Directorio) Tj ET');
  ops.push('BT /F1 8.5 Tf 356 116 Td (Sello y Firma Autoridad / Notaria) Tj ET');

  // Pie de página
  ops.push('0.498 0.114 0.114 rg');
  ops.push('44 68 507 1 re f');
  ops.push('0.42 0.38 0.35 rg');
  const pie = meta.notaPie ?? 'Unidad Especial de Personerias Juridicas - Gobierno Autonomo Departamental de La Paz';
  ops.push(`BT /F1 8 Tf 44 54 Td (${escapePdfText(pie).slice(0, 96)}) Tj ET`);

  const stream = ops.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj',
    `6 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}\nendstream\nendobj`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  const buf = Buffer.from(pdf, 'utf8');
  await fs.writeFile(ruta, buf);
  return { ruta, bytes: buf.length };
}
