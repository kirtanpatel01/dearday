import { Link } from '@tanstack/react-router'
import { CalendarIcon, LogOutIcon } from 'lucide-react'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'

interface ProfileSummaryCardProps {
  displayName: string
  username?: string | null
  email: string
  onSignOut: () => void
}

export function ProfileSummaryCard({
  displayName,
  username,
  email,
  onSignOut,
}: ProfileSummaryCardProps) {
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <Card>
      <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
            {initials}
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">
                {displayName}
              </h1>
              {username ? (
                <Badge variant="secondary">@{username}</Badge>
              ) : null}
            </div>
            <p className="text-sm text-muted-foreground">{email}</p>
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
