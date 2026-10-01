import { Router } from 'express';
import { timetableController } from '../controllers/timetable.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { timetableSchema } from '../validators/academic.validator';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);

router.get('/', (req, res, next) => timetableController.getTimetableSlots(req as any, res, next));
router.get('/:id', (req, res, next) => timetableController.getSlotById(req as any, res, next));
router.post('/', requireRole('admin'), validateBody(timetableSchema), (req, res, next) =>
  timetableController.createSlot(req as any, res, next)
);
router.put('/:id', requireRole('admin'), validateBody(timetableSchema.partial()), (req, res, next) =>
  timetableController.updateSlot(req as any, res, next)
);
router.delete('/:id', requireRole('admin'), (req, res, next) =>
  timetableController.deleteSlot(req as any, res, next)
);

export default router;
