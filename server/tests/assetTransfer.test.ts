import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { Employee } from '../src/modules/employee/Employee.model';
import { generateSequentialId } from '../src/core/services/id.service';
import { seedTestFixtures } from './helpers';

describe('Asset Transfers', () => {
  it('transfers an assigned asset to a new employee', async () => {
    const { superAdminToken, asset, employee } = await seedTestFixtures();

    const secondEmployeeId = await generateSequentialId('employee', 'EMP');
    const secondEmployee = await Employee.create({ employeeId: secondEmployeeId, name: 'Second Employee' });

    await request(app)
      .post('/api/asset-assignments')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, employee: employee.id });

    const transfer = await request(app)
      .post('/api/asset-transfers')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, toEmployee: secondEmployee.id, reason: 'Employee left the team' });

    expect(transfer.status).toBe(201);
    expect(transfer.body.data.fromEmployee).toBe(employee.id);
    expect(transfer.body.data.toEmployee).toBe(secondEmployee.id);

    const history = await request(app)
      .get(`/api/assets/${asset.id}/transfers`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(history.body.data).toHaveLength(1);
  });

  it('rejects transferring an asset with no active assignment', async () => {
    const { superAdminToken, asset, employee } = await seedTestFixtures();

    const res = await request(app)
      .post('/api/asset-transfers')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, toEmployee: employee.id, reason: 'No current assignment' });

    expect(res.status).toBe(409);
  });
});
