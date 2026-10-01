export interface AttendanceThresholds {
  warningThreshold: number; // e.g. 75
  criticalThreshold: number; // e.g. 60
}

export type ShortageCategory = 'normal' | 'warning' | 'critical';

export interface StudentAttendanceStat {
  studentId: string;
  studentNumber: string;
  studentName: string;
  departmentName: string;
  courseName: string;
  semesterNumber: number;
  sectionName: string;
  subjectName?: string;
  subjectCode?: string;
  collegeWorkingDays: number;
  classesConducted: number;
  classesAttended: number;
  attendancePercentage: number;
  shortageCategory: ShortageCategory;
}

export interface AnalyticsSummary {
  totalClassesConducted: number;
  totalAttendanceRecords: number;
  averageAttendancePercentage: number;
  studentsBelowWarningCount: number; // < 75%
  studentsBelowCriticalCount: number; // < 60%
  highestAttendancePercentage: number;
  lowestAttendancePercentage: number;
  totalStudentsMonitored: number;
}

export interface AnalyticsFilter {
  departmentId?: string;
  courseId?: string;
  semesterId?: string;
  sectionId?: string;
  teacherId?: string;
  subjectId?: string;
  month?: string; // YYYY-MM
  academicYear?: string;
}
