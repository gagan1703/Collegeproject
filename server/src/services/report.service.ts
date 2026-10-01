import { db } from '../config/knex';
import { sanitizeSpreadsheetField } from '../utils/sanitize';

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

export class ReportService {
  public async getMonthlyReports(
    instituteId: string,
    filters: {
      month: string; // YYYY-MM
      academicYear: string;
      subjectId?: string;
      sectionId?: string;
      departmentId?: string;
      courseId?: string;
      semesterId?: string;
      teacherId?: string;
    }
  ): Promise<MonthlySubjectReport[]> {
    const institute = await db('institutes').where({ id: instituteId }).first();
    const collegeWorkingDays = institute?.college_working_days || 22;
    const warningThreshold = institute?.warning_threshold || 75;

    // 1. Fetch Subject Assignments matching filters
    let assignQuery = db('subject_assignments')
      .where({ 'subject_assignments.institute_id': instituteId })
      .join('subjects', 'subject_assignments.subject_id', 'subjects.id')
      .join('sections', 'subject_assignments.section_id', 'sections.id')
      .join('teachers', 'subject_assignments.teacher_id', 'teachers.id')
      .select(
        'subject_assignments.subject_id',
        'subjects.code as subject_code',
        'subjects.name as subject_name',
        'subject_assignments.section_id',
        'sections.name as section_name',
        'subject_assignments.teacher_id',
        'teachers.name as teacher_name'
      );

    if (filters.subjectId) assignQuery = assignQuery.andWhere({ 'subject_assignments.subject_id': filters.subjectId });
    if (filters.sectionId) assignQuery = assignQuery.andWhere({ 'subject_assignments.section_id': filters.sectionId });
    if (filters.teacherId) assignQuery = assignQuery.andWhere({ 'subject_assignments.teacher_id': filters.teacherId });
    if (filters.courseId) assignQuery = assignQuery.andWhere({ 'subject_assignments.course_id': filters.courseId });
    if (filters.semesterId) assignQuery = assignQuery.andWhere({ 'subject_assignments.semester_id': filters.semesterId });

    const assignments = await assignQuery;
    const reports: MonthlySubjectReport[] = [];

    for (const a of assignments) {
      // Find all teaching sessions for this subject + section in this month
      const sessions = await db('teaching_sessions')
        .where({ institute_id: instituteId, subject_id: a.subject_id })
        .andWhere('date', 'like', `${filters.month}%`);

      const matchingSessions = sessions.filter((s) => {
        let secIds: string[] = [];
        try {
          secIds = typeof s.section_ids === 'string' ? JSON.parse(s.section_ids) : s.section_ids;
        } catch {
          secIds = [];
        }
        return secIds.includes(a.section_id);
      });

      const sessionIds = matchingSessions.map((s) => s.id);
      const classesConducted = sessionIds.length;

      // Fetch students in this section
      const students = await db('students')
        .where({ institute_id: instituteId, section_id: a.section_id, status: 'active' })
        .orderBy('student_number', 'asc');

      // Fetch attendance records
      const records = sessionIds.length > 0
        ? await db('attendance_records')
            .where({ institute_id: instituteId, section_id: a.section_id })
            .whereIn('teaching_session_id', sessionIds)
        : [];

      let totalPctSum = 0;
      const rows: StudentReportRow[] = students.map((s) => {
        const studentRecs = records.filter((r) => r.student_id === s.id);
        const attended = studentRecs.filter((r) => r.status === 'present').length;
        const pct = classesConducted > 0 ? Math.round((attended / classesConducted) * 100) : 0;
        totalPctSum += pct;

        return {
          studentNumber: s.student_number,
          studentName: s.name,
          collegeWorkingDays,
          subjectClassesConducted: classesConducted,
          subjectClassesAttended: attended,
          attendancePercentage: pct,
          shortageWarning: pct < warningThreshold,
        };
      });

      const avgPct = rows.length > 0 ? Math.round(totalPctSum / rows.length) : 0;

      reports.push({
        subjectId: a.subject_id,
        subjectName: a.subject_name,
        subjectCode: a.subject_code,
        sectionId: a.section_id,
        sectionName: a.section_name,
        teacherName: a.teacher_name,
        month: filters.month,
        academicYear: filters.academicYear,
        collegeWorkingDays,
        classesConducted,
        averageAttendancePercentage: avgPct,
        rows,
      });
    }

    return reports;
  }

  public generateCSV(report: MonthlySubjectReport): string {
    const lines: string[] = [];

    // Header metadata
    lines.push(`"Subject: ${sanitizeSpreadsheetField(report.subjectName)} (${sanitizeSpreadsheetField(report.subjectCode)})"`);
    lines.push(`"Section: ${sanitizeSpreadsheetField(report.sectionName)}","Faculty: ${sanitizeSpreadsheetField(report.teacherName)}"`);
    lines.push(`"Month: ${sanitizeSpreadsheetField(report.month)}","Academic Year: ${sanitizeSpreadsheetField(report.academicYear)}"`);
    lines.push(`"College Working Days: ${report.collegeWorkingDays}","Classes Conducted: ${report.classesConducted}","Class Average: ${report.averageAttendancePercentage}%"`);
    lines.push('');

    // Column Headers
    lines.push('"Roll Number","Student Name","College Working Days","Classes Conducted","Classes Attended","Attendance %","Shortage Warning (<75%)"');

    // Data Rows
    for (const r of report.rows) {
      lines.push(
        [
          `"${sanitizeSpreadsheetField(r.studentNumber)}"`,
          `"${sanitizeSpreadsheetField(r.studentName)}"`,
          r.collegeWorkingDays,
          r.subjectClassesConducted,
          r.subjectClassesAttended,
          `"${r.attendancePercentage}%"`,
          `"${r.shortageWarning ? 'YES (SHORTAGE)' : 'NO'}"`,
        ].join(',')
      );
    }

    return lines.join('\r\n');
  }

  public generateBundleCSV(reports: MonthlySubjectReport[]): string {
    const lines: string[] = [];
    lines.push('"COMPREHENSIVE MONTHLY ATTENDANCE BUNDLE REPORT"');
    lines.push(`"Generated: ${new Date().toISOString()}"`);
    lines.push('');

    for (let i = 0; i < reports.length; i++) {
      const rep = reports[i];
      lines.push(`"=== REPORT ${i + 1}: ${sanitizeSpreadsheetField(rep.subjectName)} (${sanitizeSpreadsheetField(rep.subjectCode)}) - ${sanitizeSpreadsheetField(rep.sectionName)} ==="`);
      lines.push(this.generateCSV(rep));
      lines.push('');
      lines.push('------------------------------------------------------------------------------------------------------------------------');
      lines.push('');
    }

    return lines.join('\r\n');
  }
}

export const reportService = new ReportService();
