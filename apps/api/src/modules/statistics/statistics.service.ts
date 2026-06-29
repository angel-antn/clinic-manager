import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { PatientVisitStats, MonthlyVisitCount } from './dto/patient-visit-stats.output';
import { DiagnosisRankItem } from './dto/frequent-diagnoses.output';
import { GlobalVisitStats, PeriodVisitCount } from './dto/global-visit-stats.output';
import { DateRangeInput } from './dto/date-range.input';
import { Granularity } from './dto/granularity.enum';

@Injectable()
export class StatisticsService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async patientVisitStats(patientId: string): Promise<PatientVisitStats> {
    const [summary] = await this.dataSource.query<
      { total: string; first_visit: Date | null; last_visit: Date | null }[]
    >(
      `SELECT COUNT(*)::int AS total, MIN(visit_date) AS first_visit, MAX(visit_date) AS last_visit
       FROM medical_record_entry
       WHERE patient_id = $1`,
      [patientId],
    );

    const twelveMonthRows = await this.dataSource.query<{ month: string; count: string }[]>(
      `SELECT TO_CHAR(visit_date, 'YYYY-MM') AS month, COUNT(*)::int AS count
       FROM medical_record_entry
       WHERE patient_id = $1
         AND visit_date >= (NOW() - INTERVAL '12 months')
       GROUP BY month
       ORDER BY month ASC`,
      [patientId],
    );

    const last12Months: MonthlyVisitCount[] = twelveMonthRows.map((r) => ({
      month: r.month,
      count: Number(r.count),
    }));

    const totalIn12Months = last12Months.reduce((acc, r) => acc + r.count, 0);
    const monthlyAverage = parseFloat((totalIn12Months / 12).toFixed(2));

    return {
      totalVisits: Number(summary.total),
      firstVisit: summary.first_visit,
      lastVisit: summary.last_visit,
      last12Months,
      monthlyAverage,
    };
  }

  async frequentDiagnoses(patientId?: string, dateRange?: DateRangeInput): Promise<DiagnosisRankItem[]> {
    const params: unknown[] = [];
    const conditions: string[] = [];

    if (patientId) {
      params.push(patientId);
      conditions.push(`patient_id = $${params.length}`);
    }
    if (dateRange?.dateFrom) {
      params.push(dateRange.dateFrom);
      conditions.push(`visit_date >= $${params.length}`);
    }
    if (dateRange?.dateTo) {
      params.push(dateRange.dateTo);
      conditions.push(`visit_date <= $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const rows = await this.dataSource.query<
      { diagnosis: string; count: string; percentage: string }[]
    >(
      `SELECT diagnosis,
              COUNT(*)::int AS count,
              ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS percentage
       FROM medical_record_entry
       ${whereClause}
       GROUP BY diagnosis
       ORDER BY count DESC
       LIMIT 10`,
      params,
    );

    return rows.map((r) => ({
      diagnosis: r.diagnosis,
      count: Number(r.count),
      percentage: parseFloat(r.percentage),
    }));
  }

  async globalVisitStats(granularity: Granularity, dateRange?: DateRangeInput): Promise<GlobalVisitStats> {
    const now = new Date();
    const dateFrom = dateRange?.dateFrom ?? new Date(now.getFullYear(), now.getMonth(), 1);
    const dateTo = dateRange?.dateTo ?? new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const truncUnit =
      granularity === Granularity.day ? 'day' : granularity === Granularity.week ? 'week' : 'month';

    const rows = await this.dataSource.query<{ period: string; count: string }[]>(
      `SELECT TO_CHAR(DATE_TRUNC($1, visit_date), 'YYYY-MM-DD') AS period,
              COUNT(*)::int AS count
       FROM medical_record_entry
       WHERE visit_date >= $2 AND visit_date <= $3
       GROUP BY DATE_TRUNC($1, visit_date)
       ORDER BY period ASC`,
      [truncUnit, dateFrom, dateTo],
    );

    const periods: PeriodVisitCount[] = rows.map((r) => ({
      period: r.period,
      count: Number(r.count),
    }));

    const totalVisits = periods.reduce((acc, p) => acc + p.count, 0);
    const peakPeriod =
      periods.reduce<PeriodVisitCount | null>(
        (max, p) => (!max || p.count > max.count ? p : max),
        null,
      )?.period ?? null;

    return { periods, peakPeriod, totalVisits };
  }
}
