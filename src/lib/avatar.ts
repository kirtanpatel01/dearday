import { authClient } from '#/lib/auth'

const AVATAR_FUNCTION_URL = (
  import.meta.env.VITE_AVATAR_FUNCTION_URL as string | undefined
)?.replace(/\/+$/, '')

const ACCEPTED_AVATAR_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])
const MAX_AVATAR_BYTES = 10 * 1024 * 1024

export interface AvatarResponse {
  avatarUrl: string
  expiresIn: number
  updatedAt: string
}

async function getBearerToken(): Promise<string> {
  try {
    const tokenFn = (authClient as unknown as {
      token?: () => Promise<{ data?: { token?: string } | null; error?: { message?: string } | null }>
    }).token
    if (typeof tokenFn === 'function') {
      const res = await tokenFn()
      if (res?.data?.token) {
        return res.data.token
      }
    }
  } catch {
    // Fall through to direct /token endpoint
  }

  const neonAuthUrl = (
    import.meta.env.VITE_NEON_AUTH_URL as string | undefined
  )?.replace(/\/+$/, '')

  if (neonAuthUrl) {
    const res = await fetch(`${neonAuthUrl}/token`, {
      method: 'GET',
      credentials: 'include',
    })
    if (res.ok) {
      const json = (await res.json().catch(() => null)) as {
        token?: string
      } | null
      if (json?.token) {
        return json.token
      }
    }
  }

  throw new Error('Unable to authenticate avatar request')
}

export async function fetchMyAvatar(): Promise<AvatarResponse | null> {
  if (!AVATAR_FUNCTION_URL) return null

  const token = await getBearerToken()
  const response = await fetch(`${AVATAR_FUNCTION_URL}/avatar`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (response.status === 404) {
    return null
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.error ?? 'Failed to load avatar')
  }

  return (await response.json()) as AvatarResponse
}

export async function fetchAvatarsByUserIds(
  userIds: string[],
): Promise<Record<string, string>> {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)))
  if (!AVATAR_FUNCTION_URL || uniqueIds.length === 0) return {}

  const token = await getBearerToken()
  const response = await fetch(`${AVATAR_FUNCTION_URL}/avatars`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ userIds: uniqueIds.slice(0, 50) }),
  })

  if (!response.ok) {
    return {}
  }

  const data = (await response.json().catch(() => null)) as {
    avatars?: Record<string, string>
  } | null
  return data?.avatars ?? {}
}

export async function uploadMyAvatar(
  file: File,
  previousUpdatedAt?: string | null,
): Promise<AvatarResponse> {
  if (!AVATAR_FUNCTION_URL) {
    throw new Error('Avatar function URL is not configured')
  }

  if (!ACCEPTED_AVATAR_TYPES.has(file.type)) {
    throw new Error('Please choose a JPEG, PNG, or WebP image')
  }

  if (file.size === 0 || file.size > MAX_AVATAR_BYTES) {
    throw new Error('Image must be between 1 byte and 10 MB')
  }

  const token = await getBearerToken()

  // 1. Request a presigned PUT URL
  const signRes = await fetch(`${AVATAR_FUNCTION_URL}/avatar/upload`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contentType: file.type,
      contentLength: file.size,
    }),
  })

  if (!signRes.ok) {
    const errBody = await signRes.json().catch(() => ({}))
    throw new Error(errBody.error ?? 'Failed to start avatar upload')
  }

  const { uploadUrl } = (await signRes.json()) as {
    uploadUrl: string
  }

  // 2. Upload straight to Neon Object Storage
  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  })

  if (!putRes.ok) {
    throw new Error('Failed to upload image to storage')
  }

  // 3. Poll briefly for the crop-avatars storage trigger to finish
  for (let attempt = 0; attempt < 12; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 1200))
    const latest = await fetchMyAvatar()
    if (latest && latest.updatedAt !== previousUpdatedAt) {
      return latest
    }
  }

  throw new Error(
    'Your photo was uploaded and is still processing. Refresh in a moment.',
  )
}
