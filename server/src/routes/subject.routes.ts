import { Router } from 'express';
import { subjectController } from '../controllers/subject.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { subjectSchema, subjectAssignmentSchema } from '../validators/academic.validator';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);

// Assignments
router.get('/assignments', (req, res, next) => subjectController.getAssignments(req as any, res, next));
router.post('/assignments', requireRole('admin'), validateBody(subjectAssignmentSchema), (req, res, next) =>
  subjectController.createAssignment(req as any, res, next)
);
router.delete('/assignments/:id', requireRole('admin'), (req, res, next) =>
  subjectController.deleteAssignment(req as any, res, next)
);

// Subjects
router.get('/', (req, res, next) => subjectController.getSubjects(req as any, res, next));
router.get('/:id', (req, res, next) => subjectController.getSubjectById(req as any, res, next));
router.post('/', requireRole('admin'), validateBody(subjectSchema), (req, res, next) =>
  subjectController.createSubject(req as any, res, next)
);
router.put('/:id', requireRole('admin'), validateBody(subjectSchema.partial()), (req, res, next) =>
  subjectController.updateSubject(req as any, res, next)
);
router.delete('/:id', requireRole('admin'), (req, res, next) =>
  subjectController.deleteSubject(req as any, res, next)
);

export default router;
