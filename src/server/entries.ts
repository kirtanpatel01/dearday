import { createServerFn } from '@tanstack/react-start'
import { and, eq, gte, lte } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '#/db/index'
import { entries } from '#/db/schema'

const monthQuerySchema = z.object({
  year: z.number().int().min(1970).max(2100),
  month: z.number().int().min(0).max(11),
})

const dateQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

const upsertEntrySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  content: z.string().trim().min(1, 'Entry text is required'),
  images: z.array(z.string()).default([]),
})

const deleteEntrySchema = z.object({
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
      .where(and(gte(entries.date, startDate), lte(entries.date, endDate)))
  })

export const getEntryByDate = createServerFn({ method: 'GET' })
  .validator((data: unknown) => dateQuerySchema.parse(data))
  .handler(async ({ data }) => {
    const [entry] = await db
      .select()
      .from(entries)
      .where(eq(entries.date, data.date))
      .limit(1)

    return entry ?? null
  })

export const upsertEntry = createServerFn({ method: 'POST' })
  .validator((data: unknown) => upsertEntrySchema.parse(data))
  .handler(async ({ data }) => {
    const [saved] = await db
      .insert(entries)
      .values({
        date: data.date,
        content: data.content,
        images: data.images,
      })
      .onConflictDoUpdate({
        target: entries.date,
        set: {
          content: data.content,
          images: data.images,
          updatedAt: new Date(),
        },
      })
      .returning()

    return saved
  })

export const deleteEntry = createServerFn({ method: 'POST' })
  .validator((data: unknown) => deleteEntrySchema.parse(data))
  .handler(async ({ data }) => {
    const [deleted] = await db
      .delete(entries)
      .where(eq(entries.id, data.id))
      .returning()

    return deleted ?? null
  })
