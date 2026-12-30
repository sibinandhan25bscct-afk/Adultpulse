import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { ReportRow } from '../types/report';

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function buildHtml(rows: ReportRow[]) {
  const generatedAt = new Date().toISOString().slice(0, 10);
  const reportRows = rows
    .map(
      (row) => `
        <tr>
          <td>${escapeHtml(row.learner_name)}</td>
          <td>${escapeHtml(row.centre_name ?? 'Unassigned')}</td>
          <td>${row.present_records}/${row.attendance_records} (${row.attendance_percentage}%)</td>
          <td>${row.assessments} (${row.average_assessment_score}%)</td>
          <td>${row.completed_activities} (${row.activity_completion_percentage}%)</td>
        </tr>
      `,
    )
    .join('');

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, sans-serif; color: #111827; padding: 32px; }
          h1 { color: #5B21B6; }
          table { width: 100%; border-collapse: collapse; margin-top: 24px; }
          th, td { border: 1px solid #CBD5E1; padding: 10px; text-align: left; }
          th { background: #F3E8FF; }
          .privacy { margin-top: 24px; color: #4B5563; font-size: 12px; }
        </style>
      </head>
      <body>
        <h1>AdultPulse Authorized Report</h1>
        <p>Generated: ${generatedAt}</p>
        <table>
          <thead>
            <tr>
              <th>Learner</th>
              <th>Centre</th>
              <th>Attendance</th>
              <th>Assessments</th>
              <th>Completed activities</th>
            </tr>
          </thead>
          <tbody>${reportRows}</tbody>
        </table>
        <p class="privacy">Confidential: distribute only to authorized recipients.</p>
      </body>
    </html>
  `;
}

export async function createReportPdf(rows: ReportRow[]) {
  const { uri } = await Print.printToFileAsync({
    html: buildHtml(rows),
    base64: false,
  });
  const file = new File(Paths.document, `adultpulse-report-${Date.now()}.pdf`);
  await new File(uri).copy(file);
  return file.uri;
}

export async function previewReportPdf(rows: ReportRow[]) {
  const uri = await createReportPdf(rows);
  await Print.printAsync({ uri });
}

export async function shareReportPdf(rows: ReportRow[]) {
  const uri = await createReportPdf(rows);
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is unavailable on this device.');
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Share AdultPulse report',
    UTI: 'com.adobe.pdf',
  });
}
