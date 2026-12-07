import type { TFunction } from 'i18next';

import type { DialReadings, Grade, Plane } from '../../engine';
import type { Machine, Phase } from '../../storage/repository';
import { computeAlignment } from '../alignment/compute';
import type { ParsedForm } from '../alignment/form';
import { GRADE_COLOR, type Formatter } from '../units/format';

export type ReportData = {
  machine: Machine;
  measurement: ParsedForm;
  saved?: { createdAt: string; phase: Phase };
  technician: string;
  notes: string;
  /** Data di generazione del report, ISO. */
  generatedAt: string;
};

/** Pagina A4 a 72 punti per pollice, come richiesto da expo-print. */
export const A4 = { width: 595, height: 842 };

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const CLOCK: (keyof DialReadings)[] = ['r12', 'r3', 'r6', 'r9'];
const PLANES: Plane[] = ['vertical', 'horizontal'];

/** Nome file leggibile: report-pompa-p-101-2026-12-07.pdf */
export function reportFileName(machineName: string, isoDate: string): string {
  const slug =
    machineName
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'macchina';
  return `report-${slug}-${isoDate.slice(0, 10)}.pdf`;
}

export function buildReportHtml(data: ReportData, fmt: Formatter, t: TFunction): string {
  const { machine, measurement, saved, technician, notes, generatedAt } = data;
  const { input, rpm } = measurement;
  const { result, evaluation, beyondTable } = computeAlignment(measurement);
  const tol = evaluation.tolerance;
  const e = escapeHtml;
  const rpmText = t('common.rpm', { rpm });

  const badge = (g: Grade) =>
    `<span class="badge" style="background:${GRADE_COLOR[g]}">${e(fmt.grade(g))}</span>`;

  const infoRows: [string, string][] = [
    [t('report.machine'), machine.name],
    ...(machine.type ? ([[t('report.type'), machine.type]] as [string, string][]) : []),
    [t('report.date'), saved ? fmt.dateTime(saved.createdAt) : '—'],
    [t('report.phase'), saved ? t(`phase.${saved.phase}`) : '—'],
    [t('report.method'), t('method.reverse_dial')],
    [t('report.speed'), rpmText],
    [t('report.technician'), technician.trim() || '—'],
  ];

  const geometryRows: [string, number][] = [
    [t('alignment.couplingToA'), input.couplingToA],
    [t('alignment.couplingToB'), input.couplingToB],
    [t('alignment.couplingToFrontFeet'), input.geometry.couplingToFrontFeet],
    [t('alignment.frontToRearFeet'), input.geometry.frontToRearFeet],
  ];

  const dialRow = (name: string, d: DialReadings, sag: number | undefined) =>
    `<tr><th>${e(name)}</th>${CLOCK.map((k) => `<td>${e(fmt.reading(d[k]))}</td>`).join('')}<td>${
      sag ? e(fmt.reading(sag)) : '—'
    }</td></tr>`;

  const warnings = [
    ...result.validity
      .filter((v) => !v.ok)
      .map((v) => t('pdf.invalidDial', { dial: v.dial, value: fmt.readingAbs(v.discrepancy) })),
    ...(beyondTable ? [t('pdf.beyondTable', { rpm: tol.rpm })] : []),
  ];

  return `<!DOCTYPE html>
<html lang="${fmt.language}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  @page { size: A4; margin: 18mm 16mm; }
  body { font-family: -apple-system, Helvetica, Arial, sans-serif; color: #222; font-size: 11pt; }
  h1 { font-size: 18pt; margin: 0 0 2pt; }
  h2 { font-size: 12.5pt; margin: 16pt 0 6pt; border-bottom: 1px solid #ccc; padding-bottom: 2pt; }
  .sub { color: #666; margin-bottom: 10pt; }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: 3pt 6pt; border-bottom: 1px solid #eee; vertical-align: top; }
  th { font-weight: 600; color: #444; }
  td.num, .readings td { text-align: right; font-variant-numeric: tabular-nums; }
  .readings th:not(:first-child) { text-align: right; }
  .overall { border: 2pt solid; border-radius: 6pt; padding: 8pt 10pt; margin-top: 12pt; }
  .overall .value { font-size: 16pt; font-weight: 700; }
  .badge { color: #fff; border-radius: 8pt; padding: 1pt 6pt; font-size: 9pt; }
  .warn { background: #FDECEA; color: #8A1C1C; padding: 6pt 8pt; border-radius: 4pt; margin-top: 6pt; }
  .notes { white-space: pre-wrap; }
  .small { font-size: 8.5pt; color: #666; }
  .sign { margin-top: 28pt; display: flex; gap: 30pt; }
  .sign div { flex: 1; border-top: 1px solid #999; padding-top: 3pt; font-size: 9pt; color: #666; }
  .plane { page-break-inside: avoid; }
  .results td:first-child { width: 38%; }
  .results td.num { width: 28%; }
</style>
</head>
<body>
  <h1>${e(t('pdf.title'))}</h1>
  <div class="sub">${e(t('pdf.generated', { date: fmt.dateTime(generatedAt) }))}</div>

  <table>${infoRows.map(([k, v]) => `<tr><th>${e(k)}</th><td>${e(v)}</td></tr>`).join('')}</table>

  <div class="overall" style="border-color:${GRADE_COLOR[evaluation.overall]}">
    <div>${e(t('report.outcome'))} · ${e(rpmText)}</div>
    <div class="value" style="color:${GRADE_COLOR[evaluation.overall]}">${e(fmt.grade(evaluation.overall))}</div>
  </div>
  ${warnings.map((w) => `<div class="warn">${e(w)}</div>`).join('')}

  <h2>${e(t('pdf.results'))}</h2>
  <table class="results">
  ${PLANES.map((plane) => {
    const r = result[plane];
    const ev = evaluation[plane];
    const feet = plane === 'vertical' ? fmt.shim : fmt.move;
    return `<tbody class="plane">
      <tr><th colspan="3">${e(t(`plane.${plane}`))}</th></tr>
      <tr><td>${e(t('results.offset'))}</td><td class="num">${e(fmt.reading(r.offset))}</td><td>${badge(ev.offset)}</td></tr>
      <tr><td>${e(t('results.angularity'))}</td><td class="num">${e(fmt.angularity(r.angularityPer100))}</td><td>${badge(ev.angularity)}</td></tr>
      <tr><td>${e(t('pdf.frontFeet'))}</td><td colspan="2">${e(feet(r.feet.front))}</td></tr>
      <tr><td>${e(t('pdf.rearFeet'))}</td><td colspan="2">${e(feet(r.feet.rear))}</td></tr>
    </tbody>`;
  }).join('')}
  </table>

  <h2>${e(t('pdf.measurements'))}</h2>
  <table>${geometryRows.map(([k, v]) => `<tr><th>${e(k)}</th><td class="num">${e(fmt.distance(v))}</td></tr>`).join('')}</table>
  <table class="readings" style="margin-top:8pt">
    <tr><th>${e(t('pdf.dial'))}</th>${CLOCK.map((k) => `<th>${e(t(`alignment.clock.${k}`))}</th>`).join('')}<th>${e(t('pdf.sag'))}</th></tr>
    ${dialRow(t('pdf.dialA'), input.dialA, input.sagA)}
    ${dialRow(t('pdf.dialB'), input.dialB, input.sagB)}
  </table>
  <p class="small">${e(t('pdf.convention'))}</p>

  <h2>${e(t('pdf.tolerances'))}</h2>
  <p>${e(
    t('pdf.toleranceText', {
      rpm: tol.rpm,
      offEx: fmt.readingAbs(tol.offsetExcellent),
      offAcc: fmt.readingAbs(tol.offsetAcceptable),
      angEx: fmt.angularity(tol.angularityExcellent, false),
      angAcc: fmt.angularity(tol.angularityAcceptable, false),
    }),
  )}</p>

  ${notes.trim() ? `<h2>${e(t('pdf.notes'))}</h2><p class="notes">${e(notes.trim())}</p>` : ''}

  <div class="sign"><div>${e(t('pdf.signTechnician'))}</div><div>${e(t('pdf.signManager'))}</div></div>
</body>
</html>`;
}
