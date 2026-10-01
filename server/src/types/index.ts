import { Request } from 'express';
import { TokenPayload } from '../utils/token';

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
      instituteId?: string;
    }
  }
}

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
  instituteId?: string;
}

export type UserRole = 'admin' | 'teacher';
export type AttendanceStatus = 'present' | 'absent';
export type SessionType = 'regular' | 'extra';
export type DuplicateAction = 'skip' | 'update' | 'cancel';

export interface ImportPreviewRow {
  rowNumber: number;
  data: Record<string, any>;
  errors: string[];
  isDuplicate: boolean;
  duplicateDetails?: string;
}

export interface ImportResultSummary {
  totalProcessed: number;
  imported: number;
  updated: number;
  skipped: number;
  failed: number;
  errors: { row: number; reason: string }[];
}
