import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/knex';

export async function logAuditAction(params: {
  instituteId: string;
  userId?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  details?: Record<string, any> | string;
  ipAddress?: string;
}): Promise<void> {
  try {
    const detailsStr =
      typeof params.details === 'object' ? JSON.stringify(params.details) : params.details || null;

    await db('audit_logs').insert({
      id: uuidv4(),
      institute_id: params.instituteId,
      user_id: params.userId || null,
      action: params.action,
      target_type: params.targetType || null,
      target_id: params.targetId || null,
      details: detailsStr,
      ip_address: params.ipAddress || null,
    });
  } catch (err) {
    console.error('[Audit Log Error]', err);
  }
}
