import { Response, NextFunction } from 'express';
import { academicService } from '../services/academic.service';
import { AuthenticatedRequest } from '../types';

export class AcademicController {
  // ==================== DEPARTMENTS ====================
  public async getDepartments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.getDepartments(req.instituteId!);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createDepartment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.createDepartment(req.instituteId!, req.body, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async updateDepartment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.updateDepartment(req.instituteId!, req.params.id as string, req.body, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async deleteDepartment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.deleteDepartment(req.instituteId!, req.params.id as string, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  // ==================== COURSES ====================
  public async getCourses(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { departmentId } = req.query;
      const data = await academicService.getCourses(req.instituteId!, departmentId as string);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createCourse(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.createCourse(req.instituteId!, req.body, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async updateCourse(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.updateCourse(req.instituteId!, req.params.id as string, req.body, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async deleteCourse(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.deleteCourse(req.instituteId!, req.params.id as string, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  // ==================== SEMESTERS ====================
  public async getSemesters(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { courseId } = req.query;
      const data = await academicService.getSemesters(req.instituteId!, courseId as string);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createSemester(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.createSemester(req.instituteId!, req.body, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async updateSemester(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.updateSemester(req.instituteId!, req.params.id as string, req.body, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async deleteSemester(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.deleteSemester(req.instituteId!, req.params.id as string, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  // ==================== SECTIONS ====================
  public async getSections(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { semesterId } = req.query;
      const data = await academicService.getSections(req.instituteId!, semesterId as string);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async createSection(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.createSection(req.instituteId!, req.body, req.user?.userId);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async updateSection(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.updateSection(req.instituteId!, req.params.id as string, req.body, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async deleteSection(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.deleteSection(req.instituteId!, req.params.id as string, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  // ==================== INSTITUTE SETTINGS ====================
  public async getSettings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.getInstituteSettings(req.instituteId!);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }

  public async updateSettings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const data = await academicService.updateInstituteSettings(req.instituteId!, req.body, req.user?.userId);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  }
}

export const academicController = new AcademicController();
