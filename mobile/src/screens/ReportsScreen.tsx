import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '../components/AppButton';
import { AppCard } from '../components/AppCard';
import { AppInput } from '../components/AppInput';
import { LoadingState } from '../components/LoadingState';
import { ScreenHeader } from '../components/ScreenHeader';
import { getReportRows } from '../services/reports';
import { previewReportPdf, shareReportPdf } from '../services/pdfReports';
import { palette, radius, spacing, typography } from '../theme/tokens';
import type { ReportPeriod, ReportRow } from '../types/report';

function ChartBar({ label, value }: { label: string; value: number }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.chartRow}>
      <Text style={styles.detail}>{label}: {safe}%</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${safe}%` }]} />
      </View>
    </View>
  );
}

export function ReportsScreen() {
  const [rows, setRows] = useState<ReportRow[]>([]);
  const [period, setPeriod] = useState<ReportPeriod>('all');
  const [centre, setCentre] = useState('');
  const [learner, setLearner] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      setRows(await getReportRows({ period, centre, learner }));
    } catch {
      setError('Unable to load authorized report data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const totals = useMemo(() => {
    const attendance = rows.reduce((sum, row) => sum + row.attendance_records, 0);
    const present = rows.reduce((sum, row) => sum + row.present_records, 0);
    const assessments = rows.reduce((sum, row) => sum + row.assessments, 0);
    return {
      learners: rows.length,
      attendance,
      attendancePercentage: attendance ? Math.round((present / attendance) * 100) : 0,
      assessments,
    };
  }, [rows]);

  async function previewPdf() {
    setPdfLoading(true);
    setError('');
    try {
      await previewReportPdf(rows);
    } catch {
      setError('Unable to preview the PDF report.');
    } finally {
      setPdfLoading(false);
    }
  }

  async function sharePdf() {
    setPdfLoading(true);
    setError('');
    try {
      await shareReportPdf(rows);
    } catch {
      setError('Unable to download or share the PDF report.');
    } finally {
      setPdfLoading(false);
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScreenHeader title="Reports and analysis" subtitle="Authorized attendance, progress, and centre performance." />
      <AppCard title="Report filters">
        <View style={styles.filters}>
          {(['all', 'month', 'quarter'] as const).map((option) => (
            <AppButton key={option} label={option} variant={period === option ? 'primary' : 'secondary'} onPress={() => setPeriod(option)} />
          ))}
        </View>
        <AppInput nativeID="report-centre" label="Centre" value={centre} onChangeText={setCentre} />
        <AppInput nativeID="report-learner" label="Learner" value={learner} onChangeText={setLearner} />
        <AppButton label="Apply filters" onPress={load} />
      </AppCard>
      <AppCard title="PDF report">
        <Text style={styles.detail}>
          Preview or share only the currently filtered, authorized records.
        </Text>
        <AppButton label="Preview PDF" loading={pdfLoading} disabled={!rows.length} onPress={previewPdf} />
        <AppButton label="Download / share PDF" loading={pdfLoading} disabled={!rows.length} variant="secondary" onPress={sharePdf} />
      </AppCard>
      {loading ? <LoadingState label="Loading reports..." /> : (
        <>
          <AppCard title="Summary">
            <Text style={styles.metric}>Learners: {totals.learners}</Text>
            <Text style={styles.metric}>Attendance records: {totals.attendance}</Text>
            <ChartBar label="Attendance" value={totals.attendancePercentage} />
            <Text style={styles.metric}>Assessments: {totals.assessments}</Text>
          </AppCard>
          {rows.map((row) => (
            <AppCard key={row.learner_id} title={row.learner_name}>
              <Text style={styles.detail}>Centre: {row.centre_name ?? 'Unassigned'}</Text>
              <ChartBar label="Attendance" value={row.attendance_percentage} />
              <ChartBar label="Average assessment" value={row.average_assessment_score} />
              <ChartBar label="Activity completion" value={row.activity_completion_percentage} />
            </AppCard>
          ))}
        </>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: { padding: spacing.lg, gap: spacing.lg },
  filters: { flexDirection: 'row', gap: spacing.sm },
  chartRow: { gap: spacing.sm },
  track: { height: 10, borderRadius: radius.pill, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: palette.primary },
  metric: { ...typography.subtitle, color: palette.text },
  detail: { ...typography.body, color: palette.textMuted },
  error: { ...typography.body, color: palette.error },
});
