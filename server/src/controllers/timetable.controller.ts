import { Response, NextFunction } from 'express';
import { timetableService } from '../services/timetable.service';
import { AuthenticatedRequest } from '../types';

export class TimetableController {
  public async getTimetableSlots(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { day, teacherId, sectionId, subjectId } = req.query;
      const data = await timetableService.getTimetableSlots(req.instituteId!, {
        day: day as string,
        teacherId: teacherId as string,
        sectionId: sectionId as string,
        subjectId: subjectId as string,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async getSlotById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await timetableService.getSlotById(req.instituteId!, req.params.id as string);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createSlot(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await timetableService.createSlot(req.instituteId!, req.body, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async updateSlot(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await timetableService.updateSlot(req.instituteId!, req.params.id as string, req.body, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async deleteSlot(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await timetableService.deleteSlot(req.instituteId!, req.params.id as string, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
}

export const timetableController = new TimetableController();
