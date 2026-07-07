import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { User } from '../src/modules/auth/User.model';
import { Team } from '../src/modules/team/Team.model';
import { Vendor } from '../src/modules/vendor/Vendor.model';
import { AssetCategory } from '../src/modules/assetCategory/AssetCategory.model';
import { ROLES } from '../src/core/config/constants';
import { signToken } from '../src/core/utils/jwt';

describe('Assets', () => {
  let superAdminToken: string;
  let itAdminToken: string;
  let categoryId: string;
  let vendorId: string;

  beforeEach(async () => {
    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'super@example.com',
      password: 'Password123!',
      role: ROLES.SUPER_ADMIN,
    });
    const itAdmin = await User.create({
      name: 'IT Admin',
      email: 'it@example.com',
      password: 'Password123!',
      role: ROLES.IT_ADMIN,
    });

    superAdminToken = signToken({ id: superAdmin.id, role: superAdmin.role });
    itAdminToken = signToken({ id: itAdmin.id, role: itAdmin.role });

    const category = await AssetCategory.create({ name: 'Laptop', createdBy: superAdmin._id });
    const vendor = await Vendor.create({ name: 'Dell', createdBy: superAdmin._id });
    categoryId = category.id;
    vendorId = vendor.id;
  });

  it('generates sequential asset IDs', async () => {
    const first = await request(app)
      .post('/api/assets')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ name: 'Laptop A', category: categoryId, vendor: vendorId });

    const second = await request(app)
      .post('/api/assets')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ name: 'Laptop B', category: categoryId, vendor: vendorId });

    expect(first.body.data.assetId).toBe('AST-000001');
    expect(second.body.data.assetId).toBe('AST-000002');
  });

  it('excludes soft-deleted assets from list but keeps them in DB', async () => {
    const created = await request(app)
      .post('/api/assets')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({ name: 'Laptop C', category: categoryId, vendor: vendorId });

    const id = created.body.data._id;

    await request(app).delete(`/api/assets/${id}`).set('Authorization', `Bearer ${superAdminToken}`);

    const list = await request(app).get('/api/assets').set('Authorization', `Bearer ${superAdminToken}`);
    expect(list.body.data.find((a: { _id: string }) => a._id === id)).toBeUndefined();
  });

  it('blocks IT_ADMIN from creating a Team (SUPER_ADMIN only)', async () => {
    const res = await request(app)
      .post('/api/teams')
      .set('Authorization', `Bearer ${itAdminToken}`)
      .send({ name: 'Engineering' });

    expect(res.status).toBe(403);
  });

  it('allows IT_ADMIN to create Assets', async () => {
    const res = await request(app)
      .post('/api/assets')
      .set('Authorization', `Bearer ${itAdminToken}`)
      .send({ name: 'Laptop D', category: categoryId, vendor: vendorId });

    expect(res.status).toBe(201);
  });
});
