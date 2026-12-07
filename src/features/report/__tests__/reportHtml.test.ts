import i18n from '../../../i18n';
import { createFormatter } from '../../units/format';
import {
  buildReportHtml as build,
  escapeHtml,
  reportFileName,
  type ReportData,
} from '../reportHtml';

const tIt = i18n.getFixedT('it');
const buildReportHtml = (d: ReportData) => build(d, createFormatter('it', 'metric', tIt), tIt);

const data: ReportData = {
  machine: { id: 1, name: 'Pompa <P-101>', type: 'Centrifuga', createdAt: '' },
  measurement: {
    rpm: 1500,
    input: {
      dialA: { r12: 0, r3: 0.1, r6: 0.2, r9: 0.1 },
      dialB: { r12: 0, r3: -0.3, r6: -0.6, r9: -0.3 },
      couplingToA: 100,
      couplingToB: 100,
      geometry: { couplingToFrontFeet: 250, frontToRearFeet: 400 },
    },
  },
  saved: { createdAt: '2026-12-07T10:30:00.000Z', phase: 'as_found' },
  technician: 'Mario Rossi',
  notes: 'Giunto usurato & da sostituire',
  generatedAt: '2026-12-07T11:00:00.000Z',
};

describe('buildReportHtml', () => {
  const html = buildReportHtml(data);

  it('contiene dati macchina, fase, tecnico ed esito', () => {
    expect(html).toContain('Pompa &lt;P-101&gt;');
    expect(html).not.toContain('<P-101>');
    expect(html).toContain('Come trovato');
    expect(html).toContain('Mario Rossi');
    expect(html).toContain('Fuori tolleranza');
    expect(html).toContain('1500 giri/min');
  });

  it('riporta risultati, correzioni ai piedi e letture', () => {
    expect(html).toContain('+0,20 mm');
    expect(html).toContain('togliere 0,45 mm di spessori');
    expect(html).toContain('togliere 0,85 mm di spessori');
    expect(html).toContain('-0,60 mm'); // lettura B a ore 6
  });

  it('mostra la freccia della staffa se indicata', () => {
    const out = buildReportHtml({
      ...data,
      measurement: { ...data.measurement, input: { ...data.measurement.input, sagB: -0.02 } },
    });
    expect(out).toMatch(/-0,30 mm<\/td><td>-0,02 mm<\/td><\/tr>/);
  });

  it('include le note con escape e la riga firme', () => {
    expect(html).toContain('Giunto usurato &amp; da sostituire');
    expect(html).toContain('Firma tecnico');
  });

  it('senza note e tecnico non mostra la sezione note e usa un trattino', () => {
    const out = buildReportHtml({ ...data, notes: '  ', technician: '' });
    expect(out).not.toContain('<h2>Note</h2>');
    expect(out).toMatch(/<th>Tecnico<\/th><td>—<\/td>/);
  });

  it('segnala letture incoerenti', () => {
    const bad = buildReportHtml({
      ...data,
      measurement: {
        ...data.measurement,
        input: { ...data.measurement.input, dialA: { r12: 0, r3: 0.1, r6: 0.2, r9: 0.2 } },
      },
    });
    expect(bad).toContain('Letture del comparatore A incoerenti');
  });
});

describe('report in inglese con unità imperiali', () => {
  it('traduce i testi e converte le unità', () => {
    const tEn = i18n.getFixedT('en');
    const out = build(data, createFormatter('en', 'imperial', tEn), tEn);
    expect(out).toContain('<html lang="en">');
    expect(out).toContain('Alignment report');
    expect(out).toContain('As found');
    expect(out).toContain('Out of tolerance');
    expect(out).toContain('+7.9 mils'); // offset 0,20 mm
    expect(out).toContain('remove 17.7 mils of shims'); // 0,45 mm
    expect(out).toContain('9.84 in'); // 250 mm
    expect(out).toContain('Technician signature');
    expect(out).not.toContain(' mm');
  });
});

describe('utilità', () => {
  it('escapeHtml', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });

  it('reportFileName', () => {
    expect(reportFileName('Pompa P-101 (linea 2)', '2026-12-07T10:00:00Z')).toBe(
      'report-pompa-p-101-linea-2-2026-12-07.pdf',
    );
    expect(reportFileName('Màcchina Più', '2026-01-02T00:00:00Z')).toBe(
      'report-macchina-piu-2026-01-02.pdf',
    );
    expect(reportFileName('***', '2026-01-02T00:00:00Z')).toBe('report-macchina-2026-01-02.pdf');
  });
});
