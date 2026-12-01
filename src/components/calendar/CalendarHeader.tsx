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
          <SelectTrigger className="flex-1 sm:w-[130px] sm:flex-none" aria-label="Select month">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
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
          <SelectTrigger className="w-[96px]" aria-label="Select year">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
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
                aria-label="Previous month"
              >
                <ChevronLeftIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="flex items-center gap-1.5">
              <span>Previous month</span>
              <Kbd>←</Kbd>
            </TooltipContent>
          </Tooltip>

          <Button variant="outline" onClick={onToday}>
            Today
          </Button>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={onNextMonth}
                aria-label="Next month"
              >
                <ChevronRightIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="flex items-center gap-1.5">
              <span>Next month</span>
              <Kbd>→</Kbd>
            </TooltipContent>
          </Tooltip>
        </ButtonGroup>
      </div>
    </div>
  )
}
