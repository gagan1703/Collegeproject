import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/knex';
import { logAuditAction } from './audit.service';

export class AttendanceService {
  // ==================== SESSIONS ====================
  public async createSession(
    instituteId: string,
    data: {
      date: string;
      subjectId: string;
      teacherId?: string;
      sectionIds: string[];
      room?: string;
      startTime?: string;
      endTime?: string;
      type?: 'regular' | 'extra';
      topic?: string;
      selectedStudentIds?: string[];
    },
    markedByTeacherId: string
  ) {
    const id = uuidv4();
    const effectiveTeacherId = data.teacherId || markedByTeacherId;

    await db('teaching_sessions').insert({
      id,
      institute_id: instituteId,
      date: data.date,
      subject_id: data.subjectId,
      teacher_id: effectiveTeacherId,
      section_ids: JSON.stringify(data.sectionIds),
      room: data.room || 'Room 204',
      start_time: data.startTime || '09:00',
      end_time: data.endTime || '10:00',
      type: data.type || 'regular',
      topic: data.topic?.trim() || null,
      selected_student_ids: data.selectedStudentIds ? JSON.stringify(data.selectedStudentIds) : null,
    });

    return this.getSessionById(instituteId, id);
  }

  public async getSessions(
    instituteId: string,
    filters?: {
      date?: string;
      teacherId?: string;
      sectionId?: string;
      subjectId?: string;
    }
  ) {
    let query = db('teaching_sessions').where({ institute_id: instituteId });

    if (filters?.date) query = query.andWhere({ date: filters.date });
    if (filters?.teacherId) query = query.andWhere({ teacher_id: filters.teacherId });
    if (filters?.subjectId) query = query.andWhere({ subject_id: filters.subjectId });

    const rows = await query.orderBy('date', 'desc').orderBy('start_time', 'asc');

    let sessions = rows.map((r) => {
      let parsedSections: string[] = [];
      try {
        parsedSections = typeof r.section_ids === 'string' ? JSON.parse(r.section_ids) : r.section_ids;
      } catch {
        parsedSections = [];
      }

      let parsedStudents: string[] | undefined = undefined;
      if (r.selected_student_ids) {
        try {
          parsedStudents = typeof r.selected_student_ids === 'string'
            ? JSON.parse(r.selected_student_ids)
            : r.selected_student_ids;
        } catch {
          parsedStudents = undefined;
        }
      }

      return {
        id: r.id,
        date: r.date,
        subjectId: r.subject_id,
        teacherId: r.teacher_id,
        sectionIds: parsedSections,
        room: r.room,
        startTime: r.start_time,
        endTime: r.end_time,
        type: r.type as 'regular' | 'extra',
        topic: r.topic || '',
        selectedStudentIds: parsedStudents,
        createdAt: r.created_at,
      };
    });

    if (filters?.sectionId) {
      sessions = sessions.filter((s) => s.sectionIds.includes(filters.sectionId!));
    }

    return sessions;
  }

  public async getSessionById(instituteId: string, id: string) {
    const r = await db('teaching_sessions').where({ id, institute_id: instituteId }).first();
    if (!r) {
      const err: any = new Error('Teaching session not found.');
      err.statusCode = 404;
      throw err;
    }

    let parsedSections: string[] = [];
    try {
      parsedSections = typeof r.section_ids === 'string' ? JSON.parse(r.section_ids) : r.section_ids;
    } catch {
      parsedSections = [];
    }

    let parsedStudents: string[] | undefined = undefined;
    if (r.selected_student_ids) {
      try {
        parsedStudents = typeof r.selected_student_ids === 'string'
          ? JSON.parse(r.selected_student_ids)
          : r.selected_student_ids;
      } catch {
        parsedStudents = undefined;
      }
    }

    return {
      id: r.id,
      date: r.date,
      subjectId: r.subject_id,
      teacherId: r.teacher_id,
      sectionIds: parsedSections,
      room: r.room,
      startTime: r.start_time,
      endTime: r.end_time,
      type: r.type as 'regular' | 'extra',
      topic: r.topic || '',
      selectedStudentIds: parsedStudents,
      createdAt: r.created_at,
    };
  }

  // ==================== ATTENDANCE RECORDS ====================
  public async getSessionAttendance(instituteId: string, sessionId: string, sectionId?: string) {
    let query = db('attendance_records')
      .where({ institute_id: instituteId, teaching_session_id: sessionId });

    if (sectionId) {
      query = query.andWhere({ section_id: sectionId });
    }

    const rows = await query;
    return rows.map((r) => ({
      id: r.id,
      teachingSessionId: r.teaching_session_id,
      sectionId: r.section_id,
      studentId: r.student_id,
      status: r.status as 'present' | 'absent',
      markedAt: r.marked_at,
      markedBy: r.marked_by,
    }));
  }

  public async saveAttendance(
    instituteId: string,
    data: {
      teachingSessionId: string;
      sectionId: string;
      records: { studentId: string; status: 'present' | 'absent' }[];
    },
    markedBy: string
  ) {
    const session = await this.getSessionById(instituteId, data.teachingSessionId);
    if (!session) {
      const err: any = new Error('Session not found.');
      err.statusCode = 404;
      throw err;
    }

    await db.transaction(async (trx) => {
      for (const item of data.records) {
        const existing = await trx('attendance_records')
          .where({
            institute_id: instituteId,
            teaching_session_id: data.teachingSessionId,
            section_id: data.sectionId,
            student_id: item.studentId,
          })
          .first();

        if (existing) {
          if (existing.status !== item.status) {
            // Log edit audit
            await trx('attendance_edit_audit').insert({
              id: uuidv4(),
              institute_id: instituteId,
              attendance_record_id: existing.id,
              old_status: existing.status,
              new_status: item.status,
              changed_by: markedBy,
              reason: 'Overwritten via attendance submission',
            });
            await trx('attendance_records')
              .where({ id: existing.id })
              .update({
                status: item.status,
                marked_at: trx.fn.now(),
                marked_by: markedBy,
                updated_at: trx.fn.now(),
              });
          }
        } else {
          await trx('attendance_records').insert({
            id: uuidv4(),
            institute_id: instituteId,
            teaching_session_id: data.teachingSessionId,
            section_id: data.sectionId,
            student_id: item.studentId,
            status: item.status,
            marked_at: trx.fn.now(),
            marked_by: markedBy,
          });
        }
      }
    });

    await logAuditAction({
      instituteId,
      userId: markedBy,
      action: 'SAVE_ATTENDANCE',
      targetType: 'teaching_sessions',
      targetId: data.teachingSessionId,
      details: { sectionId: data.sectionId, recordCount: data.records.length },
    });

    return this.getSessionAttendance(instituteId, data.teachingSessionId, data.sectionId);
  }

  public async editAttendanceRecord(
    instituteId: string,
    recordId: string,
    status: 'present' | 'absent',
    reason: string,
    changedBy: string
  ) {
    const record = await db('attendance_records')
      .where({ id: recordId, institute_id: instituteId })
      .first();

    if (!record) {
      const err: any = new Error('Attendance record not found.');
      err.statusCode = 404;
      throw err;
    }

    if (record.status === status) {
      return {
        id: record.id,
        teachingSessionId: record.teaching_session_id,
        sectionId: record.section_id,
        studentId: record.student_id,
        status: record.status,
        markedAt: record.marked_at,
        markedBy: record.marked_by,
      };
    }

    await db.transaction(async (trx) => {
      await trx('attendance_edit_audit').insert({
        id: uuidv4(),
        institute_id: instituteId,
        attendance_record_id: record.id,
        old_status: record.status,
        new_status: status,
        changed_by: changedBy,
        reason: reason || 'Administrative edit',
      });

      await trx('attendance_records')
        .where({ id: recordId })
        .update({
          status,
          updated_at: trx.fn.now(),
          marked_by: changedBy,
        });
    });

    await logAuditAction({
      instituteId,
      userId: changedBy,
      action: 'EDIT_ATTENDANCE_RECORD',
      targetType: 'attendance_records',
      targetId: recordId,
      details: { oldStatus: record.status, newStatus: status, reason },
    });

    const updated = await db('attendance_records').where({ id: recordId }).first();
    return {
      id: updated.id,
      teachingSessionId: updated.teaching_session_id,
      sectionId: updated.section_id,
      studentId: updated.student_id,
      status: updated.status,
      markedAt: updated.marked_at,
      markedBy: updated.marked_by,
    };
  }

  // ==================== MONITORING & SESSIONS WITH INFO ====================
  public async getSessionsWithAttendanceInfo(
    instituteId: string,
    filters?: {
      date?: string;
      teacherId?: string;
      sectionId?: string;
      subjectId?: string;
    }
  ) {
    const sessions = await this.getSessions(instituteId, filters);

    // Fetch lookups
    const subjects = await db('subjects').where({ institute_id: instituteId });
    const teachers = await db('teachers').where({ institute_id: instituteId });
    const sections = await db('sections').where({ institute_id: instituteId });

    const subjectMap = new Map(subjects.map((s) => [s.id, s]));
    const teacherMap = new Map(teachers.map((t) => [t.id, t]));
    const sectionMap = new Map(sections.map((sec) => [sec.id, sec]));

    const sessionIds = sessions.map((s) => s.id);
    const existingRecords = sessionIds.length > 0
      ? await db('attendance_records')
          .where({ institute_id: instituteId })
          .whereIn('teaching_session_id', sessionIds)
          .select('teaching_session_id', 'section_id')
          .groupBy('teaching_session_id', 'section_id')
      : [];

    const recordSet = new Set(
      existingRecords.map((r: any) => `${r.teaching_session_id}:${r.section_id}`)
    );

    return sessions.map((sess) => {
      const subj = subjectMap.get(sess.subjectId);
      const tch = teacherMap.get(sess.teacherId);
      const sectionNames = sess.sectionIds.map((secId) => sectionMap.get(secId)?.name || secId);

      const statusBySection: Record<string, 'completed' | 'pending'> = {};
      let completedSections = 0;

      for (const secId of sess.sectionIds) {
        if (recordSet.has(`${sess.id}:${secId}`)) {
          statusBySection[secId] = 'completed';
          completedSections++;
        } else {
          statusBySection[secId] = 'pending';
        }
      }

      const overallStatus = completedSections === sess.sectionIds.length && sess.sectionIds.length > 0
        ? 'completed'
        : 'pending';

      return {
        session: sess,
        subjectName: subj?.name || 'Unknown Subject',
        subjectCode: subj?.code || '',
        teacherName: tch?.name || 'Unknown Faculty',
        sectionNames,
        statusBySection,
        overallStatus,
      };
    });
  }

  // ==================== ATTENDANCE HISTORY LIST ====================
  public async getAttendanceHistory(
    instituteId: string,
    filters?: {
      teacherId?: string;
      subjectId?: string;
      sectionId?: string;
      startDate?: string;
      endDate?: string;
    }
  ) {
    let query = db('teaching_sessions')
      .where({ 'teaching_sessions.institute_id': instituteId })
      .join('subjects', 'teaching_sessions.subject_id', 'subjects.id')
      .join('teachers', 'teaching_sessions.teacher_id', 'teachers.id')
      .select(
        'teaching_sessions.id as session_id',
        'teaching_sessions.date',
        'teaching_sessions.start_time',
        'teaching_sessions.end_time',
        'teaching_sessions.room',
        'teaching_sessions.type',
        'teaching_sessions.topic',
        'teaching_sessions.section_ids',
        'subjects.id as subject_id',
        'subjects.code as subject_code',
        'subjects.name as subject_name',
        'teachers.id as teacher_id',
        'teachers.name as teacher_name'
      );

    if (filters?.teacherId) query = query.andWhere({ 'teaching_sessions.teacher_id': filters.teacherId });
    if (filters?.subjectId) query = query.andWhere({ 'teaching_sessions.subject_id': filters.subjectId });
    if (filters?.startDate) query = query.andWhere('teaching_sessions.date', '>=', filters.startDate);
    if (filters?.endDate) query = query.andWhere('teaching_sessions.date', '<=', filters.endDate);

    const rows = await query.orderBy('teaching_sessions.date', 'desc');

    const sections = await db('sections').where({ institute_id: instituteId });
    const sectionMap = new Map(sections.map((s) => [s.id, s.name]));

    const historyItems = [];
    for (const r of rows) {
      let secIds: string[] = [];
      try {
        secIds = typeof r.section_ids === 'string' ? JSON.parse(r.section_ids) : r.section_ids;
      } catch {
        secIds = [];
      }

      if (filters?.sectionId && !secIds.includes(filters.sectionId)) {
        continue;
      }

      const recs = await db('attendance_records')
        .where({ institute_id: instituteId, teaching_session_id: r.session_id });

      const total = recs.length;
      const present = recs.filter((rc) => rc.status === 'present').length;
      const absent = total - present;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

      historyItems.push({
        id: r.session_id,
        date: r.date,
        startTime: r.start_time,
        endTime: r.end_time,
        room: r.room,
        type: r.type,
        topic: r.topic,
        subjectId: r.subject_id,
        subjectCode: r.subject_code,
        subjectName: r.subject_name,
        teacherId: r.teacher_id,
        teacherName: r.teacher_name,
        sectionIds: secIds,
        sectionNames: secIds.map((sid) => sectionMap.get(sid) || sid),
        stats: {
          total,
          present,
          absent,
          percentage,
        },
      });
    }

    return historyItems;
  }
}

export const attendanceService = new AttendanceService();
