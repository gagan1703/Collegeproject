import { Subject, SubjectAssignment } from '../types';
import apiClient from './apiClient';

class SubjectService {
  // Subjects
  public async getSubjects(): Promise<Subject[]> {
    const res = await apiClient.get('/subjects');
    return res.data.data;
  }

  public async getSubjectById(id: string): Promise<Subject | undefined> {
    const res = await apiClient.get(`/subjects/${id}`);
    return res.data.data;
  }

  public async addSubject(subject: Omit<Subject, 'id'>): Promise<Subject> {
    const res = await apiClient.post('/subjects', subject);
    return res.data.data;
  }

  public async updateSubject(id: string, data: Partial<Subject>): Promise<Subject> {
    const res = await apiClient.put(`/subjects/${id}`, data);
    return res.data.data;
  }

  public async deleteSubject(id: string): Promise<boolean> {
    await apiClient.delete(`/subjects/${id}`);
    return true;
  }

  // Subject Assignments (Offerings)
  public async getAssignments(): Promise<SubjectAssignment[]> {
    const res = await apiClient.get('/subjects/assignments');
    return res.data.data;
  }

  public async getAssignmentsByTeacher(teacherId: string): Promise<SubjectAssignment[]> {
    const res = await apiClient.get('/subjects/assignments', { params: { teacherId } });
    return res.data.data;
  }

  public async getAssignmentsBySection(sectionId: string): Promise<SubjectAssignment[]> {
    const res = await apiClient.get('/subjects/assignments', { params: { sectionId } });
    return res.data.data;
  }

  public async addAssignment(data: Omit<SubjectAssignment, 'id'>): Promise<SubjectAssignment> {
    const res = await apiClient.post('/subjects/assignments', data);
    return res.data.data;
  }

  public async updateAssignment(id: string, data: Partial<SubjectAssignment>): Promise<SubjectAssignment> {
    // Note: Reassigning by deleting and adding, or updating if endpoint supports it
    await apiClient.delete(`/subjects/assignments/${id}`);
    const res = await apiClient.post('/subjects/assignments', data);
    return res.data.data;
  }

  public async deleteAssignment(id: string): Promise<boolean> {
    await apiClient.delete(`/subjects/assignments/${id}`);
    return true;
  }
}

export const subjectService = new SubjectService();
