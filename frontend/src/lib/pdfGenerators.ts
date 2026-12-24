import { Tramite } from '@/src/types';
import { formatDate } from './roles';

async function createBaseDoc(titulo: string, subtitulo: string, codigo: string) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'letter', orientation: 'portrait' });

  // Encabezado carmesí institucional
  doc.setFillColor(127, 29, 29);
  doc.rect(0, 0, 216, 36, 'F');
  doc.setFillColor(180, 83, 9);
  doc.rect(0, 36, 216, 2.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('GOBIERNO AUTÓNOMO DEPARTAMENTAL DE LA PAZ', 16, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Secretaría Departamental de Asuntos Jurídicos · Unidad Especial de Personerías Jurídicas', 16, 17);

  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.text(titulo, 16, 27);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(subtitulo, 16, 32.5);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(codigo, 200, 12, { align: 'right' });

  // Bloque datos generales
  doc.setTextColor(28, 25, 23);
  doc.setFillColor(245, 240, 232);
  doc.rect(16, 46, 184, 22, 'F');
  doc.setFillColor(180, 83, 9);
  doc.rect(16, 46, 2, 22, 'F');

  return doc;
}

function drawFooter(doc: import('jspdf').jsPDF, nota: string) {
  doc.setDrawColor(127, 29, 29);
  doc.setLineWidth(0.4);
  doc.line(16, 262, 200, 262);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 113, 108);
  doc.text(nota, 16, 267);
  doc.text(`Generado: ${new Date().toLocaleDateString('es-BO')}`, 200, 267, { align: 'right' });
}

export async function generarHojaRutaPDF(t: Tramite) {
  const doc = await createBaseDoc(
    'HOJA DE RUTA INTERNA',
    'Recepción y Aprobación de Nombre',
    t.hojaRutaInterna ?? t.codigoTramite,
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Entidad: ${t.denominacionEntidad}`, 22, 54);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Código Trámite: ${t.codigoTramite}   ·   Hoja de Ruta: ${t.hojaRutaInterna ?? 'Pendiente'}`, 22, 60);
  doc.text(`Municipio / Provincia: ${t.municipio}, ${t.provincia}   ·   Fecha inicio: ${formatDate(t.fechaInicio)}`, 22, 65);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('DERIVACIONES INTERNAS', 16, 80);

  const pasos = [
    ['1. Secretaría', 'Recepción de documentación y generación de Hoja de Ruta Interna', 'Completado'],
    ['2. Jefa de Unidad', 'Sello y derivación al Encargado de Aprobación de Nombre', ''],
    ['3. Encargado de Aprobación', 'Revisión de nombre y rubro (Art. 10 LD 133/166) — Hoja de Reserva', ''],
    ['4. Caja', 'Pago de arancel por aprobación de nombre: 75 Bs', ''],
    ['5. Encargado de Aprobación', 'Emisión del Certificado de Aprobación de Nombre', ''],
  ];

  let y = 88;
  pasos.forEach(([area, desc, estado]) => {
    doc.setDrawColor(229, 221, 210);
    doc.rect(16, y, 184, 16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(area, 20, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(desc, 20, y + 12);
    if (estado) {
      doc.setTextColor(22, 101, 52);
      doc.setFont('helvetica', 'bold');
      doc.text(estado, 195, y + 9, { align: 'right' });
      doc.setTextColor(28, 25, 23);
    }
    y += 19;
  });

  drawFooter(doc, 'Unidad Especial de Personerías Jurídicas — Documento oficial de control interno');
  doc.save(`Hoja_Ruta_${t.codigoTramite}.pdf`);
}

export async function generarHojaReservaPDF(t: Tramite) {
  const doc = await createBaseDoc(
    'HOJA DE RESERVA DE NOMBRE',
    'Autorización para pago de arancel en Caja (Bs 75)',
    t.codigoHojaReserva ?? t.codigoTramite,
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Denominación Reservada: ${t.denominacionEntidad}`, 22, 54);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Código Reserva: ${t.codigoHojaReserva ?? '—'}   ·   Sigla: ${t.sigla ?? 'N/A'}`, 22, 60);
  doc.text(`Rubro Art. 10: ${t.rubroNombre?.nombre ?? 'Entidad civil'}`, 22, 65);

  doc.setFont('times', 'normal');
  doc.setFontSize(11);
  const texto = doc.splitTextToSize(
    `Por la presente se hace constar que la denominación "${t.denominacionEntidad}" ha sido revisada por el Encargado de Aprobación de Nombre conforme al Artículo 10 de la Ley Departamental N° 133 (y reformas de la Ley Departamental N° 166), encontrándose disponible y conforme. El solicitante deberá acudir a Caja con esta Hoja de Reserva para cancelar el arancel correspondiente de Bs 75.- (Setenta y cinco 00/100 Bolivianos) y entregar la boleta de pago para la emisión del Certificado de Aprobación de Nombre.`,
    176,
  );
  doc.text(texto, 16, 86);

  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(180, 83, 9);
  doc.rect(16, 128, 184, 24, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(146, 64, 14);
  doc.text('ARANCEL A CANCELAR EN CAJA: Bs 75,00', 108, 138, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Nota: Caja es únicamente punto de cobro y no interviene en decisiones del trámite.', 108, 145, { align: 'center' });

  drawFooter(doc, 'Unidad Especial de Personerías Jurídicas — GADLP · La Paz, Bolivia');
  doc.save(`Hoja_Reserva_${t.codigoTramite}.pdf`);
}

export async function generarCertificadoNombrePDF(t: Tramite) {
  const doc = await createBaseDoc(
    'CERTIFICADO DE APROBACIÓN DE NOMBRE',
    'Habilita la presentación de carpeta de personalidad jurídica',
    t.codigoCertificadoNombre ?? t.codigoTramite,
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Entidad Aprobada: ${t.denominacionEntidad}`, 22, 54);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`N° Certificado: ${t.codigoCertificadoNombre ?? '—'}   ·   Fecha aprobación: ${formatDate(t.fechaAprobacionNombre)}`, 22, 60);
  doc.text(`Municipio / Provincia: ${t.municipio}, ${t.provincia}`, 22, 65);

  doc.setFont('times', 'normal');
  doc.setFontSize(11.5);
  const body = doc.splitTextToSize(
    `La Unidad Especial de Personerías Jurídicas del Gobierno Autónomo Departamental de La Paz CERTIFICA que, habiéndose verificado el cumplimiento de los requisitos del Artículo 10 de la Ley Departamental N° 133 (modificada por la Ley Departamental N° 166) y el pago del arancel de Bs 75.- en Caja, se APRUEBA la denominación:\n\n"${t.denominacionEntidad.toUpperCase()}"\n\nEl presente certificado habilita al interesado a presentar su carpeta completa de Otorgación o Modificación y cancelar el arancel de Bs 165.- en Caja.`,
    174,
  );
  doc.text(body, 20, 90);

  doc.setDrawColor(127, 29, 29);
  doc.setLineWidth(0.5);
  doc.line(70, 195, 146, 195);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Encargado de Aprobación de Nombre', 108, 201, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Unidad Especial de Personerías Jurídicas — GADLP', 108, 206, { align: 'center' });

  drawFooter(doc, 'Conserve el original para adjuntarlo en la carpeta física de solicitud');
  doc.save(`Certificado_Nombre_${t.codigoTramite}.pdf`);
}

export async function generarFichaObservacionPDF(t: Tramite) {
  const doc = await createBaseDoc(
    'FICHA / HOJA DE OBSERVACIÓN',
    'Subsanación de Observaciones',
    t.codigoTramite,
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Entidad: ${t.denominacionEntidad}`, 22, 54);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Trámite: ${t.tipoTramite?.nombre ?? '—'}`, 22, 60);
  doc.text(`Técnico asignado: ${t.tecnico ? `${t.tecnico.nombre} ${t.tecnico.apellido}` : '—'}`, 22, 65);

  const observados = (t.documentos ?? []).filter((d) => d.estado === 'OBSERVADO');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`REQUISITOS OBSERVADOS (${observados.length})`, 16, 80);

  let y = 88;
  observados.forEach((d, i) => {
    if (y > 235) {
      doc.addPage();
      y = 24;
    }
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(239, 195, 188);
    const obsLines = doc.splitTextToSize(d.observacionRevisor ?? 'Sin detalle.', 172);
    const boxH = Math.max(22, 14 + obsLines.length * 4.5);
    doc.rect(16, y, 184, boxH, 'FD');

    doc.setTextColor(127, 29, 29);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`${i + 1}. ${d.tituloDocumento}`, 20, y + 6);
    doc.setTextColor(87, 83, 78);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(`Base legal: ${d.requisito?.baseLegal ?? 'LD 133 / LD 166'}`, 20, y + 10.5);
    doc.setTextColor(28, 25, 23);
    doc.setFontSize(9);
    doc.text(obsLines, 20, y + 16);
    y += boxH + 4;
  });

  if (y < 238) {
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(180, 83, 9);
    doc.rect(16, y + 4, 184, 18, 'FD');
    doc.setTextColor(146, 64, 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Siguiente paso (Subsanación):', 20, y + 11);
    doc.setFont('helvetica', 'normal');
    doc.text('Presente Nota de Subsanación y respaldos corregidos. Una vez verificados, pague Bs 20 en Caja.', 20, y + 17);
  }

  drawFooter(doc, 'Plazo de subsanación referencial según Art. 26 de la Ley Departamental N° 133');
  doc.save(`Ficha_Observacion_${t.codigoTramite}.pdf`);
}

export async function generarResolucionPDF(t: Tramite) {
  const doc = await createBaseDoc(
    'RESOLUCIÓN ADMINISTRATIVA DEPARTAMENTAL',
    'Otorgación / Modificación de Personalidad Jurídica',
    t.numeroResolucion ?? t.codigoTramite,
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(`Resolución N°: ${t.numeroResolucion ?? 'PROYECTO'}`, 22, 54);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Informe Técnico: ${t.informeTecnicoNumero ?? '—'}   ·   Certificado: ${t.certificadoNumero ?? '—'}`, 22, 60);
  doc.text(`Entidad: ${t.denominacionEntidad} (${t.municipio}, ${t.provincia})`, 22, 65);

  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text('VISTOS Y CONSIDERANDO:', 16, 82);
  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  const vistos = doc.splitTextToSize(
    `Que, revisado el expediente ${t.codigoTramite} correspondiente a "${t.denominacionEntidad}", el Informe Técnico ${t.informeTecnicoNumero ?? 'S/N'} concluye que: ${t.informeTecnicoResumen ?? 'se cumple con los requisitos previstos en las Leyes Departamentales N° 133 y N° 166.'}`,
    178,
  );
  doc.text(vistos, 16, 90);

  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text('POR TANTO:', 16, 120);
  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  const resLines = doc.splitTextToSize(
    t.resolucionTexto ??
      `SE RESUELVE otorgar la Personalidad Jurídica a favor de "${t.denominacionEntidad}", disponiéndose su registro en el SIDEPEJ y su protocolización ante la Notaría de Gobierno del Departamento de La Paz.`,
    178,
  );
  doc.text(resLines, 16, 128);

  doc.setDrawColor(28, 25, 23);
  doc.line(30, 215, 95, 215);
  doc.line(120, 215, 185, 215);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Gobernador del Departamento de La Paz', 62.5, 221, { align: 'center' });
  doc.text('Notaría de Gobierno — Protocolización', 152.5, 221, { align: 'center' });

  drawFooter(doc, `Fecha de Resolución: ${formatDate(t.fechaResolucion)} · GADLP — Unidad Especial de Personerías Jurídicas`);
  doc.save(`Resolucion_${(t.numeroResolucion ?? t.codigoTramite).replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`);
}
