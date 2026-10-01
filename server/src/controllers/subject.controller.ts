import { Response, NextFunction } from 'express';
import { subjectService } from '../services/subject.service';
import { AuthenticatedRequest } from '../types';

export class SubjectController {
  // ==================== SUBJECTS ====================
  public async getSubjects(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await subjectService.getSubjects(req.instituteId!);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async getSubjectById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await subjectService.getSubjectById(req.instituteId!, req.params.id as string);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createSubject(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await subjectService.createSubject(req.instituteId!, req.body, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async updateSubject(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await subjectService.updateSubject(req.instituteId!, req.params.id as string, req.body, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async deleteSubject(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await subjectService.deleteSubject(req.instituteId!, req.params.id as string, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  // ==================== ASSIGNMENTS ====================
  public async getAssignments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { teacherId, sectionId, subjectId, courseId, semesterId, academicYear } = req.query;
      const data = await subjectService.getAssignments(req.instituteId!, {
        teacherId: teacherId as string,
        sectionId: sectionId as string,
        subjectId: subjectId as string,
        courseId: courseId as string,
        semesterId: semesterId as string,
        academicYear: academicYear as string,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createAssignment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await subjectService.createAssignment(req.instituteId!, req.body, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async deleteAssignment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await subjectService.deleteAssignment(req.instituteId!, req.params.id as string, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
}

export const subjectController = new SubjectController();
