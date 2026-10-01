import {
  AnalyticsFilter,
  AnalyticsSummary,
  StudentAttendanceStat,
} from '../types';
import apiClient from './apiClient';

class AnalyticsService {
  public async getStudentAttendanceStats(
    filter: AnalyticsFilter = {}
  ): Promise<{ summary: AnalyticsSummary; students: StudentAttendanceStat[] }> {
    const params: Record<string, string> = {};
    if (filter.departmentId) params.departmentId = filter.departmentId;
    if (filter.courseId) params.courseId = filter.courseId;
    if (filter.semesterId) params.semesterId = filter.semesterId;
    if (filter.sectionId) params.sectionId = filter.sectionId;
    if (filter.teacherId) params.teacherId = filter.teacherId;
    if (filter.subjectId) params.subjectId = filter.subjectId;
    if (filter.month) params.month = filter.month;
    if (filter.academicYear) params.academicYear = filter.academicYear;

    const res = await apiClient.get('/analytics', { params });
    return {
      summary: res.data.data.summary,
      students: res.data.data.students,
    };
  }
}

export const analyticsService = new AnalyticsService();
