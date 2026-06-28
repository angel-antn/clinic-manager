import 'dotenv/config';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { AppUser } from './modules/appUser/app-user.entity';
import { Role } from './common/enums/role.enum';

async function seed() {
  const ds = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [AppUser],
    synchronize: true,
  });

  await ds.initialize();

  const repo = ds.getRepository(AppUser);
  const email = process.env.SEED_ADMIN_EMAIL;

  if (!email) {
    console.error('SEED_ADMIN_EMAIL is required');
    process.exit(1);
  }

  const exists = await repo.findOne({ where: { email } });
  if (exists) {
    console.log(`Admin already exists: ${email}`);
    await ds.destroy();
    return;
  }

  const admin = repo.create({
    name: process.env.SEED_ADMIN_NAME ?? 'Admin',
    lastName: process.env.SEED_ADMIN_LAST_NAME ?? 'Takemi',
    email,
    passwordHash: await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD ?? 'changeme123', 12),
    role: Role.admin,
    isActive: true,
  });

  await repo.save(admin);
  console.log(`Admin created: ${email}`);
  await ds.destroy();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
