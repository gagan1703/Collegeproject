import { Router } from 'express';
import { academicController } from '../controllers/academic.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { instituteSettingsSchema } from '../validators/academic.validator';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);

router.get('/settings', (req, res, next) => academicController.getSettings(req as any, res, next));
router.put('/settings', requireRole('admin'), validateBody(instituteSettingsSchema), (req, res, next) =>
  academicController.updateSettings(req as any, res, next)
);

export default router;
