import { createFileRoute, Link } from '@tanstack/react-router'

import { AppHeader } from '#/components/layout/AppHeader'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <main className="flex flex-1 items-center justify-center p-4">
        <Card>
        <CardHeader>
          <CardTitle>Dearday</CardTitle>
          <CardDescription>
            Your personal daily journal and calendar.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link to="/sign-up">Sign up</Link>
            </Button>
          </div>
        </CardFooter>
        </Card>
      </main>
    </div>
  )
}
