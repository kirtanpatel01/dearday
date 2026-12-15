import { CameraIcon, LogOutIcon, PencilIcon } from 'lucide-react'
import { useRef } from 'react'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Spinner } from '#/components/ui/spinner'

interface ProfileSummaryCardProps {
  displayName: string
  username?: string | null
  email: string
  avatarUrl?: string | null
  isUploadingAvatar?: boolean
  isEditing?: boolean
  onToggleEdit?: () => void
  onUploadAvatar?: (file: File) => void
  onSignOut: () => void
}

export function ProfileSummaryCard({
  displayName,
  username,
  email,
  avatarUrl,
  isUploadingAvatar = false,
  isEditing = false,
  onToggleEdit,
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
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="relative shrink-0">
          {onUploadAvatar ? (
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          ) : null}
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={`${displayName} avatar`}
              className="size-16 rounded-full object-cover sm:size-18"
            />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary sm:size-18">
              {initials}
            </div>
          )}
          {onUploadAvatar ? (
            <button
              type="button"
              disabled={isUploadingAvatar}
              aria-label={avatarUrl ? 'Change photo' : 'Upload photo'}
              onClick={() => fileInputRef.current?.click()}
              className="absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm transition-colors hover:text-foreground disabled:opacity-50"
            >
              {isUploadingAvatar ? (
                <Spinner className="size-3" />
              ) : (
                <CameraIcon className="size-3" />
              )}
            </button>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
              {displayName}
            </h1>
            {username ? (
              <Badge variant="secondary" className="px-2 py-0 text-xs">
                @{username}
              </Badge>
            ) : null}
          </div>
          <p className="truncate text-xs text-muted-foreground sm:text-sm">
            {email}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {onToggleEdit ? (
          <Button
            type="button"
            variant={isEditing ? 'secondary' : 'ghost'}
            size="icon"
            aria-label="Edit profile"
            aria-expanded={isEditing}
            className="lg:hidden"
            onClick={onToggleEdit}
          >
            <PencilIcon className="size-4" />
          </Button>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Sign out"
          className="text-muted-foreground hover:text-foreground"
          onClick={onSignOut}
        >
          <LogOutIcon className="size-4" />
        </Button>
      </div>
    </div>
  )
}
