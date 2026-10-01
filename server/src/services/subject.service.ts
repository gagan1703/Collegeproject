import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/knex';
import { logAuditAction } from './audit.service';

export class SubjectService {
  // ==================== SUBJECTS ====================
  public async getSubjects(instituteId: string) {
    const rows = await db('subjects')
      .where({ institute_id: instituteId })
      .orderBy('code', 'asc');

    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      credits: r.credits,
      description: r.description || '',
    }));
  }

  public async getSubjectById(instituteId: string, id: string) {
    const r = await db('subjects').where({ id, institute_id: instituteId }).first();
    if (!r) {
      const err: any = new Error('Subject not found.');
      err.statusCode = 404;
      throw err;
    }
    return {
      id: r.id,
      code: r.code,
      name: r.name,
      credits: r.credits,
      description: r.description || '',
    };
  }

  public async createSubject(
    instituteId: string,
    data: { code: string; name: string; credits?: number; description?: string },
    userId?: string
  ) {
    const cleanCode = data.code.trim().toUpperCase();

    const existing = await db('subjects')
      .where({ institute_id: instituteId })
      .andWhereRaw('UPPER(code) = ?', [cleanCode])
      .first();

    if (existing) {
      const err: any = new Error(`Subject code "${cleanCode}" already exists.`);
      err.statusCode = 409;
      throw err;
    }

    const id = uuidv4();
    await db('subjects').insert({
      id,
      institute_id: instituteId,
      code: cleanCode,
      name: data.name.trim(),
      credits: data.credits ?? 4,
      description: data.description?.trim() || null,
    });

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'CREATE_SUBJECT',
        targetType: 'subjects',
        targetId: id,
        details: { code: cleanCode, name: data.name },
      });
    }

    return {
      id,
      code: cleanCode,
      name: data.name.trim(),
      credits: data.credits ?? 4,
      description: data.description?.trim() || '',
    };
  }

  public async updateSubject(
    instituteId: string,
    id: string,
    data: { code?: string; name?: string; credits?: number; description?: string },
    userId?: string
  ) {
    const updateData: any = {};
    if (data.code) updateData.code = data.code.trim().toUpperCase();
    if (data.name) updateData.name = data.name.trim();
    if (data.credits !== undefined) updateData.credits = data.credits;
    if (data.description !== undefined) updateData.description = data.description.trim() || null;
    updateData.updated_at = db.fn.now();

    const count = await db('subjects').where({ id, institute_id: instituteId }).update(updateData);
    if (!count) {
      const err: any = new Error('Subject not found.');
      err.statusCode = 404;
      throw err;
    }

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'UPDATE_SUBJECT',
        targetType: 'subjects',
        targetId: id,
        details: updateData,
      });
    }

    return this.getSubjectById(instituteId, id);
  }

  public async deleteSubject(instituteId: string, id: string, userId?: string) {
    const deleted = await db('subjects').where({ id, institute_id: instituteId }).delete();
    if (!deleted) {
      const err: any = new Error('Subject not found.');
      err.statusCode = 404;
      throw err;
    }

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'DELETE_SUBJECT',
        targetType: 'subjects',
        targetId: id,
      });
    }

    return { success: true };
  }

  // ==================== SUBJECT ASSIGNMENTS ====================
  public async getAssignments(
    instituteId: string,
    filters?: {
      teacherId?: string;
      sectionId?: string;
      subjectId?: string;
      courseId?: string;
      semesterId?: string;
      academicYear?: string;
    }
  ) {
    let query = db('subject_assignments').where({ institute_id: instituteId });

    if (filters?.teacherId) query = query.andWhere({ teacher_id: filters.teacherId });
    if (filters?.sectionId) query = query.andWhere({ section_id: filters.sectionId });
    if (filters?.subjectId) query = query.andWhere({ subject_id: filters.subjectId });
    if (filters?.courseId) query = query.andWhere({ course_id: filters.courseId });
    if (filters?.semesterId) query = query.andWhere({ semester_id: filters.semesterId });
    if (filters?.academicYear) query = query.andWhere({ academic_year: filters.academicYear });

    const rows = await query.orderBy('created_at', 'desc');

    return rows.map((r) => ({
      id: r.id,
      subjectId: r.subject_id,
      courseId: r.course_id,
      semesterId: r.semester_id,
      sectionId: r.section_id,
      teacherId: r.teacher_id,
      academicYear: r.academic_year,
    }));
  }

  public async createAssignment(
    instituteId: string,
    data: {
      subjectId: string;
      courseId: string;
      semesterId: string;
      sectionId: string;
      teacherId: string;
      academicYear: string;
    },
    userId?: string
  ) {
    // Check if same assignment already exists
    const existing = await db('subject_assignments')
      .where({
        institute_id: instituteId,
        subject_id: data.subjectId,
        section_id: data.sectionId,
        teacher_id: data.teacherId,
        academic_year: data.academicYear.trim(),
      })
      .first();

    if (existing) {
      return {
        id: existing.id,
        subjectId: existing.subject_id,
        courseId: existing.course_id,
        semesterId: existing.semester_id,
        sectionId: existing.section_id,
        teacherId: existing.teacher_id,
        academicYear: existing.academic_year,
      };
    }

    const id = uuidv4();
    await db('subject_assignments').insert({
      id,
      institute_id: instituteId,
      subject_id: data.subjectId,
      course_id: data.courseId,
      semester_id: data.semesterId,
      section_id: data.sectionId,
      teacher_id: data.teacherId,
      academic_year: data.academicYear.trim(),
    });

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'CREATE_SUBJECT_ASSIGNMENT',
        targetType: 'subject_assignments',
        targetId: id,
        details: data,
      });
    }

    return {
      id,
      subjectId: data.subjectId,
      courseId: data.courseId,
      semesterId: data.semesterId,
      sectionId: data.sectionId,
      teacherId: data.teacherId,
      academicYear: data.academicYear.trim(),
    };
  }

  public async deleteAssignment(instituteId: string, id: string, userId?: string) {
    const deleted = await db('subject_assignments').where({ id, institute_id: instituteId }).delete();
    if (!deleted) {
      const err: any = new Error('Assignment not found.');
      err.statusCode = 404;
      throw err;
    }

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'DELETE_SUBJECT_ASSIGNMENT',
        targetType: 'subject_assignments',
        targetId: id,
      });
    }

    return { success: true };
  }
}

export const subjectService = new SubjectService();
