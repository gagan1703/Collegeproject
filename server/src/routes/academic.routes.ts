import { Router } from 'express';
import { academicController } from '../controllers/academic.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  departmentSchema,
  courseSchema,
  semesterSchema,
  sectionSchema,
} from '../validators/academic.validator';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);

// Departments
router.get('/departments', (req, res, next) => academicController.getDepartments(req as any, res, next));
router.post('/departments', requireRole('admin'), validateBody(departmentSchema), (req, res, next) =>
  academicController.createDepartment(req as any, res, next)
);
router.put('/departments/:id', requireRole('admin'), validateBody(departmentSchema.partial()), (req, res, next) =>
  academicController.updateDepartment(req as any, res, next)
);
router.delete('/departments/:id', requireRole('admin'), (req, res, next) =>
  academicController.deleteDepartment(req as any, res, next)
);

// Courses
router.get('/courses', (req, res, next) => academicController.getCourses(req as any, res, next));
router.post('/courses', requireRole('admin'), validateBody(courseSchema), (req, res, next) =>
  academicController.createCourse(req as any, res, next)
);
router.put('/courses/:id', requireRole('admin'), validateBody(courseSchema.partial()), (req, res, next) =>
  academicController.updateCourse(req as any, res, next)
);
router.delete('/courses/:id', requireRole('admin'), (req, res, next) =>
  academicController.deleteCourse(req as any, res, next)
);

// Semesters
router.get('/semesters', (req, res, next) => academicController.getSemesters(req as any, res, next));
router.post('/semesters', requireRole('admin'), validateBody(semesterSchema), (req, res, next) =>
  academicController.createSemester(req as any, res, next)
);
router.put('/semesters/:id', requireRole('admin'), validateBody(semesterSchema.partial()), (req, res, next) =>
  academicController.updateSemester(req as any, res, next)
);
router.delete('/semesters/:id', requireRole('admin'), (req, res, next) =>
  academicController.deleteSemester(req as any, res, next)
);

// Sections
router.get('/sections', (req, res, next) => academicController.getSections(req as any, res, next));
router.post('/sections', requireRole('admin'), validateBody(sectionSchema), (req, res, next) =>
  academicController.createSection(req as any, res, next)
);
router.put('/sections/:id', requireRole('admin'), validateBody(sectionSchema.partial()), (req, res, next) =>
  academicController.updateSection(req as any, res, next)
);
router.delete('/sections/:id', requireRole('admin'), (req, res, next) =>
  academicController.deleteSection(req as any, res, next)
);

export default router;
