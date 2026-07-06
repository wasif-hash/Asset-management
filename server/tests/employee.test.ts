import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { seedTestFixtures } from './helpers';

describe('Employees', () => {
  it('allows Super Admin to create and list employees', async () => {
    const { superAdminToken } = await seedTestFixtures();

    const created = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ name: 'Jane Doe', email: 'jane@example.com' });

    expect(created.status).toBe(201);
    expect(created.body.data.employeeId).toMatch(/^EMP-\d{6}$/);

    const list = await request(app)
      .get('/api/employees')
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBeGreaterThan(0);
  });

  it('blocks IT_ADMIN from creating or deleting employees', async () => {
    const { itAdminToken, employee } = await seedTestFixtures();

    const created = await request(app)
      .post('/api/employees')
      .set('Authorization', `Bearer ${itAdminToken}`)
      .send({ name: 'Should Fail' });
    expect(created.status).toBe(403);

    const deleted = await request(app)
      .delete(`/api/employees/${employee.id}`)
      .set('Authorization', `Bearer ${itAdminToken}`);
    expect(deleted.status).toBe(403);
  });

  it('allows IT_ADMIN to view employees', async () => {
    const { itAdminToken } = await seedTestFixtures();
    const res = await request(app).get('/api/employees').set('Authorization', `Bearer ${itAdminToken}`);
    expect(res.status).toBe(200);
  });
});
