import {
  TeachingSession,
  AttendanceRecord,
  AttendanceStatus,
  SessionType,
} from '../types';
import apiClient from './apiClient';
import { academicService } from './academicService';
import { subjectService } from './subjectService';
import { teacherService } from './teacherService';
import { studentService } from './studentService';
import { timetableService } from './timetableService';

export interface TodayClassCardInfo {
  sessionId?: string;
  timetableSlotId?: string;
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  sectionId: string;
  sectionName: string;
  allSectionIdsInSession: string[];
  teacherId: string;
  teacherName: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string;
  type: SessionType;
  attendanceStatus: 'completed' | 'pending';
  totalStudents: number;
  presentCount: number;
  absentCount: number;
}

class AttendanceService {
  // Teaching Sessions
  public async getSessions(filters?: {
    teacherId?: string;
    date?: string;
    sectionId?: string;
    subjectId?: string;
    type?: SessionType;
  }): Promise<TeachingSession[]> {
    const params: Record<string, string> = {};
    if (filters?.teacherId) params.teacherId = filters.teacherId;
    if (filters?.date) params.date = filters.date;
    if (filters?.sectionId) params.sectionId = filters.sectionId;
    if (filters?.subjectId) params.subjectId = filters.subjectId;

    const res = await apiClient.get('/attendance/sessions', { params });
    return res.data.data;
  }

  public async getSessionById(id: string): Promise<TeachingSession | undefined> {
    const res = await apiClient.get(`/attendance/sessions/${id}`);
    return res.data.data;
  }

  public async createSession(data: Omit<TeachingSession, 'id' | 'createdAt'>): Promise<TeachingSession> {
    const res = await apiClient.post('/attendance/sessions', data);
    return res.data.data;
  }

  // Attendance Records
  public async getAttendanceRecords(filters?: {
    teachingSessionId?: string;
    sectionId?: string;
    studentId?: string;
    status?: AttendanceStatus;
  }): Promise<AttendanceRecord[]> {
    if (!filters?.teachingSessionId) {
      return [];
    }
    const params: Record<string, string> = { sessionId: filters.teachingSessionId };
    if (filters.sectionId) params.sectionId = filters.sectionId;

    const res = await apiClient.get('/attendance/records', { params });
    let list: AttendanceRecord[] = res.data.data;
    if (filters.studentId) {
      list = list.filter((r) => r.studentId === filters.studentId);
    }
    if (filters.status) {
      list = list.filter((r) => r.status === filters.status);
    }
    return list;
  }

  // Check if attendance is submitted for a specific session and section
  public async isAttendanceSubmitted(teachingSessionId: string, sectionId: string): Promise<boolean> {
    const records = await this.getAttendanceRecords({ teachingSessionId, sectionId });
    return records.length > 0;
  }

  // Save attendance immediately to database via backend
  public async saveSectionAttendance(params: {
    teachingSessionId: string;
    sectionId: string;
    records: { studentId: string; status: AttendanceStatus }[];
    markedBy: string;
  }): Promise<{ success: boolean; count: number }> {
    const res = await apiClient.post('/attendance/records', {
      teachingSessionId: params.teachingSessionId,
      sectionId: params.sectionId,
      records: params.records,
    });
    return { success: true, count: res.data.data?.length || params.records.length };
  }

  // Edit attendance record
  public async editAttendanceRecord(
    recordId: string,
    status: AttendanceStatus,
    reason?: string
  ): Promise<AttendanceRecord> {
    const res = await apiClient.put(`/attendance/records/${recordId}`, {
      status,
      reason: reason || 'Audit update',
    });
    return res.data.data;
  }

  // Get Next Section for Multi-Section sessions
  public async getNextSectionInSession(
    teachingSessionId: string,
    currentSectionId: string
  ): Promise<{ nextSectionId: string; nextSectionName: string } | null> {
    const session = await this.getSessionById(teachingSessionId);
    if (!session || session.sectionIds.length <= 1) return null;

    const currentIndex = session.sectionIds.indexOf(currentSectionId);
    if (currentIndex >= 0 && currentIndex < session.sectionIds.length - 1) {
      const nextId = session.sectionIds[currentIndex + 1];
      const nextSection = await academicService.getSectionById(nextId);
      return {
        nextSectionId: nextId,
        nextSectionName: nextSection ? nextSection.name : nextId,
      };
    }
    return null;
  }

  // Today's classes for Teacher Dashboard & TodayClassesPage
  public async getTodayClassesForTeacher(teacherId: string, dateStr: string = '2026-09-11'): Promise<TodayClassCardInfo[]> {
    const [allSessions, timetableSlots, subjects, sections, teachers] = await Promise.all([
      this.getSessions({ teacherId, date: dateStr }),
      timetableService.getTimetableSlots({ teacherId }),
      subjectService.getSubjects(),
      academicService.getSections(),
      teacherService.getTeachers(),
    ]);

    const teacher = teachers.find((t) => t.id === teacherId);
    const teacherName = teacher ? teacher.name : 'Unknown Teacher';

    const cardList: TodayClassCardInfo[] = [];

    // 1. Process explicit TeachingSessions created for today
    for (const session of allSessions) {
      const subject = subjects.find((s) => s.id === session.subjectId);
      for (const secId of session.sectionIds) {
        const sec = sections.find((s) => s.id === secId);
        const records = await this.getAttendanceRecords({ teachingSessionId: session.id, sectionId: secId });
        const isCompleted = records.length > 0;
        const presentCount = records.filter((r) => r.status === 'present').length;
        const absentCount = records.filter((r) => r.status === 'absent').length;

        let totalStudents = 0;
        if (session.type === 'extra' && session.selectedStudentIds) {
          totalStudents = session.selectedStudentIds.length;
        } else {
          const students = await studentService.getStudentsBySection(secId);
          totalStudents = students.length;
        }

        cardList.push({
          sessionId: session.id,
          subjectId: session.subjectId,
          subjectName: subject?.name || 'Unknown Subject',
          subjectCode: subject?.code || 'N/A',
          sectionId: secId,
          sectionName: sec?.name || secId,
          allSectionIdsInSession: session.sectionIds,
          teacherId: session.teacherId,
          teacherName,
          date: session.date,
          startTime: session.startTime || '09:00',
          endTime: session.endTime || '10:00',
          room: session.room || 'Room 204',
          type: session.type,
          attendanceStatus: isCompleted ? 'completed' : 'pending',
          totalStudents: totalStudents || records.length,
          presentCount,
          absentCount,
        });
      }
    }

    // 2. If no explicit session exists for a timetable slot today, expose timetable slot as pending session
    for (const slot of timetableSlots) {
      const alreadyHasSession = cardList.some(
        (c) => c.sectionId === slot.sectionId && c.subjectId === slot.subjectId
      );
      if (!alreadyHasSession) {
        const subject = subjects.find((s) => s.id === slot.subjectId);
        const sec = sections.find((s) => s.id === slot.sectionId);
        const students = await studentService.getStudentsBySection(slot.sectionId);

        cardList.push({
          timetableSlotId: slot.id,
          subjectId: slot.subjectId,
          subjectName: subject?.name || 'Unknown Subject',
          subjectCode: subject?.code || 'N/A',
          sectionId: slot.sectionId,
          sectionName: sec?.name || slot.sectionId,
          allSectionIdsInSession: [slot.sectionId],
          teacherId: slot.teacherId,
          teacherName,
          date: dateStr,
          startTime: slot.startTime,
          endTime: slot.endTime,
          room: slot.room,
          type: 'regular',
          attendanceStatus: 'pending',
          totalStudents: students.length,
          presentCount: 0,
          absentCount: 0,
        });
      }
    }

    return cardList;
  }

  // Ensure an active session exists when starting attendance for a timetable slot
  public async ensureSessionForClass(params: {
    date: string;
    subjectId: string;
    teacherId: string;
    sectionId: string;
    room?: string;
    startTime?: string;
    endTime?: string;
    type?: SessionType;
  }): Promise<TeachingSession> {
    const existingSessions = await this.getSessions({
      teacherId: params.teacherId,
      date: params.date,
      subjectId: params.subjectId,
    });

    const match = existingSessions.find((s) => s.sectionIds.includes(params.sectionId));
    if (match) return match;

    // Create session via API
    return this.createSession({
      date: params.date,
      subjectId: params.subjectId,
      teacherId: params.teacherId,
      sectionIds: [params.sectionId],
      room: params.room || 'Room 204',
      startTime: params.startTime || '09:00',
      endTime: params.endTime || '10:00',
      type: params.type || 'regular',
    });
  }

  // Today's Attendance Monitoring for Admin
  public async getTodayAttendanceMonitoring(dateStr: string = '2026-09-11') {
    const [allSessions, teachers, subjects, sections] = await Promise.all([
      this.getSessions({ date: dateStr }),
      teacherService.getTeachers(),
      subjectService.getSubjects(),
      academicService.getSections(),
    ]);

    const rows = [];
    for (const session of allSessions) {
      const subject = subjects.find((s) => s.id === session.subjectId);
      const teacher = teachers.find((t) => t.id === session.teacherId);

      for (const sectionId of session.sectionIds) {
        const section = sections.find((s) => s.id === sectionId);
        const records = await this.getAttendanceRecords({
          teachingSessionId: session.id,
          sectionId,
        });

        const isCompleted = records.length > 0;
        const presentCount = records.filter((r) => r.status === 'present').length;
        const absentCount = records.filter((r) => r.status === 'absent').length;

        rows.push({
          sessionId: session.id,
          date: session.date,
          subjectName: subject?.name || 'Unknown',
          subjectCode: subject?.code || 'N/A',
          sectionId,
          sectionName: section?.name || sectionId,
          teacherName: teacher?.name || 'Unknown',
          room: session.room || 'N/A',
          time: `${session.startTime || '09:00'} - ${session.endTime || '10:00'}`,
          type: session.type,
          status: isCompleted ? ('Completed' as const) : ('Pending' as const),
          total: records.length || section?.studentCount || 0,
          present: presentCount,
          absent: absentCount,
          percentage: records.length > 0 ? Math.round((presentCount / records.length) * 100) : 0,
        });
      }
    }

    return rows;
  }

  // Attendance History
  public async getAttendanceHistory(filters?: {
    teacherId?: string;
    subjectId?: string;
    sectionId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const res = await apiClient.get('/attendance/history', { params: filters });
    return res.data.data;
  }
}

export const attendanceService = new AttendanceService();
