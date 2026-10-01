import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { AuthenticatedRequest } from '../types';

export class AuthController {
  public async registerInstitute(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.registerInstitute({
        ...req.body,
        ip: req.ip,
      });
      res.status(201).json({
        success: true,
        message: 'Institute and administrator account registered successfully.',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  public async verifyInstituteCode(req: Request, res: Response, next: NextFunction) {
    try {
      const code = req.params.code as string;
      const result = await authService.verifyInstituteCode(code);
      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  public async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login({
        ...req.body,
        ip: req.ip,
      });
      res.json({
        success: true,
        message: 'Authenticated successfully.',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  public async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refresh(refreshToken);
      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  public async logout(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (req.user?.userId) {
        await authService.logout(req.user.userId);
      }
      res.json({
        success: true,
        message: 'Logged out successfully.',
      });
    } catch (err) {
      next(err);
    }
  }

  public async getMe(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user?.userId) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
      }
      const result = await authService.getMe(req.user.userId);
      res.json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();
