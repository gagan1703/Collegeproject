import {
  Institute,
  Department,
  Course,
  Semester,
  Section,
  AttendanceThresholds,
} from '../types';
import apiClient from './apiClient';

class AcademicService {
  // Institute
  public async getInstitute(): Promise<Institute> {
    const res = await apiClient.get('/institute/settings');
    return res.data.data;
  }

  public async updateInstitute(data: Partial<Institute>): Promise<Institute> {
    const res = await apiClient.put('/institute/settings', data);
    return res.data.data;
  }

  // Thresholds
  public async getThresholds(): Promise<AttendanceThresholds> {
    const res = await apiClient.get('/institute/settings');
    return {
      warningThreshold: res.data.data.warningThreshold ?? 75,
      criticalThreshold: res.data.data.criticalThreshold ?? 60,
    };
  }

  public async updateThresholds(data: Partial<AttendanceThresholds>): Promise<AttendanceThresholds> {
    const res = await apiClient.put('/institute/settings', data);
    return {
      warningThreshold: res.data.data.warningThreshold ?? 75,
      criticalThreshold: res.data.data.criticalThreshold ?? 60,
    };
  }

  // Departments
  public async getDepartments(): Promise<Department[]> {
    const res = await apiClient.get('/academic/departments');
    return res.data.data;
  }

  public async getDepartmentById(id: string): Promise<Department | undefined> {
    const list = await this.getDepartments();
    return list.find((d) => d.id === id);
  }

  public async addDepartment(dept: Omit<Department, 'id'>): Promise<Department> {
    const res = await apiClient.post('/academic/departments', dept);
    return res.data.data;
  }

  public async updateDepartment(id: string, data: Partial<Department>): Promise<Department> {
    const res = await apiClient.put(`/academic/departments/${id}`, data);
    return res.data.data;
  }

  public async deleteDepartment(id: string): Promise<boolean> {
    await apiClient.delete(`/academic/departments/${id}`);
    return true;
  }

  // Courses
  public async getCourses(departmentId?: string): Promise<Course[]> {
    const res = await apiClient.get('/academic/courses', {
      params: departmentId ? { departmentId } : {},
    });
    return res.data.data;
  }

  public async getCourseById(id: string): Promise<Course | undefined> {
    const list = await this.getCourses();
    return list.find((c) => c.id === id);
  }

  public async addCourse(course: Omit<Course, 'id'>): Promise<Course> {
    const res = await apiClient.post('/academic/courses', course);
    return res.data.data;
  }

  public async updateCourse(id: string, data: Partial<Course>): Promise<Course> {
    const res = await apiClient.put(`/academic/courses/${id}`, data);
    return res.data.data;
  }

  public async deleteCourse(id: string): Promise<boolean> {
    await apiClient.delete(`/academic/courses/${id}`);
    return true;
  }

  // Semesters
  public async getSemesters(courseId?: string): Promise<Semester[]> {
    const res = await apiClient.get('/academic/semesters', {
      params: courseId ? { courseId } : {},
    });
    return res.data.data;
  }

  public async getSemesterById(id: string): Promise<Semester | undefined> {
    const list = await this.getSemesters();
    return list.find((s) => s.id === id);
  }

  public async addSemester(sem: Omit<Semester, 'id'>): Promise<Semester> {
    const res = await apiClient.post('/academic/semesters', sem);
    return res.data.data;
  }

  public async updateSemester(id: string, data: Partial<Semester>): Promise<Semester> {
    const res = await apiClient.put(`/academic/semesters/${id}`, data);
    return res.data.data;
  }

  public async deleteSemester(id: string): Promise<boolean> {
    await apiClient.delete(`/academic/semesters/${id}`);
    return true;
  }

  // Sections
  public async getSections(semesterId?: string): Promise<Section[]> {
    const res = await apiClient.get('/academic/sections', {
      params: semesterId ? { semesterId } : {},
    });
    return res.data.data;
  }

  public async getSectionById(id: string): Promise<Section | undefined> {
    const list = await this.getSections();
    return list.find((s) => s.id === id);
  }

  public async addSection(sec: Omit<Section, 'id'>): Promise<Section> {
    const res = await apiClient.post('/academic/sections', sec);
    return res.data.data;
  }

  public async updateSection(id: string, data: Partial<Section>): Promise<Section> {
    const res = await apiClient.put(`/academic/sections/${id}`, data);
    return res.data.data;
  }

  public async deleteSection(id: string): Promise<boolean> {
    await apiClient.delete(`/academic/sections/${id}`);
    return true;
  }
}

export const academicService = new AcademicService();
