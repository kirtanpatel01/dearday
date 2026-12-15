import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

import { EntryForm } from '#/components/entry/EntryForm'
import { AppHeader } from '#/components/layout/AppHeader'
import { Container } from '#/components/layout/Container'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '#/components/ui/breadcrumb'
import { Spinner } from '#/components/ui/spinner'
import { authClient } from '#/lib/auth'
import { getTodayISO } from '#/lib/date'
import { getEntryByDate, upsertEntry } from '#/server/entries'

const newSearchSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
})

export const Route = createFileRoute('/new')({
  validateSearch: newSearchSchema,
  component: NewEntryPage,
})

function NewEntryPage() {
  const { date: searchDate } = Route.useSearch()
  const date = searchDate ?? getTodayISO()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const userId = session?.user?.id

  useEffect(() => {
    if (!isSessionPending && !session?.user) {
      navigate({ to: '/login', replace: true })
    }
  }, [isSessionPending, session, navigate])

  const entryQuery = useQuery({
    queryKey: ['entry', userId, date],
    queryFn: () => getEntryByDate({ data: { userId: userId!, date } }),
    enabled: Boolean(userId),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  })

  const saveMutation = useMutation({
    mutationFn: (payload: { date: string; content: string; images: string[] }) =>
      upsertEntry({ data: { ...payload, userId: userId! } }),
    onSuccess: () => {
      toast.success('Journal entry saved')
      queryClient.invalidateQueries({ queryKey: ['entries'] })
      queryClient.invalidateQueries({ queryKey: ['entry', date] })
      navigate({ to: '/calendar' })
    },
    onError: () => {
      toast.error('Failed to save journal entry')
    },
  })

  const existingEntry = entryQuery.data
  const isEdit = Boolean(existingEntry)

  if (isSessionPending || !session?.user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />

      <main className="flex-1 py-6">
        <Container className="flex flex-col gap-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/calendar">Calendar</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>
                {isEdit ? 'Edit Entry' : 'New Entry'}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <EntryForm
          key={existingEntry ? `edit-${existingEntry.id}` : `new-${date}`}
          date={date}
          initialContent={existingEntry?.content ?? ''}
          initialImages={existingEntry?.images ?? []}
          isEdit={isEdit}
          isSaving={saveMutation.isPending}
          onCancel={() => navigate({ to: '/calendar' })}
          onSave={(data) => saveMutation.mutate(data)}
        />
        </Container>
      </main>
    </div>
  )
}
