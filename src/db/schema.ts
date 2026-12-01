import { jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const entries = pgTable('entries', {
  id: serial('id').primaryKey(),
  date: text('date').notNull().unique(),
  content: text('content').notNull(),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export type Entry = typeof entries.$inferSelect
export type NewEntry = typeof entries.$inferInsert
