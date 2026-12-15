import { createServerFn } from '@tanstack/react-start'
import { and, asc, eq, ilike, ne, or, sql } from 'drizzle-orm'
import { pgSchema, text } from 'drizzle-orm/pg-core'

import { db } from '#/db/index'
import { calendarShares, userProfiles } from '#/db/schema'

const neonAuthSchema = pgSchema('neon_auth')
const neonAuthUser = neonAuthSchema.table('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
})

export const searchUsersForInvite = createServerFn({ method: 'GET' })
  .validator((data: { currentUserId: string; query: string }) => data)
  .handler(async ({ data }) => {
    const q = data.query.trim().toLowerCase()
    const baseCondition = ne(userProfiles.userId, data.currentUserId)

    const whereClause = q
      ? and(
          baseCondition,
          or(
            ilike(userProfiles.username, `%${q}%`),
            ilike(neonAuthUser.name, `%${q}%`),
          ),
        )
      : baseCondition

    const rows = await db
      .select({
        userId: userProfiles.userId,
        username: userProfiles.username,
        name: neonAuthUser.name,
      })
      .from(userProfiles)
      .leftJoin(
        neonAuthUser,
        eq(userProfiles.userId, sql`${neonAuthUser.id}::text`),
      )
      .where(whereClause)
      .orderBy(asc(userProfiles.username))
      .limit(10)

    return rows
  })

export const sendShareInvite = createServerFn({ method: 'POST' })
  .validator((data: { ownerUserId: string; targetUsername: string }) => data)
  .handler(async ({ data }) => {
    const username = data.targetUsername.trim().toLowerCase()
    if (username.length < 3) {
      return { error: 'Username must be at least 3 characters' }
    }

    const [target] = await db
      .select({ userId: userProfiles.userId, username: userProfiles.username })
      .from(userProfiles)
      .where(eq(userProfiles.username, username))
      .limit(1)

    if (!target) {
      return { error: 'User not found' }
    }

    if (target.userId === data.ownerUserId) {
      return { error: 'You cannot share your calendar with yourself' }
    }

    const [existing] = await db
      .select()
      .from(calendarShares)
      .where(
        and(
          eq(calendarShares.ownerUserId, data.ownerUserId),
          eq(calendarShares.viewerUserId, target.userId),
        ),
      )
      .limit(1)

    if (existing) {
      if (existing.status === 'accepted') {
        return { error: `@${target.username} already has access` }
      }
      if (existing.status === 'pending') {
        return { error: `Invite already pending for @${target.username}` }
      }
      await db
        .update(calendarShares)
        .set({ status: 'pending', updatedAt: new Date() })
        .where(eq(calendarShares.id, existing.id))
      return { error: null }
    }

    await db.insert(calendarShares).values({
      ownerUserId: data.ownerUserId,
      viewerUserId: target.userId,
      status: 'pending',
    })

    return { error: null }
  })

export const getShareDashboard = createServerFn({ method: 'GET' })
  .validator((data: { userId: string }) => data)
  .handler(async ({ data }) => {
    const outgoingRows = await db
      .select({
        shareId: calendarShares.id,
        status: calendarShares.status,
        userId: userProfiles.userId,
        username: userProfiles.username,
      })
      .from(calendarShares)
      .innerJoin(
        userProfiles,
        eq(calendarShares.viewerUserId, userProfiles.userId),
      )
      .where(eq(calendarShares.ownerUserId, data.userId))

    const incomingRows = await db
      .select({
        shareId: calendarShares.id,
        status: calendarShares.status,
        userId: userProfiles.userId,
        username: userProfiles.username,
      })
      .from(calendarShares)
      .innerJoin(
        userProfiles,
        eq(calendarShares.ownerUserId, userProfiles.userId),
      )
      .where(eq(calendarShares.viewerUserId, data.userId))

    return {
      outgoing: outgoingRows,
      incoming: incomingRows.filter((r) => r.status === 'pending'),
      sharedWithMe: incomingRows.filter((r) => r.status === 'accepted'),
    }
  })

export const respondToShareInvite = createServerFn({ method: 'POST' })
  .validator(
    (data: {
      viewerUserId: string
      shareId: number
      action: 'accepted' | 'rejected'
    }) => data,
  )
  .handler(async ({ data }) => {
    await db
      .update(calendarShares)
      .set({ status: data.action, updatedAt: new Date() })
      .where(
        and(
          eq(calendarShares.id, data.shareId),
          eq(calendarShares.viewerUserId, data.viewerUserId),
        ),
      )

    return { ok: true }
  })

export const revokeShare = createServerFn({ method: 'POST' })
  .validator((data: { ownerUserId: string; shareId: number }) => data)
  .handler(async ({ data }) => {
    await db
      .delete(calendarShares)
      .where(
        and(
          eq(calendarShares.id, data.shareId),
          eq(calendarShares.ownerUserId, data.ownerUserId),
        ),
      )

    return { ok: true }
  })
