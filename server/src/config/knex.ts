import knex, { Knex } from 'knex';
import { newDb, IMemoryDb } from 'pg-mem';
import { env } from './env';

let dbInstance: Knex;
let memDbRef: IMemoryDb | null = null;

export function getKnex(): Knex {
  if (dbInstance) return dbInstance;

  if (env.DATABASE_URL && env.DATABASE_URL.trim().length > 0) {
    // Connect to real PostgreSQL database
    dbInstance = knex({
      client: 'pg',
      connection: env.DATABASE_URL,
      pool: { min: 2, max: 20 },
      migrations: {
        tableName: 'knex_migrations',
      },
    });
  } else {
    // Use embedded PostgreSQL engine via pg-mem
    memDbRef = newDb({
      autoCreateForeignKeyIndices: true,
    });

    // Register common PostgreSQL functions
    memDbRef.public.registerFunction({
      name: 'gen_random_uuid',
      returns: (memDbRef.public as any).getType('uuid') || (memDbRef.public as any).getType('text'),
      implementation: () => require('crypto').randomUUID(),
    });

    dbInstance = memDbRef.adapters.createKnex();
  }

  return dbInstance;
}

export const db = getKnex();
