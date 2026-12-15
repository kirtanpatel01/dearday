import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CalendarIcon, PenLineIcon } from 'lucide-react'

import { DeardayLogo } from '#/components/brand/DeardayLogo'
import { Container } from '#/components/layout/Container'
import { ModeToggle } from '#/components/mode-toggle'
import { Button } from '#/components/ui/button'
import { Separator } from '#/components/ui/separator'
import { Skeleton } from '#/components/ui/skeleton'
import { useMyAvatar } from '#/hooks/use-avatar'
import { authClient } from '#/lib/auth'
import { getUserProfile } from '#/server/auth'

export function AppHeader() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const userId = session?.user?.id

  const profileQuery = useQuery({
    queryKey: ['user-profile', userId],
    queryFn: () => getUserProfile({ data: { userId: userId! } }),
    enabled: Boolean(userId),
    staleTime: 1000 * 60 * 5,
  })

  const { avatarUrl } = useMyAvatar(userId)

  const isLoadingUser =
    isSessionPending || (Boolean(userId) && profileQuery.isLoading)

  return (
    <header className="sticky top-0 z-40 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <Container className="flex h-14 items-center justify-between gap-3">
        <Link
          to={session?.user ? '/calendar' : '/'}
          className="inline-flex items-center text-foreground transition-opacity hover:opacity-80"
        >
          <DeardayLogo className="h-8 w-auto" />
        </Link>

        <div className="flex items-center gap-2">
          {isLoadingUser ? (
            <Skeleton className="h-9 w-28 rounded-md" />
          ) : session?.user ? (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/calendar">
                  <CalendarIcon data-icon="inline-start" />
                  <span className="hidden sm:inline">Calendar</span>
                </Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/new">
                  <PenLineIcon data-icon="inline-start" />
                  <span className="hidden sm:inline">Today</span>
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/profile" className="gap-1.5">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile avatar"
                      className="size-5 rounded-sm object-cover"
                    />
                  ) : null}
                  <span>
                    {profileQuery.data?.username
                      ? `@${profileQuery.data.username}`
                      : session.user.name || 'Profile'}
                  </span>
                </Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/login">Login</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/sign-up">Sign up</Link>
              </Button>
            </>
          )}
          <ModeToggle />
        </div>
      </Container>
      <Separator />
    </header>
  )
}
