import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { seedTestFixtures } from './helpers';

describe('Maintenance', () => {
  it('scheduling maintenance flips the asset to IN_MAINTENANCE', async () => {
    const { superAdminToken, asset, vendor } = await seedTestFixtures();

    const created = await request(app)
      .post('/api/maintenance-records')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, vendor: vendor.id, scheduledDate: new Date().toISOString() });

    expect(created.status).toBe(201);

    const assetRes = await request(app)
      .get(`/api/assets/${asset.id}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(assetRes.body.data.status).toBe('IN_MAINTENANCE');
  });

  it('completing maintenance requires a completionDate and flips the asset back to AVAILABLE', async () => {
    const { superAdminToken, asset, vendor } = await seedTestFixtures();

    const created = await request(app)
      .post('/api/maintenance-records')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, vendor: vendor.id, scheduledDate: new Date().toISOString() });

    const missingDate = await request(app)
      .patch(`/api/maintenance-records/${created.body.data._id}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ status: 'COMPLETED', cost: 50 });
    expect(missingDate.status).toBe(400);

    const completed = await request(app)
      .patch(`/api/maintenance-records/${created.body.data._id}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ status: 'COMPLETED', cost: 50, completionDate: new Date().toISOString() });
    expect(completed.status).toBe(200);

    const assetRes = await request(app)
      .get(`/api/assets/${asset.id}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(assetRes.body.data.status).toBe('AVAILABLE');
  });

  it('cannot schedule maintenance on a RETIRED asset', async () => {
    const { superAdminToken, asset, vendor } = await seedTestFixtures();

    await request(app)
      .patch(`/api/assets/${asset.id}`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ status: 'RETIRED' });

    const created = await request(app)
      .post('/api/maintenance-records')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ asset: asset.id, vendor: vendor.id, scheduledDate: new Date().toISOString() });

    expect(created.status).toBe(409);
  });
});
