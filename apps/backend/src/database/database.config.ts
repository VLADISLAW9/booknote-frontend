import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import process from 'node:process';

export function getDatabasePath(): string {
  const databasePath = process.env.DATABASE_PATH ?? join(process.cwd(), 'data', 'booknote.sqlite');

  mkdirSync(dirname(databasePath), { recursive: true });

  return databasePath;
}
