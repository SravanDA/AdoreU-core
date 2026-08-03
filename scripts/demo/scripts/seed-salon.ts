import { db } from '@/lib/db';
import { HIMYM_STAFF } from '../factories/himym-staff-factory';

export async function seedSalon() {
  console.log('Seeding HIMYM staff and salon products...');

  // Get the first workspace
  const workspace = await db.workspace.findFirst();
  if (!workspace) {
    console.error('No workspace found. Please ensure a workspace is created first.');
    return;
  }
  const workspaceId = workspace.id;

  // Seed Staff
  console.log('Seeding Staff...');
  for (const staff of HIMYM_STAFF) {
    await db.teamMember.upsert({
      where: {
        id: `demo_${staff.displayName.toLowerCase()}`
      },
      update: {
        fullName: staff.fullName,
        displayName: staff.displayName,
        email: staff.email,
        roleLegacy: staff.role as any,
        specialization: staff.specialization,
        experienceLevel: staff.experienceLevel,
        employmentType: staff.employmentType as any,
      },
      create: {
        id: `demo_${staff.displayName.toLowerCase()}`,
        workspaceId,
        fullName: staff.fullName,
        displayName: staff.displayName,
        email: staff.email,
        roleLegacy: staff.role as any,
        specialization: staff.specialization,
        experienceLevel: staff.experienceLevel,
        employmentType: staff.employmentType as any,
        status: 'active',
      }
    });
  }

  // Seed Product Categories
  console.log('Seeding Product Categories...');
  const serviceCategories = ['Haircare', 'Styling', 'Skincare', 'Accessories'];
  const svcCategoryMap: Record<string, string> = {};

  for (const name of serviceCategories) {
    const cat = await db.serviceCategory.upsert({
      where: { id: `svc_cat_${name.toLowerCase()}` },
      update: { name, workspaceId },
      create: { id: `svc_cat_${name.toLowerCase()}`, name, workspaceId }
    });
    svcCategoryMap[name] = cat.id;
  }

  // Seed Services
  console.log('Seeding Services...');
  const services = [
    { name: 'The Suit Up Cut', price: 85.00, durationMinutes: 45, category: 'Styling' },
    { name: 'News Anchor Blowout', price: 120.00, durationMinutes: 60, category: 'Styling' },
    { name: 'Kindergarten Trim', price: 35.00, durationMinutes: 30, category: 'Haircare' },
    { name: 'Slap Bet Recovery Facial', price: 150.00, durationMinutes: 60, category: 'Skincare' },
    { name: 'Architectural Design Cut', price: 95.00, durationMinutes: 45, category: 'Haircare' },
    { name: 'MacLaren\'s Signature Treatment', price: 200.00, durationMinutes: 90, category: 'Haircare' }
  ];

  for (const svc of services) {
    await db.service.upsert({
      where: { id: `svc_${svc.name.replace(/[^a-zA-Z]/g, '').toLowerCase()}` },
      update: {
        name: svc.name,
        price: svc.price,
        durationMinutes: svc.durationMinutes,
        categoryId: svcCategoryMap[svc.category],
      },
      create: {
        id: `svc_${svc.name.replace(/[^a-zA-Z]/g, '').toLowerCase()}`,
        workspaceId,
        name: svc.name,
        price: svc.price,
        durationMinutes: svc.durationMinutes,
        categoryId: svcCategoryMap[svc.category],
      }
    });
  }

  console.log('Setup Complete!');
}

if (require.main === module) {
  seedSalon()
    .then(() => {
      console.log('Seed executed successfully');
      process.exit(0);
    })
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
