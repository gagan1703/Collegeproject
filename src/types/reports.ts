export interface ReportFilter {
  month: string; // YYYY-MM
  academicYear: string;
  departmentId?: string;
  courseId?: string;
  semesterId?: string;
  sectionId?: string;
  teacherId?: string;
  subjectId?: string;
}

export interface StudentReportRow {
  studentNumber: string;
  studentName: string;
  collegeWorkingDays: number;
  subjectClassesConducted: number;
  subjectClassesAttended: number;
  attendancePercentage: number;
  shortageWarning: boolean;
}

export interface MonthlySubjectReport {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  sectionId: string;
  sectionName: string;
  teacherName: string;
  month: string;
  academicYear: string;
  collegeWorkingDays: number;
  classesConducted: number;
  averageAttendancePercentage: number;
  rows: StudentReportRow[];
}
