import { z } from 'zod';

export const departmentSchema = z.object({
  code: z.string().min(1, 'Department code is required').max(50),
  name: z.string().min(2, 'Department name is required').max(255),
  description: z.string().optional().default(''),
});

export const courseSchema = z.object({
  departmentId: z.string().min(1, 'Department ID is required'),
  code: z.string().min(1, 'Course code is required').max(50),
  name: z.string().min(2, 'Course name is required').max(255),
  duration: z.coerce.number().min(1).max(6).default(4),
  degree: z.string().optional().default('B.Tech'),
});

export const semesterSchema = z.object({
  courseId: z.string().min(1, 'Course ID is required'),
  semesterNumber: z.coerce.number().min(1).max(12),
  academicYear: z.string().min(4, 'Academic year is required'),
  startDate: z.string().optional().default(''),
  endDate: z.string().optional().default(''),
});

export const sectionSchema = z.object({
  semesterId: z.string().min(1, 'Semester ID is required'),
  name: z.string().min(1, 'Section name is required').max(100),
});

export const subjectSchema = z.object({
  code: z.string().min(1, 'Subject code is required').max(50),
  name: z.string().min(2, 'Subject name is required').max(255),
  credits: z.coerce.number().min(1).max(10).default(4),
  description: z.string().optional().default(''),
});

export const subjectAssignmentSchema = z.object({
  subjectId: z.string().min(1, 'Subject ID is required'),
  courseId: z.string().min(1, 'Course ID is required'),
  semesterId: z.string().min(1, 'Semester ID is required'),
  sectionId: z.string().min(1, 'Section ID is required'),
  teacherId: z.string().min(1, 'Teacher ID is required'),
  academicYear: z.string().min(4, 'Academic year is required'),
});

export const timetableSchema = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']),
  subjectId: z.string().min(1, 'Subject ID is required'),
  teacherId: z.string().min(1, 'Teacher ID is required'),
  sectionId: z.string().min(1, 'Section ID is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  room: z.string().min(1, 'Room is required'),
});

export const instituteSettingsSchema = z.object({
  name: z.string().min(2).optional(),
  code: z.string().min(2).max(20).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  academicYear: z.string().min(4).optional(),
  collegeWorkingDays: z.coerce.number().min(1).max(31).optional(),
  warningThreshold: z.coerce.number().min(50).max(95).optional(),
  criticalThreshold: z.coerce.number().min(30).max(85).optional(),
});
