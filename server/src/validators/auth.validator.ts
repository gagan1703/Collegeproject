import { z } from 'zod';

export const registerInstituteSchema = z.object({
  instituteName: z.string().min(2, 'Institute name must be at least 2 characters'),
  instituteCode: z
    .string()
    .min(2, 'Institute code must be at least 2 characters')
    .max(20, 'Institute code cannot exceed 20 characters')
    .regex(/^[A-Za-z0-9_-]+$/, 'Institute code can only contain letters, numbers, hyphens and underscores'),
  email: z.string().email('Valid official institute email is required'),
  phone: z.string().optional().default(''),
  address: z.string().optional().default(''),
  academicYear: z.string().min(4, 'Academic year is required (e.g. 2026-2027)'),
  adminName: z.string().min(2, 'Admin full name is required'),
  adminEmail: z.string().email('Valid administrator official email is required'),
  adminPassword: z.string().min(6, 'Admin password must be at least 6 characters'),
});

export const loginSchema = z.object({
  instituteCode: z.string().min(1, 'Institute code is required'),
  identifier: z.string().min(1, 'Email or Employee ID is required'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token is required'),
});
