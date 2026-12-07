import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { A4, buildReportHtml, type ReportData } from './reportHtml';

/**
 * Crea il PDF del report e apre il menu di condivisione del sistema (Mail,
 * File, AirDrop, WhatsApp...). Restituisce l'URI del file creato.
 */
export async function createAndSharePdf(data: ReportData): Promise<string> {
  const { uri } = await Print.printToFileAsync({
    html: buildReportHtml(data),
    width: A4.width,
    height: A4.height,
  });
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('La condivisione non è disponibile su questo dispositivo');
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: `Report ${data.machine.name}`,
  });
  return uri;
}
