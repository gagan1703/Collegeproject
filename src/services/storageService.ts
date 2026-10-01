import {
  Institute,
  Department,
  Course,
  Semester,
  Section,
  Subject,
  SubjectAssignment,
  Teacher,
  Student,
  TimetableSlot,
  TeachingSession,
  AttendanceRecord,
  AttendanceThresholds,
} from '../types';
import {
  initialInstitute,
  initialThresholds,
  initialDepartments,
  initialCourses,
  initialSemesters,
  initialSections,
  initialSubjects,
  initialTeachers,
  initialSubjectAssignments,
  initialStudents,
  initialTimetableSlots,
  initialTeachingSessions,
  initialAttendanceRecords,
} from '../mock/initialData';

const STORAGE_KEY_PREFIX = 'aits_ams_v1_';

export const StorageKeys = {
  INSTITUTE: `${STORAGE_KEY_PREFIX}institute`,
  THRESHOLDS: `${STORAGE_KEY_PREFIX}thresholds`,
  DEPARTMENTS: `${STORAGE_KEY_PREFIX}departments`,
  COURSES: `${STORAGE_KEY_PREFIX}courses`,
  SEMESTERS: `${STORAGE_KEY_PREFIX}semesters`,
  SECTIONS: `${STORAGE_KEY_PREFIX}sections`,
  SUBJECTS: `${STORAGE_KEY_PREFIX}subjects`,
  TEACHERS: `${STORAGE_KEY_PREFIX}teachers`,
  STUDENTS: `${STORAGE_KEY_PREFIX}students`,
  ASSIGNMENTS: `${STORAGE_KEY_PREFIX}assignments`,
  TIMETABLE: `${STORAGE_KEY_PREFIX}timetable`,
  SESSIONS: `${STORAGE_KEY_PREFIX}sessions`,
  ATTENDANCE: `${STORAGE_KEY_PREFIX}attendance`,
};

class StorageService {
  constructor() {
    this.initializeDefaultsIfEmpty();
  }

  public initializeDefaultsIfEmpty(): void {
    if (!localStorage.getItem(StorageKeys.INSTITUTE)) {
      this.resetToDefaults();
    }
  }

  public resetToDefaults(): void {
    localStorage.setItem(StorageKeys.INSTITUTE, JSON.stringify(initialInstitute));
    localStorage.setItem(StorageKeys.THRESHOLDS, JSON.stringify(initialThresholds));
    localStorage.setItem(StorageKeys.DEPARTMENTS, JSON.stringify(initialDepartments));
    localStorage.setItem(StorageKeys.COURSES, JSON.stringify(initialCourses));
    localStorage.setItem(StorageKeys.SEMESTERS, JSON.stringify(initialSemesters));
    localStorage.setItem(StorageKeys.SECTIONS, JSON.stringify(initialSections));
    localStorage.setItem(StorageKeys.SUBJECTS, JSON.stringify(initialSubjects));
    localStorage.setItem(StorageKeys.TEACHERS, JSON.stringify(initialTeachers));
    localStorage.setItem(StorageKeys.STUDENTS, JSON.stringify(initialStudents));
    localStorage.setItem(StorageKeys.ASSIGNMENTS, JSON.stringify(initialSubjectAssignments));
    localStorage.setItem(StorageKeys.TIMETABLE, JSON.stringify(initialTimetableSlots));
    localStorage.setItem(StorageKeys.SESSIONS, JSON.stringify(initialTeachingSessions));
    localStorage.setItem(StorageKeys.ATTENDANCE, JSON.stringify(initialAttendanceRecords));
  }

  public getItem<T>(key: string, fallback: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch (e) {
      console.error(`Error reading ${key} from storage:`, e);
      return fallback;
    }
  }

  public setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Error saving ${key} to storage:`, e);
    }
  }

  // Simulated micro delay for API realism
  public async simulateNetworkDelay(ms: number = 60): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export const storageService = new StorageService();
