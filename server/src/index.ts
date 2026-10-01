import { app } from './app';
import { env } from './config/env';
import { db } from './config/knex';
import { createSchema } from './database/schema';
import { seedDatabase } from './database/seed';

async function bootstrap() {
  try {
    console.log('[Database] Initializing schema...');
    await createSchema(db);
    console.log('[Database] Schema created / verified.');

    console.log('[Database] Checking / Seeding default data...');
    const seedResult = await seedDatabase(db);
    console.log(`[Database] Seeding complete. Institute ID: ${seedResult.instituteId}`);

    app.listen(env.PORT, () => {
      console.log(`====================================================`);
      console.log(`  College Attendance Backend is running!`);
      console.log(`  Port: http://localhost:${env.PORT}`);
      console.log(`  API Base: http://localhost:${env.PORT}/api/v1`);
      console.log(`  Health: http://localhost:${env.PORT}/api/health`);
      console.log(`====================================================`);
    });
  } catch (err) {
    console.error('[Startup Error] Failed to start backend server:', err);
    process.exit(1);
  }
}

bootstrap();
