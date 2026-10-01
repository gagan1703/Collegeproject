import { Router } from 'express';
import { studentController } from '../controllers/student.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createStudentSchema, updateStudentSchema } from '../validators/student.validator';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);

router.get('/', (req, res, next) => studentController.getStudents(req as any, res, next));
router.get('/:id', (req, res, next) => studentController.getStudentById(req as any, res, next));
router.post('/', requireRole('admin'), validateBody(createStudentSchema), (req, res, next) =>
  studentController.createStudent(req as any, res, next)
);
router.put('/:id', requireRole('admin'), validateBody(updateStudentSchema), (req, res, next) =>
  studentController.updateStudent(req as any, res, next)
);
router.delete('/:id', requireRole('admin'), (req, res, next) =>
  studentController.deleteStudent(req as any, res, next)
);

export default router;
