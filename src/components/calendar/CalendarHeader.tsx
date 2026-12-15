import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { ButtonGroup } from '#/components/ui/button-group'
import { Kbd } from '#/components/ui/kbd'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import { MONTH_NAMES } from '#/lib/date'

interface CalendarHeaderProps {
  year: number
  month: number
  onPrevMonth: () => void
  onNextMonth: () => void
  onToday: () => void
  onSelectMonth: (month: number) => void
  onSelectYear: (year: number) => void
}

export function CalendarHeader({
  year,
  month,
  onPrevMonth,
  onNextMonth,
  onToday,
  onSelectMonth,
  onSelectYear,
}: CalendarHeaderProps) {
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold tracking-tight">
          {MONTH_NAMES[month]} {year}
        </h1>
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <Select
          value={String(month)}
          onValueChange={(value) => onSelectMonth(Number(value))}
        >
          <SelectTrigger aria-label="Select month" className="min-h-11 flex-1 sm:min-h-9 sm:flex-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="max-h-80">
            <SelectGroup>
              {MONTH_NAMES.map((name, index) => (
                <SelectItem key={name} value={String(index)}>
                  {name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select
          value={String(year)}
          onValueChange={(value) => onSelectYear(Number(value))}
        >
          <SelectTrigger aria-label="Select year" className="min-h-11 sm:min-h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" className="max-h-80">
            <SelectGroup>
              {years.map((y) => (
                <SelectItem key={y} value={String(y)}>
                  {y}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <ButtonGroup>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={onPrevMonth}
                className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9"
                aria-label="Previous month"
              >
                <ChevronLeftIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Previous month</span>
              <Kbd>←</Kbd>
            </TooltipContent>
          </Tooltip>

          <Button variant="outline" onClick={onToday} className="min-h-11 sm:min-h-9">
            Today
          </Button>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={onNextMonth}
                className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9"
                aria-label="Next month"
              >
                <ChevronRightIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <span>Next month</span>
              <Kbd>→</Kbd>
            </TooltipContent>
          </Tooltip>
        </ButtonGroup>
      </div>
    </div>
  )
}
