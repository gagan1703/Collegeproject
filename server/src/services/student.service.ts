import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/knex';
import { logAuditAction } from './audit.service';

export class StudentService {
  public async getStudents(
    instituteId: string,
    filters?: {
      departmentId?: string;
      courseId?: string;
      semesterId?: string;
      sectionId?: string;
      status?: string;
      search?: string;
    }
  ) {
    let query = db('students').where({ 'students.institute_id': instituteId });

    if (filters?.departmentId) query = query.andWhere({ 'students.department_id': filters.departmentId });
    if (filters?.courseId) query = query.andWhere({ 'students.course_id': filters.courseId });
    if (filters?.semesterId) query = query.andWhere({ 'students.semester_id': filters.semesterId });
    if (filters?.sectionId) query = query.andWhere({ 'students.section_id': filters.sectionId });
    if (filters?.status) query = query.andWhere({ 'students.status': filters.status });

    if (filters?.search) {
      const s = `%${filters.search.trim()}%`;
      query = query.andWhere((builder) => {
        builder
          .whereILike('students.name', s)
          .orWhereILike('students.student_number', s)
          .orWhereILike('students.email', s);
      });
    }

    const rows = await query.orderBy('students.student_number', 'asc');

    return rows.map((r) => ({
      id: r.id,
      studentNumber: r.student_number,
      name: r.name,
      email: r.email,
      phone: r.phone || '',
      departmentId: r.department_id,
      courseId: r.course_id,
      semesterId: r.semester_id,
      sectionId: r.section_id,
      status: r.status as 'active' | 'inactive' | 'graduated' | 'suspended',
    }));
  }

  public async getStudentById(instituteId: string, id: string) {
    const r = await db('students').where({ id, institute_id: instituteId }).first();
    if (!r) {
      const err: any = new Error('Student not found.');
      err.statusCode = 404;
      throw err;
    }

    return {
      id: r.id,
      studentNumber: r.student_number,
      name: r.name,
      email: r.email,
      phone: r.phone || '',
      departmentId: r.department_id,
      courseId: r.course_id,
      semesterId: r.semester_id,
      sectionId: r.section_id,
      status: r.status as 'active' | 'inactive' | 'graduated' | 'suspended',
    };
  }

  public async createStudent(
    instituteId: string,
    data: {
      studentNumber: string;
      name: string;
      email: string;
      phone?: string;
      departmentId: string;
      courseId: string;
      semesterId: string;
      sectionId: string;
      status?: 'active' | 'inactive' | 'graduated' | 'suspended';
    },
    performedByUserId?: string
  ) {
    const cleanNum = data.studentNumber.trim().toUpperCase();

    const existing = await db('students')
      .where({ institute_id: instituteId })
      .andWhereRaw('UPPER(student_number) = ?', [cleanNum])
      .first();

    if (existing) {
      const err: any = new Error(`Student with Roll / Registration Number "${cleanNum}" already exists.`);
      err.statusCode = 409;
      throw err;
    }

    const id = uuidv4();
    await db('students').insert({
      id,
      institute_id: instituteId,
      student_number: cleanNum,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone?.trim() || null,
      department_id: data.departmentId,
      course_id: data.courseId,
      semester_id: data.semesterId,
      section_id: data.sectionId,
      status: data.status || 'active',
    });

    if (performedByUserId) {
      await logAuditAction({
        instituteId,
        userId: performedByUserId,
        action: 'CREATE_STUDENT',
        targetType: 'students',
        targetId: id,
        details: { studentNumber: cleanNum, name: data.name },
      });
    }

    return {
      id,
      studentNumber: cleanNum,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone?.trim() || '',
      departmentId: data.departmentId,
      courseId: data.courseId,
      semesterId: data.semesterId,
      sectionId: data.sectionId,
      status: data.status || 'active',
    };
  }

  public async updateStudent(
    instituteId: string,
    id: string,
    data: {
      studentNumber?: string;
      name?: string;
      email?: string;
      phone?: string;
      departmentId?: string;
      courseId?: string;
      semesterId?: string;
      sectionId?: string;
      status?: 'active' | 'inactive' | 'graduated' | 'suspended';
    },
    performedByUserId?: string
  ) {
    const updateData: any = {};
    if (data.studentNumber) updateData.student_number = data.studentNumber.trim().toUpperCase();
    if (data.name) updateData.name = data.name.trim();
    if (data.email) updateData.email = data.email.trim().toLowerCase();
    if (data.phone !== undefined) updateData.phone = data.phone.trim() || null;
    if (data.departmentId) updateData.department_id = data.departmentId;
    if (data.courseId) updateData.course_id = data.courseId;
    if (data.semesterId) updateData.semester_id = data.semesterId;
    if (data.sectionId) updateData.section_id = data.sectionId;
    if (data.status) updateData.status = data.status;
    updateData.updated_at = db.fn.now();

    const count = await db('students').where({ id, institute_id: instituteId }).update(updateData);
    if (!count) {
      const err: any = new Error('Student not found.');
      err.statusCode = 404;
      throw err;
    }

    if (performedByUserId) {
      await logAuditAction({
        instituteId,
        userId: performedByUserId,
        action: 'UPDATE_STUDENT',
        targetType: 'students',
        targetId: id,
        details: updateData,
      });
    }

    return this.getStudentById(instituteId, id);
  }

  public async deleteStudent(instituteId: string, id: string, performedByUserId?: string) {
    const deleted = await db('students').where({ id, institute_id: instituteId }).delete();
    if (!deleted) {
      const err: any = new Error('Student not found.');
      err.statusCode = 404;
      throw err;
    }

    if (performedByUserId) {
      await logAuditAction({
        instituteId,
        userId: performedByUserId,
        action: 'DELETE_STUDENT',
        targetType: 'students',
        targetId: id,
      });
    }

    return { success: true };
  }
}

export const studentService = new StudentService();
