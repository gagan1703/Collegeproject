export type UserRole = 'admin' | 'teacher';

export type StudentStatus = 'active' | 'inactive' | 'graduated' | 'suspended';

export interface Student {
  id: string;
  studentNumber: string; // Roll number
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  courseId: string;
  semesterId: string;
  sectionId: string;
  status: StudentStatus;
  avatar?: string;
}

export type TeacherStatus = 'active' | 'inactive' | 'on_leave';

export interface Teacher {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  status: TeacherStatus;
  avatar?: string;
  designation?: string; // Assistant Professor, HOD, etc.
}

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  teacherId?: string; // If role is teacher, maps to Teacher record
  departmentId?: string;
}
