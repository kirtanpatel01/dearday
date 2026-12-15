import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { CalendarGrid } from '#/components/calendar/CalendarGrid'
import { CalendarHeader } from '#/components/calendar/CalendarHeader'
import { EntryDetailDialog } from '#/components/calendar/EntryDetailDialog'
import { AppHeader } from '#/components/layout/AppHeader'
import { Container } from '#/components/layout/Container'
import { Alert, AlertDescription } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Spinner } from '#/components/ui/spinner'
import type { Entry } from '#/db/schema'
import { authClient } from '#/lib/auth'
import { getSharedEntriesByMonth } from '#/server/entries'

export const Route = createFileRoute('/calendar/$username')({
  component: SharedCalendarPage,
})

function SharedCalendarPage() {
  const { username } = Route.useParams()
  const navigate = useNavigate()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const viewerUserId = session?.user?.id

  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null)

  useEffect(() => {
    if (!isSessionPending && !session?.user) {
      navigate({ to: '/login', replace: true })
    }
  }, [isSessionPending, session, navigate])

  const entriesQuery = useQuery({
    queryKey: ['shared-entries', viewerUserId, username, year, month],
    queryFn: () =>
      getSharedEntriesByMonth({
        data: {
          viewerUserId: viewerUserId!,
          ownerUsername: username,
          year,
          month,
        },
      }),
    enabled: Boolean(viewerUserId),
    retry: false,
  })

  function handlePrevMonth() {
    if (month === 0) {
      setYear((y) => y - 1)
      setMonth(11)
    } else {
      setMonth((m) => m - 1)
    }
  }

  function handleNextMonth() {
    if (month === 11) {
      setYear((y) => y + 1)
      setMonth(0)
    } else {
      setMonth((m) => m + 1)
    }
  }

  function handleToday() {
    const today = new Date()
    setYear(today.getFullYear())
    setMonth(today.getMonth())
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (selectedEntry) return
      if (e.key === 'ArrowLeft') handlePrevMonth()
      if (e.key === 'ArrowRight') handleNextMonth()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedEntry, month])

  const isAuthLoading = isSessionPending || !session?.user

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />

      {isAuthLoading ? (
        <main className="flex flex-1 items-center justify-center py-6">
          <Container className="flex items-center justify-center">
            <Spinner />
          </Container>
        </main>
      ) : (
      <main className="flex-1 py-6">
        <Container className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Read-only</Badge>
            <span className="text-sm text-muted-foreground">
              Viewing @{username}&apos;s calendar
            </span>
          </div>
          <Button variant="outline" asChild>
            <Link to="/profile">Back to Profile</Link>
          </Button>
        </div>

        {entriesQuery.isError ? (
          <Alert variant="destructive">
            <AlertDescription>
              {entriesQuery.error instanceof Error
                ? entriesQuery.error.message
                : 'You do not have permission to view this calendar'}
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <CalendarHeader
              year={year}
              month={month}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onToday={handleToday}
              onSelectMonth={setMonth}
              onSelectYear={setYear}
            />

            <CalendarGrid
              year={year}
              month={month}
              entries={entriesQuery.data ?? []}
              isLoading={entriesQuery.isLoading}
              onSelectEmptyDate={() => {}}
              onSelectEntry={(entry) => setSelectedEntry(entry)}
            />
          </>
        )}
        </Container>
      </main>
      )}

      <EntryDetailDialog
        entry={selectedEntry}
        open={Boolean(selectedEntry)}
        onOpenChange={(open) => {
          if (!open) setSelectedEntry(null)
        }}
        readOnly
      />
    </div>
  )
}
