export interface Institute {
  id: string;
  name: string;
  code: string;
  logo?: string;
  academicYear: string;
  collegeWorkingDays?: number;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export interface Course {
  id: string;
  departmentId: string;
  name: string;
  code: string;
  duration: number; // in years
  degree?: string; // B.Tech, BCA, MCA, M.Tech, etc.
}

export interface Semester {
  id: string;
  courseId: string;
  semesterNumber: number;
  academicYear: string;
  startDate?: string;
  endDate?: string;
}

export interface Section {
  id: string;
  semesterId: string;
  name: string; // e.g. "A", "B", "CSE 3A"
  studentCount?: number;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
  description?: string;
}

export interface SubjectAssignment {
  id: string;
  subjectId: string;
  courseId: string;
  semesterId: string;
  sectionId: string;
  teacherId: string;
  academicYear: string;
}
