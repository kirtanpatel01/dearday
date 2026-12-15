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
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-7 gap-1.5 px-1 sm:gap-2.5">
        {WEEKDAY_NAMES.map((day) => (
          <div
            key={day}
            className="py-1.5 text-center text-[11px] font-semibold tracking-wider text-muted-foreground uppercase sm:text-xs"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
        {isLoading
          ? cells.map((cell) => (
              <Skeleton
                key={cell.isoDate}
                className="h-20 w-full rounded-xl sm:h-28 md:h-32"
              />
            ))
          : cells.map((cell) => (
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
