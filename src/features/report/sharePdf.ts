import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import type { TFunction } from 'i18next';

import type { Formatter } from '../units/format';
import { A4, buildReportHtml, type ReportData } from './reportHtml';

/**
 * Crea il PDF del report e apre il menu di condivisione del sistema (Mail,
 * File, AirDrop, WhatsApp...). Restituisce l'URI del file creato.
 */
export async function createAndSharePdf(
  data: ReportData,
  fmt: Formatter,
  t: TFunction,
): Promise<string> {
  const { uri } = await Print.printToFileAsync({
    html: buildReportHtml(data, fmt, t),
    width: A4.width,
    height: A4.height,
  });
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error(t('report.shareUnavailable'));
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: t('report.dialogTitle', { name: data.machine.name }),
  });
  return uri;
}
