import { Router } from 'express';
import { teacherController } from '../controllers/teacher.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createTeacherSchema, updateTeacherSchema } from '../validators/teacher.validator';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);

router.get('/', (req, res, next) => teacherController.getTeachers(req as any, res, next));
router.get('/:id', (req, res, next) => teacherController.getTeacherById(req as any, res, next));
router.post('/', requireRole('admin'), validateBody(createTeacherSchema), (req, res, next) =>
  teacherController.createTeacher(req as any, res, next)
);
router.put('/:id', requireRole('admin'), validateBody(updateTeacherSchema), (req, res, next) =>
  teacherController.updateTeacher(req as any, res, next)
);
router.delete('/:id', requireRole('admin'), (req, res, next) =>
  teacherController.deleteTeacher(req as any, res, next)
);

export default router;
