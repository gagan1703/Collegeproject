import { Router } from 'express';
import { attendanceController } from '../controllers/attendance.controller';
import { authenticateJwt } from '../middleware/auth.middleware';
import { enforceTenant } from '../middleware/tenant.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  createSessionSchema,
  saveAttendanceSchema,
  editAttendanceRecordSchema,
} from '../validators/attendance.validator';

const router = Router();

router.use(authenticateJwt);
router.use(enforceTenant);

router.get('/sessions', (req, res, next) => attendanceController.getSessions(req as any, res, next));
router.get('/sessions/:id', (req, res, next) => attendanceController.getSessionById(req as any, res, next));
router.post('/sessions', validateBody(createSessionSchema), (req, res, next) =>
  attendanceController.createSession(req as any, res, next)
);

router.get('/records', (req, res, next) => attendanceController.getRecords(req as any, res, next));
router.post('/records', validateBody(saveAttendanceSchema), (req, res, next) =>
  attendanceController.saveAttendance(req as any, res, next)
);
router.put('/records/:id', validateBody(editAttendanceRecordSchema.omit({ recordId: true })), (req, res, next) =>
  attendanceController.editAttendanceRecord(req as any, res, next)
);

router.get('/monitoring', (req, res, next) => attendanceController.getMonitoring(req as any, res, next));
router.get('/history', (req, res, next) => attendanceController.getHistory(req as any, res, next));

export default router;
