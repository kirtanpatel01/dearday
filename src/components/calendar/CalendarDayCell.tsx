import { ImageIcon, PlusIcon, VideoIcon } from 'lucide-react'

import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import type { Entry } from '#/db/schema'
import type { CalendarCell } from '#/lib/date'
import { MONTH_NAMES } from '#/lib/date'
import { isVideoUrl } from '#/lib/media'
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
        'inline-flex h-5 min-w-5 items-center justify-center rounded-full text-[11px] font-medium sm:h-6 sm:min-w-6 sm:text-xs',
        cell.isToday && 'bg-primary text-primary-foreground font-semibold',
        !cell.isToday && cell.isCurrentMonth && 'text-foreground',
        !cell.isToday && !cell.isCurrentMonth && 'text-muted-foreground',
        cell.dayNumber === 1 && !cell.isToday && 'w-auto px-1 sm:px-1.5',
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
          'group flex h-20 w-full flex-col items-start justify-between rounded-xl bg-muted/35 p-1.5 font-normal transition-all hover:bg-accent/50 sm:h-28 sm:p-2.5 md:h-32',
          !cell.isCurrentMonth && 'bg-muted/15 opacity-55',
          cell.isToday && 'bg-primary/5 ring-1 ring-primary/30',
        )}
      >
        <div className="flex w-full items-center justify-between">
          {dayNumberBadge}
          <span className="hidden text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 sm:inline-flex">
            <PlusIcon className="size-3.5" />
          </span>
        </div>
        <span className="hidden text-[11px] text-muted-foreground/60 opacity-0 transition-opacity group-hover:opacity-100 sm:inline">
          Add entry
        </span>
      </Button>
    )
  }

  const imageCount = entry.images.filter((src) => !isVideoUrl(src)).length
  const videoCount = entry.images.filter((src) => isVideoUrl(src)).length

  return (
    <button
      type="button"
      onClick={() => onSelectEntry(entry)}
      className={cn(
        'group flex h-20 w-full flex-col justify-between gap-1 overflow-hidden rounded-xl bg-primary/[0.06] p-1.5 text-left ring-1 ring-primary/25 transition-all hover:bg-primary/[0.11] hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-28 sm:gap-1.5 sm:p-2.5 md:h-32',
        !cell.isCurrentMonth && 'bg-muted/30 opacity-75',
        cell.isToday && 'bg-primary/15 ring-1 ring-primary/60',
      )}
    >
      <div className="flex w-full items-center justify-between gap-1">
        {dayNumberBadge}
        <div className="hidden items-center gap-1 sm:flex">
          {imageCount > 0 && (
            <Badge variant="secondary">
              <ImageIcon className="size-3" />
              <span>{imageCount}</span>
            </Badge>
          )}
          {videoCount > 0 && (
            <Badge variant="secondary">
              <VideoIcon className="size-3" />
              <span>{videoCount}</span>
            </Badge>
          )}
        </div>
      </div>

      <div className="flex w-full flex-col items-start gap-0.5 text-[10px] leading-none font-medium sm:hidden">
        {imageCount === 0 && videoCount === 0 ? (
          <span className="size-1.5 rounded-full bg-primary" />
        ) : (
          <>
            {imageCount > 0 && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <ImageIcon className="size-2.5 shrink-0" />
                <span>{imageCount}</span>
              </span>
            )}
            {videoCount > 0 && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <VideoIcon className="size-2.5 shrink-0" />
                <span>{videoCount}</span>
              </span>
            )}
          </>
        )}
      </div>

      <div className="hidden w-full flex-1 flex-col justify-end sm:flex">
        <p className="line-clamp-3 text-xs leading-relaxed text-card-foreground/90">
          {entry.content}
        </p>
      </div>
    </button>
  )
}
