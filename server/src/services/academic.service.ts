import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/knex';
import { logAuditAction } from './audit.service';

export class AcademicService {
  // ==================== DEPARTMENTS ====================
  public async getDepartments(instituteId: string) {
    const rows = await db('departments')
      .where({ institute_id: instituteId })
      .orderBy('code', 'asc');

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      code: r.code,
      description: r.description || '',
    }));
  }

  public async createDepartment(
    instituteId: string,
    data: { code: string; name: string; description?: string },
    userId?: string
  ) {
    const id = uuidv4();
    const cleanCode = data.code.trim().toUpperCase();

    const existing = await db('departments')
      .where({ institute_id: instituteId })
      .andWhereRaw('UPPER(code) = ?', [cleanCode])
      .first();

    if (existing) {
      const err: any = new Error(`Department code "${cleanCode}" already exists.`);
      err.statusCode = 409;
      throw err;
    }

    await db('departments').insert({
      id,
      institute_id: instituteId,
      code: cleanCode,
      name: data.name.trim(),
      description: data.description?.trim() || null,
    });

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'CREATE_DEPARTMENT',
        targetType: 'departments',
        targetId: id,
        details: { code: cleanCode, name: data.name },
      });
    }

    return {
      id,
      code: cleanCode,
      name: data.name.trim(),
      description: data.description?.trim() || '',
    };
  }

  public async updateDepartment(
    instituteId: string,
    id: string,
    data: { code?: string; name?: string; description?: string },
    userId?: string
  ) {
    const updateData: any = {};
    if (data.code) updateData.code = data.code.trim().toUpperCase();
    if (data.name) updateData.name = data.name.trim();
    if (data.description !== undefined) updateData.description = data.description.trim() || null;
    updateData.updated_at = db.fn.now();

    const count = await db('departments')
      .where({ id, institute_id: instituteId })
      .update(updateData);

    if (!count) {
      const err: any = new Error('Department not found.');
      err.statusCode = 404;
      throw err;
    }

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'UPDATE_DEPARTMENT',
        targetType: 'departments',
        targetId: id,
        details: updateData,
      });
    }

    const updated = await db('departments').where({ id, institute_id: instituteId }).first();
    return {
      id: updated.id,
      code: updated.code,
      name: updated.name,
      description: updated.description || '',
    };
  }

  public async deleteDepartment(instituteId: string, id: string, userId?: string) {
    const deleted = await db('departments').where({ id, institute_id: instituteId }).delete();
    if (!deleted) {
      const err: any = new Error('Department not found.');
      err.statusCode = 404;
      throw err;
    }
    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'DELETE_DEPARTMENT',
        targetType: 'departments',
        targetId: id,
      });
    }
    return { success: true };
  }

  // ==================== COURSES ====================
  public async getCourses(instituteId: string, departmentId?: string) {
    const query = db('courses').where({ institute_id: instituteId });
    if (departmentId) {
      query.andWhere({ department_id: departmentId });
    }
    const rows = await query.orderBy('code', 'asc');

    return rows.map((r) => ({
      id: r.id,
      departmentId: r.department_id,
      code: r.code,
      name: r.name,
      duration: r.duration,
      degree: r.degree || 'B.Tech',
    }));
  }

  public async createCourse(
    instituteId: string,
    data: { departmentId: string; code: string; name: string; duration?: number; degree?: string },
    userId?: string
  ) {
    const id = uuidv4();
    const cleanCode = data.code.trim().toUpperCase();

    const existing = await db('courses')
      .where({ institute_id: instituteId })
      .andWhereRaw('UPPER(code) = ?', [cleanCode])
      .first();

    if (existing) {
      const err: any = new Error(`Course code "${cleanCode}" already exists.`);
      err.statusCode = 409;
      throw err;
    }

    await db('courses').insert({
      id,
      institute_id: instituteId,
      department_id: data.departmentId,
      code: cleanCode,
      name: data.name.trim(),
      duration: data.duration ?? 4,
      degree: data.degree?.trim() || 'B.Tech',
    });

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'CREATE_COURSE',
        targetType: 'courses',
        targetId: id,
        details: { code: cleanCode, name: data.name },
      });
    }

    return {
      id,
      departmentId: data.departmentId,
      code: cleanCode,
      name: data.name.trim(),
      duration: data.duration ?? 4,
      degree: data.degree?.trim() || 'B.Tech',
    };
  }

  public async updateCourse(
    instituteId: string,
    id: string,
    data: { departmentId?: string; code?: string; name?: string; duration?: number; degree?: string },
    userId?: string
  ) {
    const updateData: any = {};
    if (data.departmentId) updateData.department_id = data.departmentId;
    if (data.code) updateData.code = data.code.trim().toUpperCase();
    if (data.name) updateData.name = data.name.trim();
    if (data.duration !== undefined) updateData.duration = data.duration;
    if (data.degree) updateData.degree = data.degree.trim();
    updateData.updated_at = db.fn.now();

    const count = await db('courses').where({ id, institute_id: instituteId }).update(updateData);
    if (!count) {
      const err: any = new Error('Course not found.');
      err.statusCode = 404;
      throw err;
    }

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'UPDATE_COURSE',
        targetType: 'courses',
        targetId: id,
        details: updateData,
      });
    }

    const updated = await db('courses').where({ id, institute_id: instituteId }).first();
    return {
      id: updated.id,
      departmentId: updated.department_id,
      code: updated.code,
      name: updated.name,
      duration: updated.duration,
      degree: updated.degree,
    };
  }

  public async deleteCourse(instituteId: string, id: string, userId?: string) {
    const deleted = await db('courses').where({ id, institute_id: instituteId }).delete();
    if (!deleted) {
      const err: any = new Error('Course not found.');
      err.statusCode = 404;
      throw err;
    }
    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'DELETE_COURSE',
        targetType: 'courses',
        targetId: id,
      });
    }
    return { success: true };
  }

  // ==================== SEMESTERS ====================
  public async getSemesters(instituteId: string, courseId?: string) {
    const query = db('semesters').where({ institute_id: instituteId });
    if (courseId) {
      query.andWhere({ course_id: courseId });
    }
    const rows = await query.orderBy('semester_number', 'asc');

    return rows.map((r) => ({
      id: r.id,
      courseId: r.course_id,
      semesterNumber: r.semester_number,
      academicYear: r.academic_year,
      startDate: r.start_date || '',
      endDate: r.end_date || '',
    }));
  }

  public async createSemester(
    instituteId: string,
    data: { courseId: string; semesterNumber: number; academicYear: string; startDate?: string; endDate?: string },
    userId?: string
  ) {
    const id = uuidv4();
    await db('semesters').insert({
      id,
      institute_id: instituteId,
      course_id: data.courseId,
      semester_number: data.semesterNumber,
      academic_year: data.academicYear.trim(),
      start_date: data.startDate?.trim() || null,
      end_date: data.endDate?.trim() || null,
    });

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'CREATE_SEMESTER',
        targetType: 'semesters',
        targetId: id,
        details: { courseId: data.courseId, semesterNumber: data.semesterNumber },
      });
    }

    return {
      id,
      courseId: data.courseId,
      semesterNumber: data.semesterNumber,
      academicYear: data.academicYear.trim(),
      startDate: data.startDate?.trim() || '',
      endDate: data.endDate?.trim() || '',
    };
  }

  public async updateSemester(
    instituteId: string,
    id: string,
    data: { courseId?: string; semesterNumber?: number; academicYear?: string; startDate?: string; endDate?: string },
    userId?: string
  ) {
    const updateData: any = {};
    if (data.courseId) updateData.course_id = data.courseId;
    if (data.semesterNumber !== undefined) updateData.semester_number = data.semesterNumber;
    if (data.academicYear) updateData.academic_year = data.academicYear.trim();
    if (data.startDate !== undefined) updateData.start_date = data.startDate.trim() || null;
    if (data.endDate !== undefined) updateData.end_date = data.endDate.trim() || null;
    updateData.updated_at = db.fn.now();

    const count = await db('semesters').where({ id, institute_id: instituteId }).update(updateData);
    if (!count) {
      const err: any = new Error('Semester not found.');
      err.statusCode = 404;
      throw err;
    }

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'UPDATE_SEMESTER',
        targetType: 'semesters',
        targetId: id,
        details: updateData,
      });
    }

    const updated = await db('semesters').where({ id, institute_id: instituteId }).first();
    return {
      id: updated.id,
      courseId: updated.course_id,
      semesterNumber: updated.semester_number,
      academicYear: updated.academic_year,
      startDate: updated.start_date || '',
      endDate: updated.end_date || '',
    };
  }

  public async deleteSemester(instituteId: string, id: string, userId?: string) {
    const deleted = await db('semesters').where({ id, institute_id: instituteId }).delete();
    if (!deleted) {
      const err: any = new Error('Semester not found.');
      err.statusCode = 404;
      throw err;
    }
    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'DELETE_SEMESTER',
        targetType: 'semesters',
        targetId: id,
      });
    }
    return { success: true };
  }

  // ==================== SECTIONS ====================
  public async getSections(instituteId: string, semesterId?: string) {
    const query = db('sections')
      .where({ 'sections.institute_id': instituteId })
      .leftJoin('students', function () {
        this.on('sections.id', '=', 'students.section_id').andOn('students.status', '=', db.raw('?', ['active']));
      })
      .select('sections.id', 'sections.semester_id', 'sections.name')
      .count('students.id as student_count')
      .groupBy('sections.id', 'sections.semester_id', 'sections.name')
      .orderBy('sections.name', 'asc');

    if (semesterId) {
      query.andWhere({ 'sections.semester_id': semesterId });
    }

    const rows = await query;

    return rows.map((r: any) => ({
      id: r.id,
      semesterId: r.semester_id,
      name: r.name,
      studentCount: Number(r.student_count || 0),
    }));
  }

  public async createSection(
    instituteId: string,
    data: { semesterId: string; name: string },
    userId?: string
  ) {
    const id = uuidv4();
    await db('sections').insert({
      id,
      institute_id: instituteId,
      semester_id: data.semesterId,
      name: data.name.trim(),
    });

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'CREATE_SECTION',
        targetType: 'sections',
        targetId: id,
        details: { semesterId: data.semesterId, name: data.name },
      });
    }

    return {
      id,
      semesterId: data.semesterId,
      name: data.name.trim(),
      studentCount: 0,
    };
  }

  public async updateSection(
    instituteId: string,
    id: string,
    data: { semesterId?: string; name?: string },
    userId?: string
  ) {
    const updateData: any = {};
    if (data.semesterId) updateData.semester_id = data.semesterId;
    if (data.name) updateData.name = data.name.trim();
    updateData.updated_at = db.fn.now();

    const count = await db('sections').where({ id, institute_id: instituteId }).update(updateData);
    if (!count) {
      const err: any = new Error('Section not found.');
      err.statusCode = 404;
      throw err;
    }

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'UPDATE_SECTION',
        targetType: 'sections',
        targetId: id,
        details: updateData,
      });
    }

    const updated = await db('sections').where({ id, institute_id: instituteId }).first();
    const studentCountRow = await db('students')
      .where({ section_id: id, institute_id: instituteId, status: 'active' })
      .count('id as count')
      .first();

    return {
      id: updated.id,
      semesterId: updated.semester_id,
      name: updated.name,
      studentCount: Number(studentCountRow?.count || 0),
    };
  }

  public async deleteSection(instituteId: string, id: string, userId?: string) {
    const deleted = await db('sections').where({ id, institute_id: instituteId }).delete();
    if (!deleted) {
      const err: any = new Error('Section not found.');
      err.statusCode = 404;
      throw err;
    }
    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'DELETE_SECTION',
        targetType: 'sections',
        targetId: id,
      });
    }
    return { success: true };
  }

  // ==================== INSTITUTE SETTINGS ====================
  public async getInstituteSettings(instituteId: string) {
    const institute = await db('institutes').where({ id: instituteId }).first();
    if (!institute) {
      const err: any = new Error('Institute not found.');
      err.statusCode = 404;
      throw err;
    }

    return {
      id: institute.id,
      name: institute.name,
      code: institute.code,
      email: institute.email,
      phone: institute.phone || '',
      address: institute.address || '',
      academicYear: institute.academic_year,
      collegeWorkingDays: institute.college_working_days,
      warningThreshold: institute.warning_threshold,
      criticalThreshold: institute.critical_threshold,
    };
  }

  public async updateInstituteSettings(
    instituteId: string,
    data: {
      name?: string;
      code?: string;
      email?: string;
      phone?: string;
      address?: string;
      academicYear?: string;
      collegeWorkingDays?: number;
      warningThreshold?: number;
      criticalThreshold?: number;
    },
    userId?: string
  ) {
    const updateData: any = {};
    if (data.name) updateData.name = data.name.trim();
    if (data.code) updateData.code = data.code.trim().toUpperCase();
    if (data.email) updateData.email = data.email.trim().toLowerCase();
    if (data.phone !== undefined) updateData.phone = data.phone.trim() || null;
    if (data.address !== undefined) updateData.address = data.address.trim() || null;
    if (data.academicYear) updateData.academic_year = data.academicYear.trim();
    if (data.collegeWorkingDays !== undefined) updateData.college_working_days = data.collegeWorkingDays;
    if (data.warningThreshold !== undefined) updateData.warning_threshold = data.warningThreshold;
    if (data.criticalThreshold !== undefined) updateData.critical_threshold = data.criticalThreshold;
    updateData.updated_at = db.fn.now();

    await db('institutes').where({ id: instituteId }).update(updateData);

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'UPDATE_INSTITUTE_SETTINGS',
        targetType: 'institutes',
        targetId: instituteId,
        details: updateData,
      });
    }

    return this.getInstituteSettings(instituteId);
  }
}

export const academicService = new AcademicService();
