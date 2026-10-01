import { Response, NextFunction } from 'express';
import { reportService } from '../services/report.service';
import { AuthenticatedRequest } from '../types';

export class ReportController {
  public async getMonthlyReports(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const {
        month,
        academicYear,
        subjectId,
        sectionId,
        departmentId,
        courseId,
        semesterId,
        teacherId,
      } = req.query;

      if (!month || !academicYear) {
        return res.status(400).json({ success: false, message: 'month (YYYY-MM) and academicYear are required' });
      }

      const data = await reportService.getMonthlyReports(req.instituteId!, {
        month: month as string,
        academicYear: academicYear as string,
        subjectId: subjectId as string,
        sectionId: sectionId as string,
        departmentId: departmentId as string,
        courseId: courseId as string,
        semesterId: semesterId as string,
        teacherId: teacherId as string,
      });

      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async exportCSV(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const {
        month,
        academicYear,
        subjectId,
        sectionId,
        departmentId,
        courseId,
        semesterId,
        teacherId,
      } = req.query;

      if (!month || !academicYear) {
        return res.status(400).json({ success: false, message: 'month and academicYear are required' });
      }

      const reports = await reportService.getMonthlyReports(req.instituteId!, {
        month: month as string,
        academicYear: academicYear as string,
        subjectId: subjectId as string,
        sectionId: sectionId as string,
        departmentId: departmentId as string,
        courseId: courseId as string,
        semesterId: semesterId as string,
        teacherId: teacherId as string,
      });

      if (reports.length === 0) {
        return res.status(404).json({ success: false, message: 'No attendance data found for these criteria.' });
      }

      const csvContent = reports.length === 1
        ? reportService.generateCSV(reports[0])
        : reportService.generateBundleCSV(reports);

      const filename = reports.length === 1
        ? `Attendance_${reports[0].subjectCode}_${reports[0].sectionName}_${month}.csv`
        : `Attendance_Bundle_Report_${month}.csv`;

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csvContent);
    } catch (err) {
      next(err);
    }
  }
}

export const reportController = new ReportController();
