import { Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics.service';
import { AuthenticatedRequest } from '../types';

export class AnalyticsController {
  public async getAnalytics(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const {
        departmentId,
        courseId,
        semesterId,
        sectionId,
        teacherId,
        subjectId,
        month,
        academicYear,
      } = req.query;

      const data = await analyticsService.getAnalytics(req.instituteId!, {
        departmentId: departmentId as string,
        courseId: courseId as string,
        semesterId: semesterId as string,
        sectionId: sectionId as string,
        teacherId: teacherId as string,
        subjectId: subjectId as string,
        month: month as string,
        academicYear: academicYear as string,
      });

      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
}

export const analyticsController = new AnalyticsController();
