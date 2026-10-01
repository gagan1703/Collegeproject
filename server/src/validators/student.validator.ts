import { z } from 'zod';

export const createStudentSchema = z.object({
  studentNumber: z.string().min(1, 'Student / Roll Number is required').max(100),
  name: z.string().min(2, 'Student name is required').max(255),
  email: z.string().email('Valid student email is required'),
  phone: z.string().optional().default(''),
  departmentId: z.string().min(1, 'Department ID is required'),
  courseId: z.string().min(1, 'Course ID is required'),
  semesterId: z.string().min(1, 'Semester ID is required'),
  sectionId: z.string().min(1, 'Section ID is required'),
  status: z.enum(['active', 'inactive', 'graduated', 'suspended']).default('active'),
});

export const updateStudentSchema = createStudentSchema.partial();
