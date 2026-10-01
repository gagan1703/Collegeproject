import { Student } from '../types';
import apiClient from './apiClient';

export interface CSVParseResult {
  validRows: Omit<Student, 'id'>[];
  errors: { row: number; field: string; message: string }[];
  totalRows: number;
}

class StudentService {
  public async getStudents(filters?: {
    departmentId?: string;
    courseId?: string;
    semesterId?: string;
    sectionId?: string;
    search?: string;
  }): Promise<Student[]> {
    const params: Record<string, string> = {};
    if (filters?.departmentId) params.departmentId = filters.departmentId;
    if (filters?.courseId) params.courseId = filters.courseId;
    if (filters?.semesterId) params.semesterId = filters.semesterId;
    if (filters?.sectionId) params.sectionId = filters.sectionId;
    if (filters?.search) params.search = filters.search;

    const res = await apiClient.get('/students', { params });
    return res.data.data;
  }

  public async getStudentById(id: string): Promise<Student | undefined> {
    const res = await apiClient.get(`/students/${id}`);
    return res.data.data;
  }

  public async getStudentsBySection(sectionId: string): Promise<Student[]> {
    return this.getStudents({ sectionId });
  }

  public async addStudent(student: Omit<Student, 'id'>): Promise<Student> {
    const res = await apiClient.post('/students', student);
    return res.data.data;
  }

  public async updateStudent(id: string, data: Partial<Student>): Promise<Student> {
    const res = await apiClient.put(`/students/${id}`, data);
    return res.data.data;
  }

  public async deleteStudent(id: string): Promise<boolean> {
    await apiClient.delete(`/students/${id}`);
    return true;
  }

  public async batchImportStudents(students: Omit<Student, 'id'>[]): Promise<Student[]> {
    // Uses import API confirm endpoint
    const res = await apiClient.post('/import/confirm', {
      targetType: 'students',
      rows: students,
      duplicateAction: 'skip',
    });
    return res.data.data;
  }

  public parseAndValidateCSV(
    csvText: string,
    defaultMeta: {
      departmentId: string;
      courseId: string;
      semesterId: string;
      sectionId: string;
    }
  ): CSVParseResult {
    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length <= 1) {
      return { validRows: [], errors: [{ row: 0, field: 'file', message: 'CSV file is empty or missing data rows' }], totalRows: 0 };
    }

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/[\s_]/g, ''));
    const validRows: Omit<Student, 'id'>[] = [];
    const errors: { row: number; field: string; message: string }[] = [];

    const rollIdx = headers.findIndex((h) => h.includes('roll') || h.includes('studentno') || h.includes('number'));
    const nameIdx = headers.findIndex((h) => h.includes('name'));
    const emailIdx = headers.findIndex((h) => h.includes('email'));
    const phoneIdx = headers.findIndex((h) => h.includes('phone') || h.includes('mobile'));

    if (rollIdx === -1 || nameIdx === -1) {
      return {
        validRows: [],
        errors: [{ row: 1, field: 'headers', message: 'Missing required header columns: "Student Number" and "Name"' }],
        totalRows: lines.length - 1,
      };
    }

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''));
      const rowNum = i + 1;

      const studentNumber = cols[rollIdx] || '';
      const name = cols[nameIdx] || '';
      const email = (emailIdx !== -1 ? cols[emailIdx] : '') || `${studentNumber.toLowerCase()}@student.aits.edu`;
      const phone = phoneIdx !== -1 && cols[phoneIdx] ? cols[phoneIdx] : '+91 91234 00000';

      if (!studentNumber) {
        errors.push({ row: rowNum, field: 'studentNumber', message: 'Student Number is required' });
        continue;
      }
      if (!name) {
        errors.push({ row: rowNum, field: 'name', message: 'Student Name is required' });
        continue;
      }

      validRows.push({
        studentNumber,
        name,
        email,
        phone,
        departmentId: defaultMeta.departmentId,
        courseId: defaultMeta.courseId,
        semesterId: defaultMeta.semesterId,
        sectionId: defaultMeta.sectionId,
        status: 'active',
      });
    }

    return {
      validRows,
      errors,
      totalRows: lines.length - 1,
    };
  }
}

export const studentService = new StudentService();
