import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'

import { CalendarGrid } from '#/components/calendar/CalendarGrid'
import { CalendarHeader } from '#/components/calendar/CalendarHeader'
import { EntryDetailDialog } from '#/components/calendar/EntryDetailDialog'
import { AppHeader } from '#/components/layout/AppHeader'
import { Container } from '#/components/layout/Container'
import { Spinner } from '#/components/ui/spinner'
import type { Entry } from '#/db/schema'
import { authClient } from '#/lib/auth'
import { deleteEntry, getEntriesByMonth } from '#/server/entries'

export const Route = createFileRoute('/calendar/')({
  component: CalendarPage,
})

function CalendarPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: session, isPending: isSessionPending } = authClient.useSession()

  useEffect(() => {
    if (!isSessionPending && !session?.user) {
      navigate({ to: '/login', replace: true })
    }
  }, [isSessionPending, session, navigate])

  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selectedEntry, setSelectedEntry] = useState<Entry | null>(null)

  const userId = session?.user?.id

  const entriesQuery = useQuery({
    queryKey: ['entries', userId, year, month],
    queryFn: () => getEntriesByMonth({ data: { userId: userId!, year, month } }),
    enabled: Boolean(userId),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteEntry({ data: { userId: userId!, id } }),
    onSuccess: () => {
      toast.success('Entry deleted')
      setSelectedEntry(null)
      queryClient.invalidateQueries({ queryKey: ['entries'] })
    },
    onError: () => {
      toast.error('Failed to delete entry')
    },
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
              onSelectEmptyDate={(isoDate) =>
                navigate({ to: '/new', search: { date: isoDate } })
              }
              onSelectEntry={(entry) => setSelectedEntry(entry)}
            />
          </Container>
        </main>
      )}

      <EntryDetailDialog
        entry={selectedEntry}
        open={Boolean(selectedEntry)}
        isDeleting={deleteMutation.isPending}
        onOpenChange={(open) => {
          if (!open) setSelectedEntry(null)
        }}
        onEdit={(entry) => {
          setSelectedEntry(null)
          navigate({ to: '/new', search: { date: entry.date } })
        }}
        onDelete={(id) => deleteMutation.mutate(id)}
      />
    </div>
  )
}
