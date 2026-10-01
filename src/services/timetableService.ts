import { TimetableSlot, DayOfWeek } from '../types';
import apiClient from './apiClient';

class TimetableService {
  public async getTimetableSlots(filters?: {
    teacherId?: string;
    sectionId?: string;
    day?: DayOfWeek;
    subjectId?: string;
  }): Promise<TimetableSlot[]> {
    const params: Record<string, string> = {};
    if (filters?.teacherId) params.teacherId = filters.teacherId;
    if (filters?.sectionId) params.sectionId = filters.sectionId;
    if (filters?.day) params.day = filters.day;
    if (filters?.subjectId) params.subjectId = filters.subjectId;

    const res = await apiClient.get('/timetable', { params });
    return res.data.data;
  }

  public async addTimetableSlot(slot: Omit<TimetableSlot, 'id'>): Promise<TimetableSlot> {
    const res = await apiClient.post('/timetable', slot);
    return res.data.data;
  }

  public async updateTimetableSlot(id: string, data: Partial<TimetableSlot>): Promise<TimetableSlot> {
    const res = await apiClient.put(`/timetable/${id}`, data);
    return res.data.data;
  }

  public async deleteTimetableSlot(id: string): Promise<boolean> {
    await apiClient.delete(`/timetable/${id}`);
    return true;
  }
}

export const timetableService = new TimetableService();
