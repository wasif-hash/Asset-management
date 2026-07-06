import { connectDB, disconnectDB } from '../src/config/db';
import { User } from '../src/models/User.model';
import { Team } from '../src/models/Team.model';
import { Vendor } from '../src/models/Vendor.model';
import { AssetCategory } from '../src/models/AssetCategory.model';
import { Asset } from '../src/models/Asset.model';
import { Employee } from '../src/models/Employee.model';
import { AssetRequest } from '../src/models/AssetRequest.model';
import { MaintenanceRecord } from '../src/models/MaintenanceRecord.model';
import { Counter } from '../src/models/Counter.model';
import { AssetAssignment } from '../src/models/AssetAssignment.model';
import { AssetTransfer } from '../src/models/AssetTransfer.model';
import { ROLES, REQUEST_STATUS, MAINTENANCE_STATUS } from '../src/config/constants';
import { generateAssetId } from '../src/services/asset.service';
import { generateSequentialId } from '../src/services/id.service';
import { assignAsset } from '../src/services/assetAssignment.service';
import { transitionAssetStatus } from '../src/services/assetLifecycle.service';
import { ASSET_STATUS } from '../src/config/constants';

async function seed() {
  await connectDB();

  console.log('Wiping existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Team.deleteMany({}),
    Vendor.deleteMany({}),
    AssetCategory.deleteMany({}),
    Asset.deleteMany({}),
    Employee.deleteMany({}),
    AssetRequest.deleteMany({}),
    AssetAssignment.deleteMany({}),
    AssetTransfer.deleteMany({}),
    MaintenanceRecord.deleteMany({}),
    Counter.deleteMany({}),
  ]);

  const superAdminPassword = 'SuperAdmin123!';
  const itAdminPassword = 'ItAdmin123!';

  const superAdmin = await User.create({
    name: 'Super Admin',
    email: 'superadmin@assetmgmt.local',
    password: superAdminPassword,
    role: ROLES.SUPER_ADMIN,
  });

  const itAdmin = await User.create({
    name: 'IT Admin',
    email: 'itadmin@assetmgmt.local',
    password: itAdminPassword,
    role: ROLES.IT_ADMIN,
    createdBy: superAdmin._id,
  });

  const team = await Team.create({
    name: 'Engineering',
    description: 'Engineering department',
    createdBy: superAdmin._id,
  });

  const vendor = await Vendor.create({
    name: 'Dell Technologies',
    contactPerson: 'Jane Doe',
    email: 'sales@dell.example.com',
    phone: '+1-555-0100',
    createdBy: superAdmin._id,
  });

  const category = await AssetCategory.create({
    name: 'Laptop',
    description: 'Portable computers',
    createdBy: superAdmin._id,
  });

  const assets = [];
  for (let i = 0; i < 3; i++) {
    const assetId = await generateAssetId();
    const asset = await Asset.create({
      assetId,
      name: `Dell Latitude ${5400 + i}`,
      category: category._id,
      vendor: vendor._id,
      team: team._id,
      purchaseDate: new Date(),
      purchaseCost: 1200 + i * 50,
      createdBy: superAdmin._id,
    });
    assets.push(asset);
  }

  const employees = [];
  const employeeNames = ['Alice Johnson', 'Bob Martinez', 'Carla Nguyen'];
  for (const name of employeeNames) {
    const employeeId = await generateSequentialId('employee', 'EMP');
    const employee = await Employee.create({
      employeeId,
      name,
      email: `${name.split(' ')[0].toLowerCase()}@assetmgmt.local`,
      team: team._id,
      createdBy: superAdmin._id,
    });
    employees.push(employee);
  }

  // Assign the first asset to the first employee (through the service, so the
  // AssetAssignment record and Asset.status stay consistent).
  await assignAsset({
    assetId: assets[0].id,
    employeeId: employees[0].id,
    assignedBy: itAdmin.id,
    notes: 'Initial seed assignment',
  });

  // One pending request against the second asset, and one already-approved request
  // (approving also creates the underlying assignment) against a fresh third employee slot.
  const requestId1 = await generateSequentialId('request', 'REQ');
  await AssetRequest.create({
    requestId: requestId1,
    asset: assets[1]._id,
    requestedFor: employees[1]._id,
    reason: 'Needed for onboarding',
    status: REQUEST_STATUS.PENDING,
    requestedBy: itAdmin._id,
    createdBy: itAdmin._id,
  });

  // One scheduled maintenance record against the third (still available) asset.
  await MaintenanceRecord.create({
    asset: assets[2]._id,
    vendor: vendor._id,
    scheduledDate: new Date(),
    status: MAINTENANCE_STATUS.SCHEDULED,
    remarks: 'Routine check-up',
    createdBy: itAdmin._id,
  });
  await transitionAssetStatus(assets[2].id, ASSET_STATUS.IN_MAINTENANCE, itAdmin.id);

  console.log('\nSeed complete. Credentials:');
  console.log(`  Super Admin -> email: ${superAdmin.email}  password: ${superAdminPassword}`);
  console.log(`  IT Admin    -> email: ${itAdmin.email}  password: ${itAdminPassword}`);

  await disconnectDB();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
