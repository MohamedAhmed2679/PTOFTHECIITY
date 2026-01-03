import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create clinics
  const midtown = await prisma.clinic.upsert({
    where: { id: 'clinic-midtown' },
    update: {},
    create: {
      id: 'clinic-midtown',
      name: 'Midtown Clinic',
      region: 'Manhattan',
      addressJson: {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip: '10001',
      },
    },
  });

  const downtown = await prisma.clinic.upsert({
    where: { id: 'clinic-downtown' },
    update: {},
    create: {
      id: 'clinic-downtown',
      name: 'Downtown Clinic',
      region: 'Manhattan',
      addressJson: {
        street: '456 Broadway',
        city: 'New York',
        state: 'NY',
        zip: '10002',
      },
    },
  });

  console.log('✅ Created clinics:', midtown.name, downtown.name);

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { upn: 'admin@ptofthecity.com' },
    update: {},
    create: {
      upn: 'admin@ptofthecity.com',
      email: 'admin@ptofthecity.com',
      displayName: 'System Administrator',
      role: 'ADMIN',
      clinicScope: [midtown.id, downtown.id],
    },
  });

  console.log('✅ Created admin user:', adminUser.displayName);

  // Create DPO registry entry
  const dpo = await prisma.dpoRegistry.create({
    data: {
      name: 'John Smith',
      email: 'dpo@ptofthecity.com',
      phone: '+1-555-0100',
      status: 'ACTIVE',
      registeredAt: new Date('2025-01-15'),
      notes: 'Data Protection Officer for PDPL compliance',
    },
  });

  console.log('✅ Created DPO registry:', dpo.name);

  // Create sample payers
  const medicare = await prisma.payer.create({
    data: {
      name: 'Medicare',
      type: 'MEDICARE',
      contactJson: {
        phone: '1-800-MEDICARE',
        website: 'medicare.gov',
      },
    },
  });

  const aetna = await prisma.payer.create({
    data: {
      name: 'Aetna',
      type: 'COMMERCIAL',
      contactJson: {
        phone: '1-800-123-4567',
        website: 'aetna.com',
      },
    },
  });

  console.log('✅ Created payers:', medicare.name, aetna.name);

  // Create inventory items
  const item1 = await prisma.inventoryItem.create({
    data: {
      name: 'Resistance Bands',
      sku: 'RB-001',
      uom: 'EA',
      description: 'Set of 5 resistance bands',
    },
  });

  const item2 = await prisma.inventoryItem.create({
    data: {
      name: 'Exercise Ball',
      sku: 'EB-001',
      uom: 'EA',
      description: '65cm exercise ball',
    },
  });

  console.log('✅ Created inventory items:', item1.name, item2.name);

  // Create stock levels
  await prisma.stockLevel.createMany({
    data: [
      { itemId: item1.id, clinicId: midtown.id, quantity: 25 },
      { itemId: item1.id, clinicId: downtown.id, quantity: 30 },
      { itemId: item2.id, clinicId: midtown.id, quantity: 15 },
      { itemId: item2.id, clinicId: downtown.id, quantity: 20 },
    ],
  });

  console.log('✅ Created stock levels');

  // Create audit event
  await prisma.auditEvent.create({
    data: {
      actorUpn: adminUser.upn,
      entity: 'database',
      action: 'SEED',
      details: {
        message: 'Database seeded with initial data',
        timestamp: new Date().toISOString(),
      },
    },
  });

  console.log('✅ Created audit event');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
