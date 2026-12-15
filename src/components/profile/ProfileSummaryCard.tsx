import { Link } from '@tanstack/react-router'
import { CalendarIcon, CameraIcon, LogOutIcon } from 'lucide-react'
import { useRef } from 'react'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { Spinner } from '#/components/ui/spinner'

interface ProfileSummaryCardProps {
  displayName: string
  username?: string | null
  email: string
  avatarUrl?: string | null
  isUploadingAvatar?: boolean
  onUploadAvatar?: (file: File) => void
  onSignOut: () => void
}

export function ProfileSummaryCard({
  displayName,
  username,
  email,
  avatarUrl,
  isUploadingAvatar = false,
  onUploadAvatar,
  onSignOut,
}: ProfileSummaryCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (file && onUploadAvatar) {
      onUploadAvatar(file)
    }
    event.target.value = ''
  }

  return (
    <Card>
      <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`${displayName} avatar`}
                className="size-16 rounded-xl border object-cover"
              />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-xl border bg-primary/10 text-lg font-semibold text-primary">
                {initials}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">
                {displayName}
              </h1>
              {username ? (
                <Badge variant="secondary">@{username}</Badge>
              ) : null}
            </div>
            <p className="text-sm text-muted-foreground">{email}</p>

            {onUploadAvatar ? (
              <div className="pt-0.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isUploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  {isUploadingAvatar ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <CameraIcon data-icon="inline-start" />
                  )}
                  {isUploadingAvatar
                    ? 'Processing square avatar...'
                    : avatarUrl
                      ? 'Change photo'
                      : 'Upload photo'}
                </Button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/calendar">
              <CalendarIcon data-icon="inline-start" />
              My Calendar
            </Link>
          </Button>
          <Button variant="outline" onClick={onSignOut}>
            <LogOutIcon data-icon="inline-start" />
            Sign out
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
