import { z } from 'zod';

export const createTeacherSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required').max(100),
  name: z.string().min(2, 'Faculty name is required').max(255),
  email: z.string().email('Valid official email is required'),
  phone: z.string().optional().default(''),
  departmentId: z.string().min(1, 'Department ID is required'),
  designation: z.string().optional().default('Assistant Professor'),
  status: z.enum(['active', 'inactive', 'on_leave']).default('active'),
  initialPassword: z.string().min(6).optional().default('Teacher@123'),
});

export const updateTeacherSchema = createTeacherSchema.partial().omit({ initialPassword: true });
