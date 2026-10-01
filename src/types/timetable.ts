export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export interface TimetableSlot {
  id: string;
  day: DayOfWeek;
  subjectId: string;
  teacherId: string;
  sectionId: string;
  startTime: string; // e.g. "09:00"
  endTime: string;   // e.g. "10:00"
  room: string;      // e.g. "Room 204"
}

export type SessionType = 'regular' | 'extra';

export interface TeachingSession {
  id: string;
  date: string; // YYYY-MM-DD
  subjectId: string;
  teacherId: string;
  sectionIds: string[]; // multi-section support e.g. ['sec-1', 'sec-2']
  room?: string;
  startTime?: string;
  endTime?: string;
  type: SessionType;
  topic?: string;
  selectedStudentIds?: string[]; // Used for extra classes: session-level student selection
  createdAt: string;
}
