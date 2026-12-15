import { createServerFn } from '@tanstack/react-start'
import { and, eq, gte, lte } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '#/db/index'
import { calendarShares, entries, userProfiles } from '#/db/schema'

const monthQuerySchema = z.object({
  userId: z.string().min(1),
  year: z.number().int().min(1970).max(2100),
  month: z.number().int().min(0).max(11),
})

const sharedMonthQuerySchema = z.object({
  viewerUserId: z.string().min(1),
  ownerUsername: z.string().min(1),
  year: z.number().int().min(1970).max(2100),
  month: z.number().int().min(0).max(11),
})

const dateQuerySchema = z.object({
  userId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

const upsertEntrySchema = z.object({
  userId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  content: z.string().trim().min(1, 'Entry text is required'),
  images: z.array(z.string()).default([]),
})

const deleteEntrySchema = z.object({
  userId: z.string().min(1),
  id: z.number().int().positive(),
})

export const getEntriesByMonth = createServerFn({ method: 'GET' })
  .validator((data: unknown) => monthQuerySchema.parse(data))
  .handler(async ({ data }) => {
    const startDate = `${data.year}-${String(data.month + 1).padStart(2, '0')}-01`
    const lastDay = new Date(data.year, data.month + 1, 0).getDate()
    const endDate = `${data.year}-${String(data.month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

    return db
      .select()
      .from(entries)
      .where(
        and(
          eq(entries.userId, data.userId),
          gte(entries.date, startDate),
          lte(entries.date, endDate),
        ),
      )
  })

export const getSharedEntriesByMonth = createServerFn({ method: 'GET' })
  .validator((data: unknown) => sharedMonthQuerySchema.parse(data))
  .handler(async ({ data }) => {
    const normalizedUsername = data.ownerUsername.trim().toLowerCase()
    const [owner] = await db
      .select({ userId: userProfiles.userId, username: userProfiles.username })
      .from(userProfiles)
      .where(eq(userProfiles.username, normalizedUsername))
      .limit(1)

    if (!owner) {
      throw new Error('User not found')
    }

    if (owner.userId !== data.viewerUserId) {
      const [share] = await db
        .select({ id: calendarShares.id })
        .from(calendarShares)
        .where(
          and(
            eq(calendarShares.ownerUserId, owner.userId),
            eq(calendarShares.viewerUserId, data.viewerUserId),
            eq(calendarShares.status, 'accepted'),
          ),
        )
        .limit(1)

      if (!share) {
        throw new Error('You do not have permission to view this calendar')
      }
    }

    const startDate = `${data.year}-${String(data.month + 1).padStart(2, '0')}-01`
    const lastDay = new Date(data.year, data.month + 1, 0).getDate()
    const endDate = `${data.year}-${String(data.month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

    return db
      .select()
      .from(entries)
      .where(
        and(
          eq(entries.userId, owner.userId),
          gte(entries.date, startDate),
          lte(entries.date, endDate),
        ),
      )
  })

export const getEntryByDate = createServerFn({ method: 'GET' })
  .validator((data: unknown) => dateQuerySchema.parse(data))
  .handler(async ({ data }) => {
    const [entry] = await db
      .select()
      .from(entries)
      .where(and(eq(entries.userId, data.userId), eq(entries.date, data.date)))
      .limit(1)

    return entry ?? null
  })

export const upsertEntry = createServerFn({ method: 'POST' })
  .validator((data: unknown) => upsertEntrySchema.parse(data))
  .handler(async ({ data }) => {
    const [entry] = await db
      .insert(entries)
      .values({
        userId: data.userId,
        date: data.date,
        content: data.content,
        images: data.images,
      })
      .onConflictDoUpdate({
        target: [entries.userId, entries.date],
        set: {
          content: data.content,
          images: data.images,
          updatedAt: new Date(),
        },
      })
      .returning()

    return entry
  })

export const deleteEntry = createServerFn({ method: 'POST' })
  .validator((data: unknown) => deleteEntrySchema.parse(data))
  .handler(async ({ data }) => {
    await db
      .delete(entries)
      .where(and(eq(entries.id, data.id), eq(entries.userId, data.userId)))
    return { ok: true }
  })
