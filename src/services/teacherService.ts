import { Teacher } from '../types';
import apiClient from './apiClient';

class TeacherService {
  public async getTeachers(departmentId?: string, search?: string): Promise<Teacher[]> {
    const params: Record<string, string> = {};
    if (departmentId) params.departmentId = departmentId;
    if (search) params.search = search;

    const res = await apiClient.get('/teachers', { params });
    return res.data.data;
  }

  public async getTeacherById(id: string): Promise<Teacher | undefined> {
    const res = await apiClient.get(`/teachers/${id}`);
    return res.data.data;
  }

  public async addTeacher(teacher: Omit<Teacher, 'id'> & { initialPassword?: string }): Promise<Teacher> {
    const res = await apiClient.post('/teachers', teacher);
    return res.data.data;
  }

  public async updateTeacher(id: string, data: Partial<Teacher>): Promise<Teacher> {
    const res = await apiClient.put(`/teachers/${id}`, data);
    return res.data.data;
  }

  public async deleteTeacher(id: string): Promise<boolean> {
    await apiClient.delete(`/teachers/${id}`);
    return true;
  }
}

export const teacherService = new TeacherService();
