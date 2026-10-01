import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);

router.get('/monthly', (req, res, next) => reportController.getMonthlyReports(req as any, res, next));
router.get('/export/csv', (req, res, next) => reportController.exportCSV(req as any, res, next));

export default router;
