import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { Employee } from '../src/modules/employee/Employee.model';
import { generateSequentialId } from '../src/core/services/id.service';
import { seedTestFixtures } from './helpers';

describe('Asset Assignments', () => {
  it('assigns an asset and flips it AVAILABLE -> ASSIGNED', async () => {
    const { superAdminToken, asset, employee } = await seedTestFixtures();

    const res = await request(app)
      .post('/api/asset-assignments')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, employee: employee.id });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('ACTIVE');

    const assetRes = await request(app)
      .get(`/api/assets/${asset.id}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(assetRes.body.data.status).toBe('ASSIGNED');
  });

  it('rejects assigning an asset that already has an active assignment', async () => {
    const { superAdminToken, asset, employee } = await seedTestFixtures();

    await request(app)
      .post('/api/asset-assignments')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, employee: employee.id });

    const second = await request(app)
      .post('/api/asset-assignments')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, employee: employee.id });

    expect(second.status).toBe(409);
  });

  it('returns an asset and flips it back to AVAILABLE', async () => {
    const { superAdminToken, asset, employee } = await seedTestFixtures();

    const assignment = await request(app)
      .post('/api/asset-assignments')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, employee: employee.id });

    const returned = await request(app)
      .post(`/api/asset-assignments/${assignment.body.data._id}/return`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(returned.status).toBe(200);
    expect(returned.body.data.status).toBe('RETURNED');

    const assetRes = await request(app)
      .get(`/api/assets/${asset.id}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(assetRes.body.data.status).toBe('AVAILABLE');
  });

  it('reassigns an asset, closing the old assignment and opening a new one', async () => {
    const { superAdminToken, asset, employee } = await seedTestFixtures();

    const secondEmployeeId = await generateSequentialId('employee', 'EMP');
    const secondEmployee = await Employee.create({ employeeId: secondEmployeeId, name: 'Second Employee' });

    const assignment = await request(app)
      .post('/api/asset-assignments')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, employee: employee.id });

    const reassigned = await request(app)
      .post(`/api/asset-assignments/${assignment.body.data._id}/reassign`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ newEmployee: secondEmployee.id });

    expect(reassigned.status).toBe(200);
    expect(reassigned.body.data.previous.status).toBe('TRANSFERRED');
    expect(reassigned.body.data.next.status).toBe('ACTIVE');
    expect(reassigned.body.data.next.employee).toBe(secondEmployee.id);

    const history = await request(app)
      .get(`/api/assets/${asset.id}/assignments`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(history.body.data).toHaveLength(2);
  });
});
