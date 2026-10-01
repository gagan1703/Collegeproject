import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { db } from '../config/knex';
import { createSchema } from '../database/schema';
import { seedDatabase } from '../database/seed';

describe('Authentication & Multi-Tenant RBAC Integration Tests', () => {
  beforeAll(async () => {
    await createSchema(db);
    await seedDatabase(db);
  });

  it('verifies existing institute code AITS', async () => {
    const res = await request(app).get('/api/v1/auth/institute/AITS');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.code).toBe('AITS');
  });

  it('rejects non-existent institute code', async () => {
    const res = await request(app).get('/api/v1/auth/institute/NON_EXISTENT');
    expect(res.status).toBe(404);
  });

  it('authenticates admin using email and password', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      instituteCode: 'AITS',
      identifier: 'admin@aits.edu',
      password: 'Admin@123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.user.role).toBe('admin');
  });

  it('authenticates teacher using Employee ID and password', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      instituteCode: 'AITS',
      identifier: 'EMP101',
      password: 'Teacher@123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('teacher');
    expect(res.body.data.user.teacherId).toBeDefined();
  });

  it('authenticates teacher using official email and password', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      instituteCode: 'AITS',
      identifier: 'rahul.sharma@aits.edu',
      password: 'Teacher@123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('teacher');
  });

  it('enforces RBAC: teacher cannot create departments (admin-only)', async () => {
    // 1. Login as teacher
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      instituteCode: 'AITS',
      identifier: 'EMP101',
      password: 'Teacher@123',
    });
    const teacherToken = loginRes.body.data.accessToken;

    // 2. Try admin route
    const res = await request(app)
      .post('/api/v1/academic/departments')
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ code: 'BIO', name: 'Biotechnology' });

    expect(res.status).toBe(403);
  });

  it('allows admin to create department', async () => {
    // 1. Login as admin
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      instituteCode: 'AITS',
      identifier: 'admin@aits.edu',
      password: 'Admin@123',
    });
    const adminToken = loginRes.body.data.accessToken;

    // 2. Post department
    const res = await request(app)
      .post('/api/v1/academic/departments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ code: 'CIVIL', name: 'Civil Engineering' });

    expect(res.status).toBe(201);
    expect(res.body.data.code).toBe('CIVIL');
  });
});
