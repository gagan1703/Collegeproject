import { Response, NextFunction } from 'express';
import { attendanceService } from '../services/attendance.service';
import { AuthenticatedRequest } from '../types';

export class AttendanceController {
  public async getSessions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { date, teacherId, sectionId, subjectId } = req.query;
      const data = await attendanceService.getSessions(req.instituteId!, {
        date: date as string,
        teacherId: teacherId as string,
        sectionId: sectionId as string,
        subjectId: subjectId as string,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async getSessionById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await attendanceService.getSessionById(req.instituteId!, req.params.id as string);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createSession(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const teacherId = req.user?.teacherId || req.body.teacherId || req.user?.userId;
      const data = await attendanceService.createSession(req.instituteId!, req.body, teacherId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async getRecords(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { sessionId, sectionId } = req.query;
      if (!sessionId) {
        return res.status(400).json({ success: false, message: 'sessionId query parameter is required' });
      }
      const data = await attendanceService.getSessionAttendance(
        req.instituteId!,
        sessionId as string,
        sectionId as string
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async saveAttendance(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const markedBy = req.user?.teacherId || req.user?.userId || 'system';
      const data = await attendanceService.saveAttendance(req.instituteId!, req.body, markedBy);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async editAttendanceRecord(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const { status, reason } = req.body;
      const changedBy = req.user?.teacherId || req.user?.userId || 'system';
      const data = await attendanceService.editAttendanceRecord(
        req.instituteId!,
        id,
        status,
        reason,
        changedBy
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async getMonitoring(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { date, teacherId, sectionId, subjectId } = req.query;
      const data = await attendanceService.getSessionsWithAttendanceInfo(req.instituteId!, {
        date: date as string,
        teacherId: teacherId as string,
        sectionId: sectionId as string,
        subjectId: subjectId as string,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async getHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { teacherId, subjectId, sectionId, startDate, endDate } = req.query;
      const data = await attendanceService.getAttendanceHistory(req.instituteId!, {
        teacherId: teacherId as string,
        subjectId: subjectId as string,
        sectionId: sectionId as string,
        startDate: startDate as string,
        endDate: endDate as string,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
}

export const attendanceController = new AttendanceController();
