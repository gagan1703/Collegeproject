import { Response, NextFunction } from 'express';
import { teacherService } from '../services/teacher.service';
import { AuthenticatedRequest } from '../types';

export class TeacherController {
  public async getTeachers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { departmentId, status, search } = req.query;
      const data = await teacherService.getTeachers(req.instituteId!, {
        departmentId: departmentId as string,
        status: status as string,
        search: search as string,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async getTeacherById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await teacherService.getTeacherById(req.instituteId!, req.params.id as string);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createTeacher(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await teacherService.createTeacher(req.instituteId!, req.body, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async updateTeacher(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await teacherService.updateTeacher(req.instituteId!, req.params.id as string, req.body, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async deleteTeacher(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await teacherService.deleteTeacher(req.instituteId!, req.params.id as string, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
}

export const teacherController = new TeacherController();
