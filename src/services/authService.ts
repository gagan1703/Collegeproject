import { CurrentUser, UserRole } from '../types';
import { initialTeachers } from '../mock/initialData';

const AUTH_STORAGE_KEY = 'aits_ams_current_user';

export const ADMIN_USER: CurrentUser = {
  id: 'usr-admin-01',
  name: 'Dean of Academics (Admin)',
  email: 'admin.academic@aits.edu',
  role: 'admin',
};

export const AVAILABLE_TEACHER_USERS: CurrentUser[] = initialTeachers.map((teacher) => ({
  id: `usr-${teacher.id}`,
  name: teacher.name,
  email: teacher.email,
  role: 'teacher',
  teacherId: teacher.id,
  departmentId: teacher.departmentId,
}));

export const ALL_TEST_USERS: CurrentUser[] = [ADMIN_USER, ...AVAILABLE_TEACHER_USERS];

class AuthService {
  public getCurrentUser(): CurrentUser {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {
        console.error('Failed to parse current user', e);
      }
    }
    return ADMIN_USER;
  }

  public setCurrentUser(user: CurrentUser): void {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  }

  public switchUser(userId: string): CurrentUser {
    const found = ALL_TEST_USERS.find((u) => u.id === userId);
    if (found) {
      this.setCurrentUser(found);
      return found;
    }
    return ADMIN_USER;
  }

  public hasRole(requiredRole: UserRole): boolean {
    const current = this.getCurrentUser();
    return current.role === requiredRole;
  }

  public canEditAttendance(): boolean {
    // Admin can always edit; Teacher can edit recent attendance
    const current = this.getCurrentUser();
    return current.role === 'admin' || current.role === 'teacher';
  }
}

export const authService = new AuthService();
