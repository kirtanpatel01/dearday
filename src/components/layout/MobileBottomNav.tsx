import { Link, useRouterState } from '@tanstack/react-router'
import { CalendarIcon, PenLineIcon, UserIcon } from 'lucide-react'

import { UserAvatar } from '#/components/ui/user-avatar'
import { useMyAvatar } from '#/hooks/use-avatar'
import { authClient } from '#/lib/auth'
import { cn } from '#/lib/utils'

export function MobileBottomNav() {
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id
  const { avatarUrl } = useMyAvatar(userId)
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  if (!session?.user) return null

  const isCalendar =
    pathname === '/calendar' || pathname.startsWith('/calendar/')
  const isNew = pathname === '/new'
  const isProfile = pathname === '/profile'

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="mx-auto grid h-14 max-w-md grid-cols-3">
        <Link
          to="/calendar"
          aria-label="Calendar"
          className={cn(
            'flex items-center justify-center transition-colors',
            isCalendar
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <CalendarIcon className="size-5" />
        </Link>

        <Link
          to="/new"
          aria-label="Today's entry"
          className={cn(
            'flex items-center justify-center transition-colors',
            isNew
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <PenLineIcon className="size-5" />
        </Link>

        <Link
          to="/profile"
          aria-label="Profile"
          className={cn(
            'flex items-center justify-center transition-colors',
            isProfile
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {avatarUrl ? (
            <UserAvatar
              src={avatarUrl}
              name={session.user.name || 'Profile'}
              size="sm"
            />
          ) : (
            <UserIcon className="size-5" />
          )}
        </Link>
      </div>
    </nav>
  )
}
