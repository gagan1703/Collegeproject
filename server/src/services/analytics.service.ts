import { db } from '../config/knex';

export class AnalyticsService {
  public async getAnalytics(
    instituteId: string,
    filters?: {
      departmentId?: string;
      courseId?: string;
      semesterId?: string;
      sectionId?: string;
      teacherId?: string;
      subjectId?: string;
      month?: string; // YYYY-MM
      academicYear?: string;
    }
  ) {
    const institute = await db('institutes').where({ id: instituteId }).first();
    const collegeWorkingDays = institute?.college_working_days || 22;
    const warningThreshold = institute?.warning_threshold || 75;
    const criticalThreshold = institute?.critical_threshold || 60;

    // 1. Fetch Students matching filters
    let studentQuery = db('students')
      .where({ 'students.institute_id': instituteId, 'students.status': 'active' })
      .join('departments', 'students.department_id', 'departments.id')
      .join('courses', 'students.course_id', 'courses.id')
      .join('semesters', 'students.semester_id', 'semesters.id')
      .join('sections', 'students.section_id', 'sections.id')
      .select(
        'students.id as student_id',
        'students.student_number',
        'students.name as student_name',
        'students.section_id',
        'departments.name as department_name',
        'courses.name as course_name',
        'semesters.semester_number',
        'sections.name as section_name'
      );

    if (filters?.departmentId) studentQuery = studentQuery.andWhere({ 'students.department_id': filters.departmentId });
    if (filters?.courseId) studentQuery = studentQuery.andWhere({ 'students.course_id': filters.courseId });
    if (filters?.semesterId) studentQuery = studentQuery.andWhere({ 'students.semester_id': filters.semesterId });
    if (filters?.sectionId) studentQuery = studentQuery.andWhere({ 'students.section_id': filters.sectionId });

    const students = await studentQuery.orderBy('students.student_number', 'asc');
    const studentIds = students.map((s) => s.student_id);

    if (studentIds.length === 0) {
      return {
        thresholds: { warningThreshold, criticalThreshold },
        summary: {
          totalClassesConducted: 0,
          totalAttendanceRecords: 0,
          averageAttendancePercentage: 0,
          studentsBelowWarningCount: 0,
          studentsBelowCriticalCount: 0,
          highestAttendancePercentage: 0,
          lowestAttendancePercentage: 0,
          totalStudentsMonitored: 0,
        },
        students: [],
      };
    }

    // 2. Fetch teaching sessions matching filters
    let sessionQuery = db('teaching_sessions').where({ 'teaching_sessions.institute_id': instituteId });
    if (filters?.teacherId) sessionQuery = sessionQuery.andWhere({ 'teaching_sessions.teacher_id': filters.teacherId });
    if (filters?.subjectId) sessionQuery = sessionQuery.andWhere({ 'teaching_sessions.subject_id': filters.subjectId });
    if (filters?.month) {
      sessionQuery = sessionQuery.andWhere('teaching_sessions.date', 'like', `${filters.month}%`);
    }

    const sessions = await sessionQuery.select('id', 'section_ids', 'subject_id', 'date');
    const sessionIds = sessions.map((s) => s.id);

    // 3. Fetch attendance records for these sessions & students
    let attendanceRecords: any[] = [];
    if (sessionIds.length > 0) {
      attendanceRecords = await db('attendance_records')
        .where({ institute_id: instituteId })
        .whereIn('teaching_session_id', sessionIds)
        .whereIn('student_id', studentIds)
        .select('student_id', 'status', 'teaching_session_id', 'section_id');
    }

    // Map sessions conducted per section
    const sectionSessionsMap = new Map<string, Set<string>>();
    for (const sess of sessions) {
      let secIds: string[] = [];
      try {
        secIds = typeof sess.section_ids === 'string' ? JSON.parse(sess.section_ids) : sess.section_ids;
      } catch {
        secIds = [];
      }
      for (const sid of secIds) {
        if (!sectionSessionsMap.has(sid)) {
          sectionSessionsMap.set(sid, new Set());
        }
        sectionSessionsMap.get(sid)!.add(sess.id);
      }
    }

    // Calculate stats per student
    let totalClassesConductedSum = 0;
    let totalAttendanceRecords = attendanceRecords.length;
    let studentsBelowWarning = 0;
    let studentsBelowCritical = 0;
    let highestPct = 0;
    let lowestPct = 100;
    let totalPctSum = 0;

    // Optional subject lookup if subjectId filter was applied
    let subjectName: string | undefined;
    let subjectCode: string | undefined;
    if (filters?.subjectId) {
      const subj = await db('subjects').where({ id: filters.subjectId, institute_id: instituteId }).first();
      if (subj) {
        subjectName = subj.name;
        subjectCode = subj.code;
      }
    }

    const studentStats = students.map((s) => {
      const studentRecs = attendanceRecords.filter((ar) => ar.student_id === s.student_id);
      const attended = studentRecs.filter((ar) => ar.status === 'present').length;

      // Conducted classes for this student's section
      const conductedSet = sectionSessionsMap.get(s.section_id);
      const conducted = conductedSet ? conductedSet.size : 0;

      // STRICT FORMULA: (attended / conducted) * 100
      const percentage = conducted > 0 ? Math.round((attended / conducted) * 100) : 0;

      let shortageCategory: 'normal' | 'warning' | 'critical' = 'normal';
      if (percentage < criticalThreshold) {
        shortageCategory = 'critical';
        studentsBelowCritical++;
        studentsBelowWarning++;
      } else if (percentage < warningThreshold) {
        shortageCategory = 'warning';
        studentsBelowWarning++;
      }

      if (percentage > highestPct) highestPct = percentage;
      if (percentage < lowestPct) lowestPct = percentage;
      totalPctSum += percentage;
      totalClassesConductedSum += conducted;

      return {
        studentId: s.student_id,
        studentNumber: s.student_number,
        studentName: s.student_name,
        departmentName: s.department_name,
        courseName: s.course_name,
        semesterNumber: s.semester_number,
        sectionName: s.section_name,
        subjectName,
        subjectCode,
        collegeWorkingDays,
        classesConducted: conducted,
        classesAttended: attended,
        attendancePercentage: percentage,
        shortageCategory,
      };
    });

    const studentCount = students.length;
    const avgPercentage = studentCount > 0 ? Math.round(totalPctSum / studentCount) : 0;

    return {
      thresholds: {
        warningThreshold,
        criticalThreshold,
      },
      summary: {
        totalClassesConducted: sessions.length,
        totalAttendanceRecords,
        averageAttendancePercentage: avgPercentage,
        studentsBelowWarningCount: studentsBelowWarning,
        studentsBelowCriticalCount: studentsBelowCritical,
        highestAttendancePercentage: studentCount > 0 ? highestPct : 0,
        lowestAttendancePercentage: studentCount > 0 ? (lowestPct === 100 && studentCount === 0 ? 0 : lowestPct) : 0,
        totalStudentsMonitored: studentCount,
      },
      students: studentStats,
    };
  }
}

export const analyticsService = new AnalyticsService();
