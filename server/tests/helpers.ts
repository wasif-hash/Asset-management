import { User } from '../src/modules/auth/User.model';
import { AssetCategory } from '../src/modules/assetCategory/AssetCategory.model';
import { Vendor } from '../src/modules/vendor/Vendor.model';
import { Employee } from '../src/modules/employee/Employee.model';
import { Asset } from '../src/modules/asset/Asset.model';
import { ROLES } from '../src/core/config/constants';
import { signToken } from '../src/core/utils/jwt';
import { generateAssetId } from '../src/modules/asset/asset.service';
import { generateSequentialId } from '../src/core/services/id.service';

export async function seedTestFixtures() {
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

  const superAdminToken = signToken({ id: superAdmin.id, role: superAdmin.role });
  const itAdminToken = signToken({ id: itAdmin.id, role: itAdmin.role });

  const category = await AssetCategory.create({ name: 'Laptop', createdBy: superAdmin._id });
  const vendor = await Vendor.create({ name: 'Dell', createdBy: superAdmin._id });

  const employeeId = await generateSequentialId('employee', 'EMP');
  const employee = await Employee.create({
    employeeId,
    name: 'Test Employee',
    createdBy: superAdmin._id,
  });

  const assetId = await generateAssetId();
  const asset = await Asset.create({
    assetId,
    name: 'Test Laptop',
    category: category._id,
    vendor: vendor._id,
    createdBy: superAdmin._id,
  });

  return { superAdmin, itAdmin, superAdminToken, itAdminToken, category, vendor, employee, asset };
}
