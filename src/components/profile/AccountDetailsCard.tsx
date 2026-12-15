import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import { Field, FieldLabel } from '#/components/ui/field'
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
        <Field className="gap-1 sm:col-span-2 lg:col-span-1">
          <FieldLabel htmlFor="email" className="text-xs text-muted-foreground">
            Email
          </FieldLabel>
          <Input
            id="email"
            type="email"
            value={email}
            disabled
            className="h-9"
          />
        </Field>

        <Field className="gap-1">
          <FieldLabel htmlFor="name" className="text-xs text-muted-foreground">
            Name
          </FieldLabel>
          <Input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-9"
          />
        </Field>

        <Field className="gap-1">
          <FieldLabel
            htmlFor="username"
            className="text-xs text-muted-foreground"
          >
            Username
          </FieldLabel>
          <Input
            id="username"
            type="text"
            required
            minLength={3}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="h-9"
          />
        </Field>
      </div>

      {error ? (
        <Alert variant="destructive" className="py-2">
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex justify-end">
        <Button
          type="submit"
          size="sm"
          disabled={submitting}
          className="h-9 w-full sm:w-auto"
        >
          {submitting ? <Spinner data-icon="inline-start" /> : null}
          {submitting ? 'Saving...' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}
