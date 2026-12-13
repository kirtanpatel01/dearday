import { createServerFn } from '@tanstack/react-start'
import { and, eq, ne } from 'drizzle-orm'

import { db } from '#/db/index'
import { userProfiles } from '#/db/schema'

function normalizeUsername(username: string): string {
  return username.trim().toLowerCase()
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export const checkUsernameAndEmailAvailability = createServerFn({
  method: 'POST',
})
  .validator((data: { username: string; email: string }) => data)
  .handler(async ({ data }) => {
    const username = normalizeUsername(data.username)
    const email = normalizeEmail(data.email)

    if (username.length < 3) {
      return {
        available: false,
        error: 'Username must be at least 3 characters',
      }
    }

    const existingUsername = await db
      .select({ id: userProfiles.id })
      .from(userProfiles)
      .where(eq(userProfiles.username, username))
      .limit(1)

    if (existingUsername.length > 0) {
      return {
        available: false,
        error: 'Username is already taken',
      }
    }

    const existingEmail = await db
      .select({ id: userProfiles.id })
      .from(userProfiles)
      .where(eq(userProfiles.email, email))
      .limit(1)

    if (existingEmail.length > 0) {
      return {
        available: false,
        error: 'An account with this email already exists',
      }
    }

    return { available: true, error: null }
  })

export const createUserProfile = createServerFn({ method: 'POST' })
  .validator(
    (data: { userId: string; username: string; email: string }) => data,
  )
  .handler(async ({ data }) => {
    const username = normalizeUsername(data.username)
    const email = normalizeEmail(data.email)

    const [profile] = await db
      .insert(userProfiles)
      .values({
        userId: data.userId,
        username,
        email,
      })
      .returning()

    return profile
  })

export const resolveEmailByUsername = createServerFn({ method: 'POST' })
  .validator((data: { username: string }) => data)
  .handler(async ({ data }) => {
    const username = normalizeUsername(data.username)

    if (username.length < 3) {
      return { email: null, error: 'Username must be at least 3 characters' }
    }

    const [profile] = await db
      .select({ email: userProfiles.email })
      .from(userProfiles)
      .where(eq(userProfiles.username, username))
      .limit(1)

    if (!profile) {
      return { email: null, error: 'Invalid username or password' }
    }

    return { email: profile.email, error: null }
  })

export const getUserProfile = createServerFn({ method: 'GET' })
  .validator((data: { userId: string }) => data)
  .handler(async ({ data }) => {
    const [profile] = await db
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, data.userId))
      .limit(1)

    return profile ?? null
  })

export const updateUserProfile = createServerFn({ method: 'POST' })
  .validator((data: { userId: string; username: string }) => data)
  .handler(async ({ data }) => {
    const username = normalizeUsername(data.username)

    if (username.length < 3) {
      return {
        profile: null,
        error: 'Username must be at least 3 characters',
      }
    }

    const existing = await db
      .select({ id: userProfiles.id })
      .from(userProfiles)
      .where(
        and(
          eq(userProfiles.username, username),
          ne(userProfiles.userId, data.userId),
        ),
      )
      .limit(1)

    if (existing.length > 0) {
      return { profile: null, error: 'Username is already taken' }
    }

    const [updated] = await db
      .update(userProfiles)
      .set({ username })
      .where(eq(userProfiles.userId, data.userId))
      .returning()

    return { profile: updated ?? null, error: null }
  })
