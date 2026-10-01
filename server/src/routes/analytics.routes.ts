import { Router } from 'express';
import { analyticsController } from '../controllers/analytics.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);

router.get('/', (req, res, next) => analyticsController.getAnalytics(req as any, res, next));

export default router;
