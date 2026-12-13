import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { DeardayLogo } from '#/components/brand/DeardayLogo'
import { ModeToggle } from '#/components/mode-toggle'
import { Button } from '#/components/ui/button'
import { Separator } from '#/components/ui/separator'
import { authClient } from '#/lib/auth'
import { getUserProfile } from '#/server/auth'

export function AppHeader() {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id

  const profileQuery = useQuery({
    queryKey: ['user-profile', userId],
    queryFn: () => getUserProfile({ data: { userId: userId! } }),
    enabled: Boolean(userId),
  })

  return (
    <header className="w-full bg-background">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center text-foreground transition-opacity hover:opacity-80"
        >
          <DeardayLogo className="h-8 w-auto" />
        </Link>

        <div className="flex items-center gap-2">
          <ModeToggle />
          {!isPending ? (
            session?.user ? (
              <Button variant="outline" asChild>
                <Link to="/profile">
                  {profileQuery.data?.username
                    ? `@${profileQuery.data.username}`
                    : session.user.name || 'Profile'}
                </Link>
              </Button>
            ) : (
              <Button variant="outline" asChild>
                <Link to="/login">Login</Link>
              </Button>
            )
          ) : null}
        </div>
      </div>
      <Separator />
    </header>
  )
}
