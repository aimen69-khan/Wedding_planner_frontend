'use client'
import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

// Convert a Date to a local YYYY-MM-DD string (avoiding the UTC
// off-by-one that Date.toISOString() introduces for non-UTC users).
const toISO = (d) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

// Start of today, with the time stripped so date comparisons are
// stable regardless of when in the day the calendar renders.
const todayMidnight = () => {
  const n = new Date()
  n.setHours(0, 0, 0, 0)
  return n
}

/**
 * MonthCalendar — a small, dependency-free date picker used by the
 * booking modal so couples can pick an event date on every hall.
 *
 * Props:
 *   value:         string | null   YYYY-MM-DD of the selected date
 *   onChange:      (iso: string) => void
 *   disabledDates: Set<string>     YYYY-MM-DD keys that can't be picked
 *                                 (already fully booked or blocked)
 *   minDate:       Date            earliest selectable date (defaults to today)
 *
 * Past dates and disabledDates are visually greyed out and not clickable.
 * The calendar opens on the selected date's month, or today's month when
 * nothing is selected, and the user can page forward/back by month.
 */
export default function MonthCalendar({ value, onChange, disabledDates = new Set(), minDate }) {
  const selected = value ? new Date(value + 'T00:00:00') : null
  const floor = minDate ? new Date(minDate) : todayMidnight()
  floor.setHours(0, 0, 0, 0)

  const [viewYear, setViewYear] = useState(() => (selected ? selected.getFullYear() : floor.getFullYear()))
  const [viewMonth, setViewMonth] = useState(() => (selected ? selected.getMonth() : floor.getMonth()))

  // 6-week grid (42 cells) starting from the Sunday before the 1st
  // of the view month. Trailing days from the previous month and
  // leading days from the next month are rendered greyed-out.
  const days = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1)
    const start = new Date(first)
    start.setDate(start.getDate() - first.getDay())
    const cells = []
    for (let i = 0; i < 42; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      cells.push(d)
    }
    return cells
  }, [viewYear, viewMonth])

  const goPrev = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  const goNext = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }

  // Disable the "prev" arrow once we reach the floor month, so the
  // user can't page back to a month that's entirely in the past.
  const prevDisabled = (() => {
    const firstOfView = new Date(viewYear, viewMonth, 1)
    const firstOfFloor = new Date(floor.getFullYear(), floor.getMonth(), 1)
    return firstOfView <= firstOfFloor
  })()

  const isDisabled = (d) => {
    const iso = toISO(d)
    if (d < floor) return true
    if (disabledDates.has(iso)) return true
    return false
  }
  const inThisMonth = (d) => d.getMonth() === viewMonth
  const isSelected = (d) => selected && toISO(d) === toISO(selected)
  const isToday = (d) => toISO(d) === toISO(todayMidnight())

  return (
    <div className="bg-cream rounded-xl border border-blush-2 p-3">
      {/* Header: month + year + nav arrows */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={goPrev}
          disabled={prevDisabled}
          aria-label="Previous month"
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${prevDisabled ? 'text-gray-300 cursor-not-allowed' : 'text-burg hover:bg-blush'}`}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="font-playfair font-bold text-burg text-sm">
          {MONTHS[viewMonth]} {viewYear}
        </div>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next month"
          className="w-8 h-8 rounded-full flex items-center justify-center text-burg hover:bg-blush transition-colors"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Weekday row */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map(w => (
          <div key={w} className="text-center text-[10px] font-bold uppercase tracking-wide text-gray-400 py-1">
            {w}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          const disabled = isDisabled(d)
          const outside = !inThisMonth(d)
          const selectedNow = isSelected(d)
          const today = isToday(d)
          const iso = toISO(d)
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onChange(iso)}
              className={[
                'h-9 rounded-lg text-xs font-medium transition-all relative',
                selectedNow
                  ? 'bg-burg text-white font-bold shadow-sm'
                  : disabled
                    ? 'text-gray-300 cursor-not-allowed line-through'
                    : outside
                      ? 'text-gray-300 hover:bg-transparent'
                      : 'text-ink hover:bg-blush hover:text-burg',
              ].join(' ')}
              title={disabled ? 'Unavailable for this venue' : ''}
            >
              {d.getDate()}
              {today && !selectedNow && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gold" />
              )}
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 pt-2 border-t border-blush-2 text-[10px] text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-burg" /> Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-gray-200" /> Booked out
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1 h-1 rounded-full bg-gold" /> Today
        </span>
      </div>
    </div>
  )
}
