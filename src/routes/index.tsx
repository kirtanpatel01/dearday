import { createFileRoute, Link } from '@tanstack/react-router'
import {
  ArrowRightIcon,
  CalendarDaysIcon,
  CameraIcon,
  LockIcon,
  SparklesIcon,
  UsersIcon,
} from 'lucide-react'

import { AppHeader } from '#/components/layout/AppHeader'
import { Container } from '#/components/layout/Container'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Skeleton } from '#/components/ui/skeleton'
import { authClient } from '#/lib/auth'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

const PREVIEW_DAYS = [
  { day: 12, hasEntry: true },
  { day: 13, hasEntry: false },
  { day: 14, hasEntry: true },
  { day: 15, hasEntry: true, isToday: true },
  { day: 16, hasEntry: false },
  { day: 17, hasEntry: false },
  { day: 18, hasEntry: false },
]

function LandingPage() {
  const { data: session, isPending: isSessionPending } = authClient.useSession()

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />

      <main className="flex-1">
        <Container className="flex flex-col gap-16 py-12 lg:py-20">
        {/* Hero */}
        <section className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div className="flex flex-col items-start gap-6">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1">
              <SparklesIcon className="size-3.5 text-primary" />
              <span>Your private daily journal, organized by day</span>
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Every day holds a memory worth keeping.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Dearday pairs a clean monthly calendar with a distraction-free
              daily journal. Write down how your day felt, attach photos and
              short video clips, and share your calendar read-only with people
              you trust.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isSessionPending ? (
                <Skeleton className="h-10 w-52 rounded-md" />
              ) : session?.user ? (
                <>
                  <Button size="lg" className="min-h-11 w-full sm:w-auto" asChild>
                    <Link to="/calendar">
                      Open My Calendar
                      <ArrowRightIcon data-icon="inline-end" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="min-h-11 w-full sm:w-auto" asChild>
                    <Link to="/new">Write Today&apos;s Entry</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button size="lg" className="min-h-11 w-full sm:w-auto" asChild>
                    <Link to="/sign-up">
                      Get Started Free
                      <ArrowRightIcon data-icon="inline-end" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="min-h-11 w-full sm:w-auto" asChild>
                    <Link to="/login">Login</Link>
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Visual Preview Card */}
          <Card className="overflow-hidden shadow-lg">
            <CardHeader className="bg-muted/30 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">December 2026</CardTitle>
                  <CardDescription>A quiet week in your journal</CardDescription>
                </div>
                <Badge variant="outline">1 entry / day</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-5 p-5">
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {PREVIEW_DAYS.map((item) => (
                  <div
                    key={item.day}
                    className={`flex flex-col items-center justify-between rounded-lg p-2 text-xs ${
                      item.isToday
                        ? 'bg-primary/10 font-semibold text-primary ring-1 ring-primary/30'
                        : item.hasEntry
                          ? 'bg-muted/60 text-foreground'
                          : 'bg-muted/25 text-muted-foreground'
                    }`}
                  >
                    <span>{item.day}</span>
                    <span
                      className={`mt-1.5 size-1.5 rounded-full ${
                        item.hasEntry ? 'bg-primary' : 'bg-transparent'
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-muted/35 p-4">
                <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    Tuesday, December 15
                  </span>
                  <span>2 photos • 1 video</span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  &ldquo;Took a slow evening walk after rain. The streetlights
                  reflected off the wet pavement and everything felt calm for
                  the first time all week.&rdquo;
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Feature Highlights */}
        <section className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CalendarDaysIcon className="size-4" />
              </div>
              <CardTitle className="text-base">Calendar-First Journal</CardTitle>
              <CardDescription>
                Browse your memories across months and years at a glance. Click
                any day to write, revisit, or edit your entry.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CameraIcon className="size-4" />
              </div>
              <CardTitle className="text-base">Photos &amp; Video Clips</CardTitle>
              <CardDescription>
                Attach photos and short videos to any day and replay them in a
                clean media viewer right inside your entry.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <div className="mb-2 inline-flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <UsersIcon className="size-4" />
              </div>
              <CardTitle className="text-base">Private Sharing</CardTitle>
              <CardDescription>
                Invite close friends or family by username to view your calendar
                in read-only mode, and revoke access anytime.
              </CardDescription>
            </CardHeader>
          </Card>
        </section>
        </Container>
      </main>

      <footer className="border-t py-6">
        <Container className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Dearday</span>
          <span className="inline-flex items-center gap-1.5">
            <LockIcon className="size-3" />
            Private by default
          </span>
        </Container>
      </footer>
    </div>
  )
}
