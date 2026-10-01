import { Router } from 'express';
import { importController } from '../controllers/import.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';
import { requireRole } from '../middleware/rbac.middleware';
import { uploadSingleSpreadsheet } from '../middleware/upload.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { confirmImportSchema } from '../validators/import.validator';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);
router.use(requireRole('admin'));

router.get('/template', (req, res, next) => importController.downloadTemplate(req as any, res, next));
router.post('/upload', uploadSingleSpreadsheet, (req, res, next) =>
  importController.uploadAndPreview(req as any, res, next)
);
router.post('/confirm', validateBody(confirmImportSchema), (req, res, next) =>
  importController.confirmImport(req as any, res, next)
);
router.post('/error-report', (req, res, next) =>
  importController.downloadErrorReport(req as any, res, next)
);

export default router;
