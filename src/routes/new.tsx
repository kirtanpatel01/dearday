import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { z } from 'zod'

import { EntryForm } from '#/components/entry/EntryForm'
import { AppHeader } from '#/components/layout/AppHeader'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '#/components/ui/breadcrumb'
import { Skeleton } from '#/components/ui/skeleton'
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

  const entryQuery = useQuery({
    queryKey: ['entry', date],
    queryFn: () => getEntryByDate({ data: { date } }),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  })

  const saveMutation = useMutation({
    mutationFn: (payload: { date: string; content: string; images: string[] }) =>
      upsertEntry({ data: payload }),
    onSuccess: () => {
      toast.success('Journal entry saved')
      queryClient.invalidateQueries({ queryKey: ['entries'] })
      queryClient.invalidateQueries({ queryKey: ['entry', date] })
      navigate({ to: '/' })
    },
    onError: () => {
      toast.error('Failed to save journal entry')
    },
  })

  const existingEntry = entryQuery.data
  const isEdit = Boolean(existingEntry)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Calendar</Link>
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
          onCancel={() => navigate({ to: '/' })}
          onSave={(data) => saveMutation.mutate(data)}
        />
      </main>
    </div>
  )
}
