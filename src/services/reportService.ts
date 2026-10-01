import { ReportFilter, MonthlySubjectReport } from '../types';
import apiClient from './apiClient';

class ReportService {
  public async generateSubjectReport(
    filter: ReportFilter
  ): Promise<MonthlySubjectReport> {
    const params: Record<string, string> = {
      month: filter.month,
      academicYear: filter.academicYear,
    };
    if (filter.subjectId) params.subjectId = filter.subjectId;
    if (filter.sectionId) params.sectionId = filter.sectionId;
    if (filter.departmentId) params.departmentId = filter.departmentId;
    if (filter.courseId) params.courseId = filter.courseId;
    if (filter.semesterId) params.semesterId = filter.semesterId;
    if (filter.teacherId) params.teacherId = filter.teacherId;

    const res = await apiClient.get('/reports/monthly', { params });
    const reports: MonthlySubjectReport[] = res.data.data;
    if (reports && reports.length > 0) {
      return reports[0];
    }

    return {
      subjectId: filter.subjectId || '',
      subjectName: 'No Classes',
      subjectCode: '',
      sectionId: filter.sectionId || '',
      sectionName: '',
      teacherName: '',
      month: filter.month,
      academicYear: filter.academicYear,
      collegeWorkingDays: 22,
      classesConducted: 0,
      averageAttendancePercentage: 0,
      rows: [],
    };
  }

  public async exportReportToCSV(report: MonthlySubjectReport): Promise<void> {
    const params: Record<string, string> = {
      month: report.month,
      academicYear: report.academicYear,
      subjectId: report.subjectId,
      sectionId: report.sectionId,
    };

    const res = await apiClient.get('/reports/export/csv', {
      params,
      responseType: 'blob',
    });

    const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const sanitizedSubject = report.subjectCode.replace(/[^a-z0-9]/gi, '_');
    const sanitizedSection = report.sectionName.replace(/[^a-z0-9]/gi, '_');
    link.download = `Attendance_${sanitizedSection}_${sanitizedSubject}_${report.month}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  public async exportAllSubjectsBundle(
    filter: Omit<ReportFilter, 'subjectId'>,
    onProgress?: (current: number, total: number, subjectName: string) => void
  ): Promise<void> {
    const params: Record<string, string> = {
      month: filter.month,
      academicYear: filter.academicYear,
    };
    if (filter.sectionId) params.sectionId = filter.sectionId;
    if (filter.departmentId) params.departmentId = filter.departmentId;
    if (filter.courseId) params.courseId = filter.courseId;
    if (filter.semesterId) params.semesterId = filter.semesterId;
    if (filter.teacherId) params.teacherId = filter.teacherId;

    if (onProgress) onProgress(1, 1, 'Generating bundle');

    const res = await apiClient.get('/reports/export/csv', {
      params,
      responseType: 'blob',
    });

    const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Attendance_Bundle_Report_${filter.month}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export const reportService = new ReportService();
