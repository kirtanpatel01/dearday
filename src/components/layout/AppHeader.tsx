import { Link } from '@tanstack/react-router'

import { DeardayLogo } from '#/components/brand/DeardayLogo'
import { Separator } from '#/components/ui/separator'

export function AppHeader() {
  return (
    <header className="w-full bg-background">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center text-foreground transition-opacity hover:opacity-80"
        >
          <DeardayLogo className="h-8 w-auto" />
        </Link>
      </div>
      <Separator />
    </header>
  )
}
