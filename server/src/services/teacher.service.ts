import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/knex';
import { logAuditAction } from './audit.service';

export class TeacherService {
  public async getTeachers(
    instituteId: string,
    filters?: { departmentId?: string; status?: string; search?: string }
  ) {
    let query = db('teachers').where({ 'teachers.institute_id': instituteId });

    if (filters?.departmentId) {
      query = query.andWhere({ 'teachers.department_id': filters.departmentId });
    }
    if (filters?.status) {
      query = query.andWhere({ 'teachers.status': filters.status });
    }
    if (filters?.search) {
      const s = `%${filters.search.trim()}%`;
      query = query.andWhere((builder) => {
        builder
          .whereILike('teachers.name', s)
          .orWhereILike('teachers.employee_id', s)
          .orWhereILike('teachers.email', s);
      });
    }

    const rows = await query.orderBy('teachers.name', 'asc');

    return rows.map((r) => ({
      id: r.id,
      employeeId: r.employee_id,
      name: r.name,
      email: r.email,
      phone: r.phone || '',
      departmentId: r.department_id,
      designation: r.designation || 'Assistant Professor',
      status: r.status as 'active' | 'inactive' | 'on_leave',
    }));
  }

  public async getTeacherById(instituteId: string, id: string) {
    const teacher = await db('teachers')
      .where({ id, institute_id: instituteId })
      .first();

    if (!teacher) {
      const err: any = new Error('Teacher not found.');
      err.statusCode = 404;
      throw err;
    }

    // Also fetch assigned subjects & sections
    const assignments = await db('subject_assignments')
      .where({ 'subject_assignments.teacher_id': id, 'subject_assignments.institute_id': instituteId })
      .join('subjects', 'subject_assignments.subject_id', 'subjects.id')
      .join('sections', 'subject_assignments.section_id', 'sections.id')
      .select(
        'subject_assignments.id as assignment_id',
        'subjects.id as subject_id',
        'subjects.code as subject_code',
        'subjects.name as subject_name',
        'sections.id as section_id',
        'sections.name as section_name'
      );

    return {
      id: teacher.id,
      employeeId: teacher.employee_id,
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone || '',
      departmentId: teacher.department_id,
      designation: teacher.designation || 'Assistant Professor',
      status: teacher.status as 'active' | 'inactive' | 'on_leave',
      assignments: assignments.map((a: any) => ({
        assignmentId: a.assignment_id,
        subjectId: a.subject_id,
        subjectCode: a.subject_code,
        subjectName: a.subject_name,
        sectionId: a.section_id,
        sectionName: a.section_name,
      })),
    };
  }

  public async createTeacher(
    instituteId: string,
    data: {
      employeeId: string;
      name: string;
      email: string;
      phone?: string;
      departmentId: string;
      designation?: string;
      status?: 'active' | 'inactive' | 'on_leave';
      initialPassword?: string;
    },
    performedByUserId?: string
  ) {
    const cleanEmpId = data.employeeId.trim().toUpperCase();
    const cleanEmail = data.email.trim().toLowerCase();

    // Check duplicate employee_id in this institute
    const existingEmp = await db('teachers')
      .where({ institute_id: instituteId })
      .andWhereRaw('UPPER(employee_id) = ?', [cleanEmpId])
      .first();

    if (existingEmp) {
      const err: any = new Error(`Teacher with Employee ID "${cleanEmpId}" already exists.`);
      err.statusCode = 409;
      throw err;
    }

    // Check duplicate user email in this institute
    const existingUser = await db('users')
      .where({ institute_id: instituteId })
      .andWhereRaw('LOWER(email) = ?', [cleanEmail])
      .first();

    if (existingUser) {
      const err: any = new Error(`User account with email "${cleanEmail}" already exists.`);
      err.statusCode = 409;
      throw err;
    }

    const teacherId = uuidv4();
    const userId = uuidv4();
    const passwordHash = await bcrypt.hash(data.initialPassword || 'Teacher@123', 10);

    await db.transaction(async (trx) => {
      // Create user
      await trx('users').insert({
        id: userId,
        institute_id: instituteId,
        role: 'teacher',
        email: cleanEmail,
        password_hash: passwordHash,
        name: data.name.trim(),
        status: data.status === 'inactive' ? 'inactive' : 'active',
      });

      // Create teacher
      await trx('teachers').insert({
        id: teacherId,
        institute_id: instituteId,
        user_id: userId,
        employee_id: cleanEmpId,
        name: data.name.trim(),
        email: cleanEmail,
        phone: data.phone?.trim() || null,
        department_id: data.departmentId,
        designation: data.designation?.trim() || 'Assistant Professor',
        status: data.status || 'active',
      });
    });

    if (performedByUserId) {
      await logAuditAction({
        instituteId,
        userId: performedByUserId,
        action: 'CREATE_TEACHER',
        targetType: 'teachers',
        targetId: teacherId,
        details: { employeeId: cleanEmpId, name: data.name, email: cleanEmail },
      });
    }

    return {
      id: teacherId,
      employeeId: cleanEmpId,
      name: data.name.trim(),
      email: cleanEmail,
      phone: data.phone?.trim() || '',
      departmentId: data.departmentId,
      designation: data.designation?.trim() || 'Assistant Professor',
      status: data.status || 'active',
    };
  }

  public async updateTeacher(
    instituteId: string,
    id: string,
    data: {
      employeeId?: string;
      name?: string;
      email?: string;
      phone?: string;
      departmentId?: string;
      designation?: string;
      status?: 'active' | 'inactive' | 'on_leave';
    },
    performedByUserId?: string
  ) {
    const existing = await db('teachers')
      .where({ id, institute_id: instituteId })
      .first();

    if (!existing) {
      const err: any = new Error('Teacher not found.');
      err.statusCode = 404;
      throw err;
    }

    const updateTeacherData: any = {};
    if (data.employeeId) updateTeacherData.employee_id = data.employeeId.trim().toUpperCase();
    if (data.name) updateTeacherData.name = data.name.trim();
    if (data.email) updateTeacherData.email = data.email.trim().toLowerCase();
    if (data.phone !== undefined) updateTeacherData.phone = data.phone.trim() || null;
    if (data.departmentId) updateTeacherData.department_id = data.departmentId;
    if (data.designation !== undefined) updateTeacherData.designation = data.designation.trim() || 'Assistant Professor';
    if (data.status) updateTeacherData.status = data.status;
    updateTeacherData.updated_at = db.fn.now();

    await db.transaction(async (trx) => {
      await trx('teachers')
        .where({ id, institute_id: instituteId })
        .update(updateTeacherData);

      // Sync user table
      if (existing.user_id) {
        const userUpdate: any = {};
        if (data.name) userUpdate.name = data.name.trim();
        if (data.email) userUpdate.email = data.email.trim().toLowerCase();
        if (data.status) userUpdate.status = data.status === 'inactive' ? 'inactive' : 'active';
        if (Object.keys(userUpdate).length > 0) {
          userUpdate.updated_at = db.fn.now();
          await trx('users').where({ id: existing.user_id }).update(userUpdate);
        }
      }
    });

    if (performedByUserId) {
      await logAuditAction({
        instituteId,
        userId: performedByUserId,
        action: 'UPDATE_TEACHER',
        targetType: 'teachers',
        targetId: id,
        details: updateTeacherData,
      });
    }

    return this.getTeacherById(instituteId, id);
  }

  public async deleteTeacher(instituteId: string, id: string, performedByUserId?: string) {
    const teacher = await db('teachers')
      .where({ id, institute_id: instituteId })
      .first();

    if (!teacher) {
      const err: any = new Error('Teacher not found.');
      err.statusCode = 404;
      throw err;
    }

    await db.transaction(async (trx) => {
      await trx('teachers').where({ id, institute_id: instituteId }).delete();
      if (teacher.user_id) {
        await trx('users').where({ id: teacher.user_id }).delete();
      }
    });

    if (performedByUserId) {
      await logAuditAction({
        instituteId,
        userId: performedByUserId,
        action: 'DELETE_TEACHER',
        targetType: 'teachers',
        targetId: id,
      });
    }

    return { success: true };
  }
}

export const teacherService = new TeacherService();
