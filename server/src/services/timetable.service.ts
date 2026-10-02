import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/knex';
import { logAuditAction } from './audit.service';

export class TimetableService {
  public async getTimetableSlots(
    instituteId: string,
    filters?: {
      day?: string;
      teacherId?: string;
      sectionId?: string;
      subjectId?: string;
    }
  ) {
    let query = db('timetable_entries').where({ institute_id: instituteId });

    if (filters?.day) query = query.andWhere({ day: filters.day });
    if (filters?.teacherId) query = query.andWhere({ teacher_id: filters.teacherId });
    if (filters?.sectionId) query = query.andWhere({ section_id: filters.sectionId });
    if (filters?.subjectId) query = query.andWhere({ subject_id: filters.subjectId });

    const rows = await query.orderBy('start_time', 'asc');

    return rows.map((r) => ({
      id: r.id,
      day: r.day,
      subjectId: r.subject_id,
      teacherId: r.teacher_id,
      sectionId: r.section_id,
      startTime: r.start_time,
      endTime: r.end_time,
      room: r.room,
    }));
  }

  public async getSlotById(instituteId: string, id: string) {
    const r = await db('timetable_entries').where({ id, institute_id: instituteId }).first();
    if (!r) {
      const err: any = new Error('Timetable slot not found.');
      err.statusCode = 404;
      throw err;
    }
    return {
      id: r.id,
      day: r.day,
      subjectId: r.subject_id,
      teacherId: r.teacher_id,
      sectionId: r.section_id,
      startTime: r.start_time,
      endTime: r.end_time,
      room: r.room,
    };
  }

  public async createSlot(
    instituteId: string,
    data: {
      day: string;
      subjectId: string;
      teacherId: string;
      sectionId: string;
      startTime: string;
      endTime: string;
      room: string;
    },
    userId?: string
  ) {
    const id = uuidv4();
    await db('timetable_entries').insert({
      id,
      institute_id: instituteId,
      day: data.day,
      subject_id: data.subjectId,
      teacher_id: data.teacherId,
      section_id: data.sectionId,
      start_time: data.startTime,
      end_time: data.endTime,
      room: data.room,
    });

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'CREATE_TIMETABLE_SLOT',
        targetType: 'timetable_entries',
        targetId: id,
        details: data,
      });
    }

    return {
      id,
      day: data.day,
      subjectId: data.subjectId,
      teacherId: data.teacherId,
      sectionId: data.sectionId,
      startTime: data.startTime,
      endTime: data.endTime,
      room: data.room,
    };
  }

  public async updateSlot(
    instituteId: string,
    id: string,
    data: {
      day?: string;
      subjectId?: string;
      teacherId?: string;
      sectionId?: string;
      startTime?: string;
      endTime?: string;
      room?: string;
    },
    userId?: string
  ) {
    const updateData: any = {};
    if (data.day) updateData.day = data.day;
    if (data.subjectId) updateData.subject_id = data.subjectId;
    if (data.teacherId) updateData.teacher_id = data.teacherId;
    if (data.sectionId) updateData.section_id = data.sectionId;
    if (data.startTime) updateData.start_time = data.startTime;
    if (data.endTime) updateData.end_time = data.endTime;
    if (data.room) updateData.room = data.room;
    updateData.updated_at = db.fn.now();

    const count = await db('timetable_entries').where({ id, institute_id: instituteId }).update(updateData);
    if (!count) {
      const err: any = new Error('Timetable slot not found.');
      err.statusCode = 404;
      throw err;
    }

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'UPDATE_TIMETABLE_SLOT',
        targetType: 'timetable_entries',
        targetId: id,
        details: updateData,
      });
    }

    return this.getSlotById(instituteId, id);
  }

  public async deleteSlot(instituteId: string, id: string, userId?: string) {
    const deleted = await db('timetable_entries').where({ id, institute_id: instituteId }).delete();
    if (!deleted) {
      const err: any = new Error('Timetable slot not found.');
      err.statusCode = 404;
      throw err;
    }

    if (userId) {
      await logAuditAction({
        instituteId,
        userId,
        action: 'DELETE_TIMETABLE_SLOT',
        targetType: 'timetable_entries',
        targetId: id,
      });
    }

    return { success: true };
  }
}

export const timetableService = new TimetableService();
