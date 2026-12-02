import { createFileRoute } from '@tanstack/react-router'

import { createB2Client, getB2ObjectUrl } from '#/server/b2'

export const Route = createFileRoute('/api/media')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const key = url.searchParams.get('key')

        if (!key || !key.startsWith('entries/') || key.includes('..')) {
          return new Response('Invalid media key', { status: 400 })
        }

        const { client } = createB2Client()
        const b2Response = await client.fetch(getB2ObjectUrl(key), {
          method: 'GET',
        })

        if (!b2Response.ok) {
          return new Response('Media not found', { status: b2Response.status })
        }

        const headers = new Headers()
        headers.set(
          'Content-Type',
          b2Response.headers.get('Content-Type') ?? 'application/octet-stream',
        )
        headers.set('Cache-Control', 'private, max-age=3600')

        return new Response(b2Response.body, {
          status: 200,
          headers,
        })
      },
    },
  },
})
