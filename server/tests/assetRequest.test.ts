import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { seedTestFixtures } from './helpers';

describe('Asset Requests', () => {
  it('lets IT_ADMIN submit a request but not approve/reject it', async () => {
    const { itAdminToken, asset, employee } = await seedTestFixtures();

    const created = await request(app)
      .post('/api/asset-requests')
      .set('Authorization', `Bearer ${itAdminToken}`)
      .send({ asset: asset.id, requestedFor: employee.id, reason: 'New hire onboarding' });

    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe('PENDING');

    const approveAttempt = await request(app)
      .post(`/api/asset-requests/${created.body.data._id}/approve`)
      .set('Authorization', `Bearer ${itAdminToken}`);
    expect(approveAttempt.status).toBe(403);
  });

  it('lets Super Admin approve a request, which assigns the asset', async () => {
    const { superAdminToken, itAdminToken, asset, employee } = await seedTestFixtures();

    const created = await request(app)
      .post('/api/asset-requests')
      .set('Authorization', `Bearer ${itAdminToken}`)
      .send({ asset: asset.id, requestedFor: employee.id, reason: 'New hire onboarding' });

    const approved = await request(app)
      .post(`/api/asset-requests/${created.body.data._id}/approve`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(approved.status).toBe(200);
    expect(approved.body.data.status).toBe('APPROVED');

    const assetRes = await request(app)
      .get(`/api/assets/${asset.id}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(assetRes.body.data.status).toBe('ASSIGNED');
  });

  it('requires a rejectionReason to reject a request', async () => {
    const { superAdminToken, itAdminToken, asset, employee } = await seedTestFixtures();

    const created = await request(app)
      .post('/api/asset-requests')
      .set('Authorization', `Bearer ${itAdminToken}`)
      .send({ asset: asset.id, requestedFor: employee.id, reason: 'New hire onboarding' });

    const missingReason = await request(app)
      .post(`/api/asset-requests/${created.body.data._id}/reject`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({});
    expect(missingReason.status).toBe(400);

    const rejected = await request(app)
      .post(`/api/asset-requests/${created.body.data._id}/reject`)
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ rejectionReason: 'Asset already earmarked for another team' });
    expect(rejected.status).toBe(200);
    expect(rejected.body.data.status).toBe('REJECTED');
  });
});
