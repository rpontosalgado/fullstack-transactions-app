import { sequelize } from './config/database';
import { runSeed } from './seed-data';

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('Tables reset');

    await runSeed();

    await sequelize.close();
    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();