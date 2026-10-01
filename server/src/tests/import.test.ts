import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { db } from '../config/knex';
import { createSchema } from '../database/schema';
import { seedDatabase } from '../database/seed';

describe('Import Pipeline Integration Tests', () => {
  let adminToken: string;

  beforeAll(async () => {
    await createSchema(db);
    await seedDatabase(db);

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      instituteCode: 'AITS',
      identifier: 'admin@aits.edu',
      password: 'Admin@123',
    });
    adminToken = loginRes.body.data.accessToken;
  });

  it('downloads CSV and XLSX templates for teachers', async () => {
    const csvRes = await request(app)
      .get('/api/v1/import/template?type=teachers&format=csv')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(csvRes.status).toBe(200);
    expect(csvRes.header['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Employee ID');

    const xlsxRes = await request(app)
      .get('/api/v1/import/template?type=teachers&format=xlsx')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(xlsxRes.status).toBe(200);
    expect(xlsxRes.header['content-type']).toContain('spreadsheetml');
  });

  it('downloads CSV templates for students', async () => {
    const csvRes = await request(app)
      .get('/api/v1/import/template?type=students&format=csv')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain('Roll Number');
  });

  it('imports valid teachers with skip duplicate action', async () => {
    const rows = [
      {
        employeeId: 'EMP991',
        name: 'Prof. Anjali Desai',
        email: 'anjali.desai@aits.edu',
        phone: '+91 98765 00001',
        departmentCode: 'CSE',
        designation: 'Assistant Professor',
      },
      {
        employeeId: 'EMP101', // Already exists in seed
        name: 'Prof. Rahul Sharma',
        email: 'rahul.sharma@aits.edu',
        phone: '+91 98765 43210',
        departmentCode: 'CSE',
        designation: 'Assistant Professor',
      },
    ];

    const confirmRes = await request(app)
      .post('/api/v1/import/confirm')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        targetType: 'teachers',
        rows,
        duplicateAction: 'skip',
      });

    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.importedCount).toBe(1);
    expect(confirmRes.body.data.skippedCount).toBe(1);

    // Verify newly imported teacher can log in!
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      instituteCode: 'AITS',
      identifier: 'EMP991',
      password: 'Teacher@123',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.user.name).toBe('Prof. Anjali Desai');
  });

  it('aborts import when duplicateAction is cancel on duplicate employee', async () => {
    const rows = [
      {
        employeeId: 'EMP101', // duplicate
        name: 'Duplicate Teacher',
        email: 'dup@aits.edu',
      },
    ];

    const res = await request(app)
      .post('/api/v1/import/confirm')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        targetType: 'teachers',
        rows,
        duplicateAction: 'cancel',
      });

    expect(res.status).toBe(500); // Transaction rolled back
  });
});
