import { Request, Response, NextFunction } from 'express';

export function enforceTenant(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || !req.user.instituteId) {
    res.status(401).json({
      success: false,
      message: 'Multi-tenant context missing. Institute identity could not be verified.',
    });
    return;
  }

  // Set the tenant scope strictly from the verified JWT payload
  req.instituteId = req.user.instituteId;
  next();
}
