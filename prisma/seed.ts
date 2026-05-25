import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import 'dotenv/config';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash('admin123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@manga-tracker.com' },
    update: {},
    create: {
      email: 'admin@manga-tracker.com',
      password,
      role: 'ADMIN',
      isVerified: true,
    },
  });

  console.log('Admin créé : admin@manga-tracker.com / admin123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
