import { neon } from '@neondatabase/serverless';
import fs from 'node:fs';
import path from 'node:path';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;

if (!url) {
  console.log('ℹ️ Переменная DATABASE_URL не задана. Приложение создаст таблицы автоматически при первом запросе, когда DATABASE_URL будет подключена в .env.local или Vercel.');
  process.exit(0);
}

const sql = neon(url);
const schemaPath = path.join(process.cwd(), 'sql', 'schema.sql');
const rawSql = fs.readFileSync(schemaPath, 'utf8');

const statements = rawSql
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);

for (const stmt of statements) {
  await sql(stmt);
}

console.log('✅ Схема базы данных Neon PostgreSQL успешно инициализирована!');
