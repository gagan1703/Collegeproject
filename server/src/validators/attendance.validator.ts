import { z } from 'zod';

export const createSessionSchema = z.object({
  date: z.string().min(10, 'Date is required (YYYY-MM-DD)'),
  subjectId: z.string().min(1, 'Subject ID is required'),
  teacherId: z.string().optional(),
  sectionIds: z.array(z.string()).min(1, 'At least one section ID is required'),
  room: z.string().optional().default('Room 204'),
  startTime: z.string().optional().default('09:00'),
  endTime: z.string().optional().default('10:00'),
  type: z.enum(['regular', 'extra']).default('regular'),
  topic: z.string().optional().default(''),
  selectedStudentIds: z.array(z.string()).optional(),
});

export const saveAttendanceSchema = z.object({
  teachingSessionId: z.string().min(1, 'Teaching session ID is required'),
  sectionId: z.string().min(1, 'Section ID is required'),
  records: z
    .array(
      z.object({
        studentId: z.string().min(1),
        status: z.enum(['present', 'absent']),
      })
    )
    .min(1, 'Attendance records must contain at least one student'),
});

export const editAttendanceRecordSchema = z.object({
  recordId: z.string().min(1),
  status: z.enum(['present', 'absent']),
  reason: z.string().optional().default('Administrative audit update'),
});
