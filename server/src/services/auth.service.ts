import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/knex';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/token';
import { logAuditAction } from './audit.service';

export class AuthService {
  public async registerInstitute(data: {
    instituteName: string;
    instituteCode: string;
    email: string;
    phone?: string;
    address?: string;
    academicYear: string;
    adminName: string;
    adminEmail: string;
    adminPassword: string;
    ip?: string;
  }) {
    const sanitizedCode = data.instituteCode.trim().toUpperCase();

    // Check code uniqueness
    const existing = await db('institutes').whereRaw('UPPER(code) = ?', [sanitizedCode]).first();
    if (existing) {
      const err: any = new Error(`Institute code "${sanitizedCode}" is already in use. Please select a distinct code.`);
      err.statusCode = 409;
      throw err;
    }

    const instituteId = uuidv4();
    const adminId = uuidv4();
    const passwordHash = await bcrypt.hash(data.adminPassword, 10);

    await db.transaction(async (trx) => {
      // Insert Institute
      await trx('institutes').insert({
        id: instituteId,
        name: data.instituteName.trim(),
        code: sanitizedCode,
        email: data.email.trim().toLowerCase(),
        phone: data.phone || null,
        address: data.address || null,
        academic_year: data.academicYear.trim(),
        college_working_days: 22,
        warning_threshold: 75,
        critical_threshold: 60,
      });

      // Insert Initial Admin Account
      await trx('users').insert({
        id: adminId,
        institute_id: instituteId,
        role: 'admin',
        email: data.adminEmail.trim().toLowerCase(),
        password_hash: passwordHash,
        name: data.adminName.trim(),
        status: 'active',
      });
    });

    await logAuditAction({
      instituteId,
      userId: adminId,
      action: 'INSTITUTE_REGISTERED',
      targetType: 'institutes',
      targetId: instituteId,
      details: { instituteName: data.instituteName, code: sanitizedCode },
      ipAddress: data.ip,
    });

    const tokenPayload = {
      userId: adminId,
      instituteId,
      role: 'admin' as const,
      email: data.adminEmail.trim().toLowerCase(),
      name: data.adminName.trim(),
    };

    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken({ userId: adminId });

    // Store refresh token
    const tokenHash = await bcrypt.hash(refreshToken, 8);
    await db('refresh_tokens').insert({
      id: uuidv4(),
      user_id: adminId,
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      revoked: false,
    });

    return {
      institute: {
        id: instituteId,
        name: data.instituteName,
        code: sanitizedCode,
        academicYear: data.academicYear,
      },
      user: tokenPayload,
      accessToken,
      refreshToken,
    };
  }

  public async verifyInstituteCode(code: string) {
    const sanitizedCode = code.trim().toUpperCase();
    const institute = await db('institutes')
      .whereRaw('UPPER(code) = ?', [sanitizedCode])
      .select('id', 'name', 'code', 'email', 'phone', 'academic_year')
      .first();

    if (!institute) {
      const err: any = new Error(`No registered college found with code "${sanitizedCode}".`);
      err.statusCode = 404;
      throw err;
    }

    return {
      id: institute.id,
      name: institute.name,
      code: institute.code,
      academicYear: institute.academic_year,
    };
  }

  public async login(data: {
    instituteCode: string;
    identifier: string;
    password: string;
    ip?: string;
  }) {
    const sanitizedCode = data.instituteCode.trim().toUpperCase();
    const cleanIdentifier = data.identifier.trim();

    // 1. Verify Institute exists
    const institute = await db('institutes')
      .whereRaw('UPPER(code) = ?', [sanitizedCode])
      .first();

    if (!institute) {
      const err: any = new Error('Invalid college portal code.');
      err.statusCode = 401;
      throw err;
    }

    // 2. Identify User by Email OR Teacher Employee ID within this institute
    let user = await db('users')
      .where({ institute_id: institute.id })
      .andWhereRaw('LOWER(email) = ?', [cleanIdentifier.toLowerCase()])
      .first();

    let teacherRecord: any = null;

    if (!user) {
      // Check if identifier is an Employee ID
      teacherRecord = await db('teachers')
        .where({ institute_id: institute.id })
        .andWhereRaw('UPPER(employee_id) = ?', [cleanIdentifier.toUpperCase()])
        .first();

      if (teacherRecord && teacherRecord.user_id) {
        user = await db('users').where({ id: teacherRecord.user_id }).first();
      }
    } else if (user.role === 'teacher') {
      teacherRecord = await db('teachers')
        .where({ institute_id: institute.id, user_id: user.id })
        .first();
    }

    if (!user) {
      const err: any = new Error('Invalid login credentials for this institute.');
      err.statusCode = 401;
      throw err;
    }

    if (user.status !== 'active') {
      const err: any = new Error('This account has been deactivated or suspended.');
      err.statusCode = 403;
      throw err;
    }

    // 3. Verify Password
    const isPasswordValid = await bcrypt.compare(data.password, user.password_hash);
    if (!isPasswordValid) {
      const err: any = new Error('Invalid login credentials for this institute.');
      err.statusCode = 401;
      throw err;
    }

    // 4. Generate Tokens
    const tokenPayload = {
      userId: user.id,
      instituteId: institute.id,
      role: user.role as 'admin' | 'teacher',
      email: user.email,
      name: user.name,
      teacherId: teacherRecord ? teacherRecord.id : undefined,
      departmentId: teacherRecord ? teacherRecord.department_id : undefined,
    };

    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken({ userId: user.id });

    // Store refresh token
    const tokenHash = await bcrypt.hash(refreshToken, 8);
    await db('refresh_tokens').insert({
      id: uuidv4(),
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      revoked: false,
    });

    await logAuditAction({
      instituteId: institute.id,
      userId: user.id,
      action: 'USER_LOGIN',
      targetType: 'users',
      targetId: user.id,
      details: { role: user.role, identifier: cleanIdentifier },
      ipAddress: data.ip,
    });

    return {
      user: tokenPayload,
      institute: {
        id: institute.id,
        name: institute.name,
        code: institute.code,
        academicYear: institute.academic_year,
      },
      accessToken,
      refreshToken,
    };
  }

  public async refresh(refreshTokenStr: string) {
    let payload: { userId: string };
    try {
      payload = verifyRefreshToken(refreshTokenStr);
    } catch {
      const err: any = new Error('Invalid or expired refresh token.');
      err.statusCode = 401;
      throw err;
    }

    const user = await db('users').where({ id: payload.userId }).first();
    if (!user || user.status !== 'active') {
      const err: any = new Error('User account not found or deactivated.');
      err.statusCode = 401;
      throw err;
    }

    let teacherRecord: any = null;
    if (user.role === 'teacher') {
      teacherRecord = await db('teachers').where({ user_id: user.id }).first();
    }

    const tokenPayload = {
      userId: user.id,
      instituteId: user.institute_id,
      role: user.role as 'admin' | 'teacher',
      email: user.email,
      name: user.name,
      teacherId: teacherRecord?.id,
      departmentId: teacherRecord?.department_id,
    };

    const newAccessToken = signAccessToken(tokenPayload);
    return { accessToken: newAccessToken, user: tokenPayload };
  }

  public async logout(userId: string): Promise<void> {
    await db('refresh_tokens').where({ user_id: userId }).update({ revoked: true });
  }

  public async getMe(userId: string) {
    const user = await db('users').where({ id: userId }).first();
    if (!user) {
      const err: any = new Error('User not found.');
      err.statusCode = 404;
      throw err;
    }

    const institute = await db('institutes').where({ id: user.institute_id }).first();
    let teacherRecord: any = null;
    if (user.role === 'teacher') {
      teacherRecord = await db('teachers').where({ user_id: user.id }).first();
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        instituteId: user.institute_id,
        teacherId: teacherRecord?.id,
        departmentId: teacherRecord?.department_id,
        employeeId: teacherRecord?.employee_id,
      },
      institute: {
        id: institute?.id,
        name: institute?.name,
        code: institute?.code,
        academicYear: institute?.academic_year,
        collegeWorkingDays: institute?.college_working_days,
        warningThreshold: institute?.warning_threshold,
        criticalThreshold: institute?.critical_threshold,
      },
    };
  }
}

export const authService = new AuthService();
