export type AttendanceStatus = 'present' | 'absent';

export interface AttendanceRecord {
  id: string;
  teachingSessionId: string;
  sectionId: string;
  studentId: string;
  status: AttendanceStatus;
  markedAt: string; // ISO string
  markedBy: string; // Teacher ID
}

export interface AttendanceCount {
  total: number;
  present: number;
  absent: number;
  percentage: number;
}

export interface SessionWithAttendanceInfo {
  session: import('./timetable').TeachingSession;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  sectionNames: string[];
  statusBySection: Record<string, 'completed' | 'pending'>;
  overallStatus: 'completed' | 'pending';
}
