import type { DialReadings, Plane } from '../../engine';
import { computeAlignment } from '../alignment/compute';
import type { ParsedForm } from '../alignment/form';
import { formatMm, formatPer100, GRADE_COLOR, GRADE_LABEL, moveText, shimText } from '../alignment/format';
import { formatDateTime, PHASE_LABEL } from '../../storage/labels';
import type { Machine, Phase } from '../../storage/repository';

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

const mm = (v: number) => formatMm(v);
const plain = (v: number) => mm(v).replace(/^\+/, '');

const CLOCK: (keyof DialReadings)[] = ['r12', 'r3', 'r6', 'r9'];

const PLANES: { plane: Plane; title: string; feet: (v: number) => string }[] = [
  { plane: 'vertical', title: 'Verticale', feet: shimText },
  { plane: 'horizontal', title: 'Orizzontale', feet: moveText },
];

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

export function buildReportHtml(data: ReportData): string {
  const { machine, measurement, saved, technician, notes, generatedAt } = data;
  const { input, rpm } = measurement;
  const { result, evaluation, beyondTable } = computeAlignment(measurement);
  const tol = evaluation.tolerance;
  const e = escapeHtml;

  const badge = (g: keyof typeof GRADE_LABEL) =>
    `<span class="badge" style="background:${GRADE_COLOR[g]}">${GRADE_LABEL[g]}</span>`;

  const infoRows: [string, string][] = [
    ['Macchina', machine.name],
    ...(machine.type ? ([['Tipo', machine.type]] as [string, string][]) : []),
    ['Data misura', saved ? formatDateTime(saved.createdAt) : '—'],
    ['Fase', saved ? PHASE_LABEL[saved.phase] : '—'],
    ['Metodo', 'Comparatori invertiti'],
    ['Velocità', `${rpm} giri/min`],
    ['Tecnico', technician.trim() || '—'],
  ];

  const geometryRows: [string, number][] = [
    ['Giunto → piano A', input.couplingToA],
    ['Giunto → piano B', input.couplingToB],
    ['Giunto → piedi anteriori', input.geometry.couplingToFrontFeet],
    ['Piedi anteriori → posteriori', input.geometry.frontToRearFeet],
  ];

  const dialRow = (name: string, d: DialReadings, sag: number | undefined) =>
    `<tr><th>${name}</th>${CLOCK.map((k) => `<td>${mm(d[k])}</td>`).join('')}<td>${
      sag ? mm(sag) : '—'
    }</td></tr>`;

  const warnings = [
    ...result.validity
      .filter((v) => !v.ok)
      .map(
        (v) =>
          `Letture del comparatore ${v.dial} incoerenti: alto + basso e sinistra + destra differiscono di ${plain(
            Math.abs(v.discrepancy),
          )}.`,
      ),
    ...(beyondTable ? [`Velocità oltre la tabella: usata la tolleranza di ${tol.rpm} giri/min.`] : []),
  ];

  return `<!DOCTYPE html>
<html lang="it">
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
  <h1>Report di allineamento</h1>
  <div class="sub">AlignPro · generato il ${e(formatDateTime(generatedAt))}</div>

  <table>${infoRows.map(([k, v]) => `<tr><th>${e(k)}</th><td>${e(v)}</td></tr>`).join('')}</table>

  <div class="overall" style="border-color:${GRADE_COLOR[evaluation.overall]}">
    <div>Esito a ${rpm} giri/min</div>
    <div class="value" style="color:${GRADE_COLOR[evaluation.overall]}">${GRADE_LABEL[evaluation.overall]}</div>
  </div>
  ${warnings.map((w) => `<div class="warn">${e(w)}</div>`).join('')}

  <h2>Risultati</h2>
  <table class="results">
  ${PLANES.map(({ plane, title, feet }) => {
    const r = result[plane];
    const ev = evaluation[plane];
    return `<tbody class="plane">
      <tr><th colspan="3">${title}</th></tr>
      <tr><td>Offset al giunto</td><td class="num">${mm(r.offset)}</td><td>${badge(ev.offset)}</td></tr>
      <tr><td>Angolarità</td><td class="num">${formatPer100(r.angularityPer100)}</td><td>${badge(ev.angularity)}</td></tr>
      <tr><td>Piedi anteriori</td><td colspan="2">${feet(r.feet.front)}</td></tr>
      <tr><td>Piedi posteriori</td><td colspan="2">${feet(r.feet.rear)}</td></tr>
    </tbody>`;
  }).join('')}
  </table>

  <h2>Misure</h2>
  <table>${geometryRows.map(([k, v]) => `<tr><th>${k}</th><td class="num">${plain(v)}</td></tr>`).join('')}</table>
  <table class="readings" style="margin-top:8pt">
    <tr><th>Comparatore</th><th>Ore 12</th><th>Ore 3</th><th>Ore 6</th><th>Ore 9</th><th>Freccia</th></tr>
    ${dialRow('A (su mobile)', input.dialA, input.sagA)}
    ${dialRow('B (su fissa)', input.dialB, input.sagB)}
  </table>
  <p class="small">Ore viste da dietro la macchina mobile guardando la fissa. Lettura positiva = stelo che rientra.
  Correzioni verticali positive = aggiungere spessori; orizzontali verso ore 9 o ore 3.</p>

  <h2>Tolleranze</h2>
  <p>Riferimento ${tol.rpm} giri/min, giunti flessibili corti (valori indicativi; prevalgono quelli del costruttore):
  offset ottimo ≤ ${plain(tol.offsetExcellent)}, accettabile ≤ ${plain(tol.offsetAcceptable)};
  angolarità ottima ≤ ${formatPer100(tol.angularityExcellent).replace(/^\+/, '')},
  accettabile ≤ ${formatPer100(tol.angularityAcceptable).replace(/^\+/, '')}.</p>

  ${notes.trim() ? `<h2>Note</h2><p class="notes">${e(notes.trim())}</p>` : ''}

  <div class="sign"><div>Firma tecnico</div><div>Firma responsabile</div></div>
</body>
</html>`;
}
