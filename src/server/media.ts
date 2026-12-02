import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'

import { createB2Client, getB2ObjectUrl } from '#/server/b2'

const uploadImageSchema = z.object({
  fileName: z.string().min(1).max(255),
  contentType: z
    .string()
    .regex(/^image\/(jpeg|jpg|png|webp|gif|avif|heic|heif)$/i, 'Unsupported image type'),
  base64: z.string().min(1),
})

function sanitizeExtension(fileName: string, contentType: string): string {
  const extMatch = fileName.match(/\.([a-zA-Z0-9]+)$/)
  if (extMatch) {
    return extMatch[1].toLowerCase()
  }
  const typeExt = contentType.split('/')[1]?.toLowerCase()
  return typeExt === 'jpeg' ? 'jpg' : typeExt || 'bin'
}

export const uploadImage = createServerFn({ method: 'POST' })
  .validator((data: unknown) => uploadImageSchema.parse(data))
  .handler(async ({ data }) => {
    const binaryString = atob(data.base64)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }

    const ext = sanitizeExtension(data.fileName, data.contentType)
    const key = `entries/${crypto.randomUUID()}.${ext}`
    const url = getB2ObjectUrl(key)
    const { client } = createB2Client()

    const response = await client.fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': data.contentType,
      },
      body: bytes,
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      throw new Error(`Failed to upload image (${response.status}): ${errorText}`)
    }

    return {
      key,
      url: `/api/media?key=${encodeURIComponent(key)}`,
    }
  })
