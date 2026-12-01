import { CalendarDayCell } from '#/components/calendar/CalendarDayCell'
import { Skeleton } from '#/components/ui/skeleton'
import type { Entry } from '#/db/schema'
import { buildMonthGrid, WEEKDAY_NAMES } from '#/lib/date'

interface CalendarGridProps {
  year: number
  month: number
  entries: Entry[]
  isLoading: boolean
  onSelectEmptyDate: (isoDate: string) => void
  onSelectEntry: (entry: Entry) => void
}

export function CalendarGrid({
  year,
  month,
  entries,
  isLoading,
  onSelectEmptyDate,
  onSelectEntry,
}: CalendarGridProps) {
  const cells = buildMonthGrid(year, month)
  const entryByDate = new Map(entries.map((entry) => [entry.date, entry]))

  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <div className="grid grid-cols-7 border-b bg-muted/40">
        {WEEKDAY_NAMES.map((day) => (
          <div
            key={day}
            className="border-r px-1 py-2 text-center text-[11px] font-medium text-muted-foreground last:border-r-0 sm:px-2 sm:text-xs"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 [&>*:nth-child(7n)]:border-r-0">
        {cells.map((cell) => (
          <CalendarDayCell
            key={cell.isoDate}
            cell={cell}
            entry={entryByDate.get(cell.isoDate)}
            onSelectEmptyDate={onSelectEmptyDate}
            onSelectEntry={onSelectEntry}
          />
        ))}
      </div>
    </div>
  )
}
