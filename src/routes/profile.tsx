import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { AppHeader } from '#/components/layout/AppHeader'
import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'
import { authClient } from '#/lib/auth'
import { getUserProfile, updateUserProfile } from '#/server/auth'

export const Route = createFileRoute('/profile')({
  component: ProfilePage,
})

function ProfilePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const userId = session?.user?.id

  const profileQuery = useQuery({
    queryKey: ['user-profile', userId],
    queryFn: () => getUserProfile({ data: { userId: userId! } }),
    enabled: Boolean(userId),
  })

  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!isSessionPending && !session?.user) {
      navigate({ to: '/login', replace: true })
    }
  }, [isSessionPending, session, navigate])

  useEffect(() => {
    if (session?.user?.name) {
      setName(session.user.name)
    }
  }, [session?.user?.name])

  useEffect(() => {
    if (profileQuery.data?.username) {
      setUsername(profileQuery.data.username)
    }
  }, [profileQuery.data?.username])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!userId) return

    setError(null)
    const trimmedUsername = username.trim()
    if (trimmedUsername.length < 3) {
      setError('Username must be at least 3 characters')
      return
    }

    setSubmitting(true)
    try {
      const profileRes = await updateUserProfile({
        data: { userId, username: trimmedUsername },
      })

      if (profileRes.error) {
        setError(profileRes.error)
        return
      }

      const { error: updateError } = await authClient.updateUser({
        name: name.trim(),
      })

      if (updateError) {
        setError(updateError.message ?? 'Failed to update profile')
        return
      }

      await queryClient.invalidateQueries({
        queryKey: ['user-profile', userId],
      })
      toast.success('Profile updated')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSignOut() {
    await authClient.signOut()
    await navigate({ to: '/' })
  }

  if (isSessionPending || !session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Manage your account details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit}>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      value={session.user.email}
                      disabled
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="name">Name</FieldLabel>
                    <Input
                      id="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="username">Username</FieldLabel>
                    <Input
                      id="username"
                      type="text"
                      required
                      minLength={3}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </Field>

                  {error ? (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  ) : null}

                  <Button type="submit" disabled={submitting}>
                    {submitting ? <Spinner /> : null}
                    {submitting ? 'Saving...' : 'Save changes'}
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
            <CardFooter>
              <Button variant="outline" onClick={handleSignOut}>
                Sign out
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  )
}
