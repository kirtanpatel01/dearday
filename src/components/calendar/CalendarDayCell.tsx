import { ImageIcon, PlusIcon } from 'lucide-react'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import type { Entry } from '#/db/schema'
import type { CalendarCell } from '#/lib/date'
import { MONTH_NAMES } from '#/lib/date'
import { cn } from '#/lib/utils'

interface CalendarDayCellProps {
  cell: CalendarCell
  entry?: Entry
  onSelectEmptyDate: (isoDate: string) => void
  onSelectEntry: (entry: Entry) => void
}

export function CalendarDayCell({
  cell,
  entry,
  onSelectEmptyDate,
  onSelectEntry,
}: CalendarDayCellProps) {
  const [, monthStr] = cell.isoDate.split('-')
  const shortMonth = MONTH_NAMES[Number(monthStr) - 1]?.slice(0, 3)
  const dayLabel =
    cell.dayNumber === 1 && shortMonth
      ? `${shortMonth} ${cell.dayNumber}`
      : String(cell.dayNumber)

  const dayNumberBadge = (
    <span
      className={cn(
        'inline-flex size-6 items-center justify-center rounded-full text-xs font-medium',
        cell.isToday && 'bg-primary text-primary-foreground font-semibold',
        !cell.isToday && cell.isCurrentMonth && 'text-foreground',
        !cell.isToday && !cell.isCurrentMonth && 'text-muted-foreground',
        cell.dayNumber === 1 && !cell.isToday && 'w-auto px-1.5',
      )}
    >
      {dayLabel}
    </span>
  )

  if (!entry) {
    return (
      <Button
        type="button"
        variant="ghost"
        onClick={() => onSelectEmptyDate(cell.isoDate)}
        className={cn(
          'group flex h-20 w-full flex-col items-end justify-between rounded-none border-r border-b border-border p-1.5 font-normal hover:bg-accent/50 sm:h-28 sm:p-2 md:h-32',
          !cell.isCurrentMonth && 'bg-muted/30',
          cell.isToday && 'bg-primary/5',
        )}
      >
        {dayNumberBadge}
        <span className="hidden self-start text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 sm:inline-flex">
          <PlusIcon className="size-3.5" />
        </span>
      </Button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => onSelectEntry(entry)}
      className={cn(
        'flex h-20 w-full flex-col justify-between gap-1 border-r border-b border-border p-1.5 text-left transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-28 sm:gap-1.5 sm:p-2 md:h-32',
        !cell.isCurrentMonth && 'bg-muted/30',
        cell.isToday && 'bg-primary/5',
      )}
    >
      <div className="flex w-full items-center justify-end">
        {dayNumberBadge}
      </div>

      <div className="flex w-full justify-center sm:hidden">
        <span className="size-2 rounded-full bg-primary" />
      </div>

      <div className="hidden w-full flex-col gap-1 rounded-md border border-border border-l-2 border-l-primary bg-card px-2 py-1.5 sm:flex">
        <p className="line-clamp-2 text-xs leading-snug text-card-foreground">
          {entry.content}
        </p>
        {entry.images.length > 0 && (
          <div className="flex items-center">
            <Badge variant="secondary" className="gap-1 px-1.5 py-0 text-[10px]">
              <ImageIcon className="size-3" />
              <span>{entry.images.length}</span>
            </Badge>
          </div>
        )}
      </div>
    </button>
  )
}
