import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validateBody } from '../middleware/validate.middleware';
import { registerInstituteSchema, loginSchema, refreshTokenSchema } from '../validators/auth.validator';
import { authenticateJwt } from '../middleware/auth.middleware';
import { authLimiter } from '../middleware/rateLimit.middleware';

const router = Router();

// Public routes
router.post('/register-institute', authLimiter, validateBody(registerInstituteSchema), (req, res, next) =>
  authController.registerInstitute(req, res, next)
);

router.get('/institute/:code', (req, res, next) =>
  authController.verifyInstituteCode(req, res, next)
);

router.post('/login', authLimiter, validateBody(loginSchema), (req, res, next) =>
  authController.login(req, res, next)
);

router.post('/refresh', validateBody(refreshTokenSchema), (req, res, next) =>
  authController.refresh(req, res, next)
);

// Protected routes
router.post('/logout', authenticateJwt, (req, res, next) =>
  authController.logout(req as any, res, next)
);

router.get('/me', authenticateJwt, (req, res, next) =>
  authController.getMe(req as any, res, next)
);

export default router;
