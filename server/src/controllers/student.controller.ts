import { Response, NextFunction } from 'express';
import { studentService } from '../services/student.service';
import { AuthenticatedRequest } from '../types';

export class StudentController {
  public async getStudents(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { departmentId, courseId, semesterId, sectionId, status, search } = req.query;
      const data = await studentService.getStudents(req.instituteId!, {
        departmentId: departmentId as string,
        courseId: courseId as string,
        semesterId: semesterId as string,
        sectionId: sectionId as string,
        status: status as string,
        search: search as string,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async getStudentById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await studentService.getStudentById(req.instituteId!, req.params.id as string);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createStudent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await studentService.createStudent(req.instituteId!, req.body, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async updateStudent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await studentService.updateStudent(req.instituteId!, req.params.id as string, req.body, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async deleteStudent(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await studentService.deleteStudent(req.instituteId!, req.params.id as string, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
}

export const studentController = new StudentController();
