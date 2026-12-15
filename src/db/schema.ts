import {
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

export const entries = pgTable(
  'entries',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id').notNull(),
    date: text('date').notNull(),
    content: text('content').notNull(),
    images: jsonb('images').$type<string[]>().notNull().default([]),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('entries_user_date_idx').on(table.userId, table.date)],
)

export type Entry = typeof entries.$inferSelect
export type NewEntry = typeof entries.$inferInsert

export const userProfiles = pgTable('user_profiles', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().unique(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type UserProfile = typeof userProfiles.$inferSelect
export type NewUserProfile = typeof userProfiles.$inferInsert

export const calendarShares = pgTable(
  'calendar_shares',
  {
    id: serial('id').primaryKey(),
    ownerUserId: text('owner_user_id').notNull(),
    viewerUserId: text('viewer_user_id').notNull(),
    status: text('status').notNull().default('pending'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('calendar_shares_owner_viewer_idx').on(
      table.ownerUserId,
      table.viewerUserId,
    ),
  ],
)

export type CalendarShare = typeof calendarShares.$inferSelect
export type NewCalendarShare = typeof calendarShares.$inferInsert
