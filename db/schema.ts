import { int, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const filesTable = sqliteTable('files_table', {
  id: int().primaryKey({ autoIncrement: true }),
  filename: text().notNull(),
  path: text().notNull(),
  code: text().notNull(),
  download_url: text().notNull(),
  views: int().default(0),
  downloads: int().default(0),
  expires_at: text().notNull(),
  expires_at_ms: int().notNull(),
});
