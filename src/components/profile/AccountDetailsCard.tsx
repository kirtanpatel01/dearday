import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Spinner } from '#/components/ui/spinner'
import { authClient } from '#/lib/auth'
import { updateUserProfile } from '#/server/auth'

interface AccountDetailsCardProps {
  userId: string
  email: string
  initialName?: string | null
  initialUsername?: string | null
}

export function AccountDetailsCard({
  userId,
  email,
  initialName,
  initialUsername,
}: AccountDetailsCardProps) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(initialName ?? '')
  const [username, setUsername] = useState(initialUsername ?? '')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (initialName) {
      setName(initialName)
    }
  }, [initialName])

  useEffect(() => {
    if (initialUsername) {
      setUsername(initialUsername)
    }
  }, [initialUsername])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Details</CardTitle>
        <CardDescription>
          Update your display name and public username
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input id="email" type="email" value={email} disabled />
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
    </Card>
  )
}
