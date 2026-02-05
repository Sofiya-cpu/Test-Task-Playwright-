import { PrismaClient, Role, FeatureStatus, FeaturePriority } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create test users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const devPassword = await bcrypt.hash('dev123', 10);
  const viewerPassword = await bcrypt.hash('viewer123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@launchpad.test' },
    update: {},
    create: {
      email: 'admin@launchpad.test',
      password: adminPassword,
      name: 'Admin User',
      role: Role.ADMIN,
    },
  });

  const developer = await prisma.user.upsert({
    where: { email: 'dev@launchpad.test' },
    update: {},
    create: {
      email: 'dev@launchpad.test',
      password: devPassword,
      name: 'Developer User',
      role: Role.DEVELOPER,
    },
  });

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@launchpad.test' },
    update: {},
    create: {
      email: 'viewer@launchpad.test',
      password: viewerPassword,
      name: 'Viewer User',
      role: Role.VIEWER,
    },
  });

  // Create sample features
  const features = await Promise.all([
    prisma.feature.create({
      data: {
        title: 'User Authentication',
        description: 'Implement JWT-based authentication with refresh tokens',
        status: FeatureStatus.RELEASED,
        priority: FeaturePriority.CRITICAL,
        userId: developer.id,
      },
    }),
    prisma.feature.create({
      data: {
        title: 'Dashboard Analytics',
        description: 'Add usage statistics and charts to the dashboard',
        status: FeatureStatus.IN_PROGRESS,
        priority: FeaturePriority.HIGH,
        userId: developer.id,
      },
    }),
    prisma.feature.create({
      data: {
        title: 'Export to CSV',
        description: 'Allow users to export feature lists to CSV format',
        status: FeatureStatus.READY,
        priority: FeaturePriority.MEDIUM,
        userId: developer.id,
      },
    }),
    prisma.feature.create({
      data: {
        title: 'Dark Mode',
        description: 'Add dark mode theme support',
        status: FeatureStatus.DRAFT,
        priority: FeaturePriority.LOW,
        userId: admin.id,
      },
    }),
    prisma.feature.create({
      data: {
        title: 'Email Notifications',
        description: 'Send email notifications for release deployments',
        status: FeatureStatus.IN_PROGRESS,
        priority: FeaturePriority.HIGH,
        userId: admin.id,
      },
    }),
  ]);

  // Create a sample release
  const release = await prisma.release.create({
    data: {
      name: 'v1.0.0',
      description: 'Initial release with core features',
      targetDate: new Date('2026-03-01'),
      userId: admin.id,
    },
  });

  // Assign some features to the release
  await prisma.feature.update({
    where: { id: features[0].id },
    data: { releaseId: release.id },
  });

  // Create sample notifications
  await prisma.notification.createMany({
    data: [
      {
        title: 'Welcome to Launchpad',
        message: 'Get started by creating your first feature.',
        userId: admin.id,
      },
      {
        title: 'Feature Updated',
        message: 'User Authentication has been marked as released.',
        userId: admin.id,
        read: true,
      },
      {
        title: 'New Release Created',
        message: 'v1.0.0 has been scheduled for March 1st.',
        userId: developer.id,
      },
    ],
  });

  console.log('Database seeded successfully!');
  console.log('Test credentials:');
  console.log('  Admin: admin@launchpad.test / admin123');
  console.log('  Developer: dev@launchpad.test / dev123');
  console.log('  Viewer: viewer@launchpad.test / viewer123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
