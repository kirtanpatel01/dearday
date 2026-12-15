import { useEffect, useState } from 'react'

type SessionData = {
  user: {
    id: string
    email: string
    name: string
    image?: string | null
  }
  session: {
    id: string
    token: string
    userId: string
  }
} | null

type SessionState = {
  data: SessionData
  isPending: boolean
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let clientPromise: Promise<any> | null = null
const listeners = new Set<() => void>()

function notifySessionListeners() {
  for (const listener of listeners) {
    listener()
  }
}

async function getBrowserAuthClient() {
  if (typeof window === 'undefined') {
    throw new Error('authClient can only be used in the browser')
  }
  if (!clientPromise) {
    clientPromise = Promise.all([
      import('@neon/auth'),
      import('@neon/auth/react/adapters'),
    ]).then(([{ createAuthClient }, { BetterAuthReactAdapter }]) =>
      createAuthClient(import.meta.env.VITE_NEON_AUTH_URL, {
        adapter: BetterAuthReactAdapter(),
      }),
    )
  }
  return clientPromise
}

function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({
    data: null,
    isPending: true,
  })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const onUpdate = () => setTick((t) => t + 1)
    listeners.add(onUpdate)
    return () => {
      listeners.delete(onUpdate)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    getBrowserAuthClient()
      .then((client) => client.getSession())
      .then((res) => {
        if (!cancelled) {
          setState({ data: (res?.data as SessionData) ?? null, isPending: false })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState({ data: null, isPending: false })
        }
      })
    return () => {
      cancelled = true
    }
  }, [tick])

  return state
}

export const authClient = {
  useSession,
  signIn: {
    async email(params: { email: string; password: string }) {
      const client = await getBrowserAuthClient()
      const res = await client.signIn.email(params)
      notifySessionListeners()
      return res
    },
  },
  signUp: {
    async email(params: { email: string; password: string; name: string }) {
      const client = await getBrowserAuthClient()
      const res = await client.signUp.email(params)
      notifySessionListeners()
      return res
    },
  },
  async signOut() {
    const client = await getBrowserAuthClient()
    const res = await client.signOut()
    notifySessionListeners()
    return res
  },
  async updateUser(params: { name?: string; image?: string }) {
    const client = await getBrowserAuthClient()
    const res = await client.updateUser(params)
    notifySessionListeners()
    return res
  },
  async token() {
    const client = await getBrowserAuthClient()
    return client.token()
  },
}
