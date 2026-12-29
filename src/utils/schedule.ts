import type { event } from '../config/event'

type Schedule = Pick<typeof event, 'date' | 'timezone' | 'startTime' | 'endTime'> & {
  ceremony?: { time: string | null }
  reception?: { time: string | null }
}

// Keep malformed overrides from crashing the hero or scheduling a different day.
export function calendarSettings(date: string | null, timezone: string | null) {
  const day = new Date(date + 'T00:00:00Z')
  const validDate = date && Number.isFinite(+day) && day.toISOString().slice(0, 10) === date
  try {
    if (timezone) new Intl.DateTimeFormat('en', { timeZone: timezone })
  } catch {
    timezone = null
  }
  return {
    date: validDate ? date : '2027-01-23',
    timezone: timezone ?? 'Asia/Manila',
  }
}

export function validTime(value: string | null): value is string {
  return !!value && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

export function displayTime(value: string | null) {
  if (!validTime(value)) return null
  const hour = Number(value.slice(0, 2))
  return (hour % 12 || 12) + value.slice(2) + (hour < 12 ? ' AM' : ' PM')
}

export function createSchedule({ date, timezone, startTime, endTime, ceremony, reception }: Schedule) {
  const localDate = new Date(date + 'T00:00:00Z')
  const valid = Number.isFinite(+localDate) && localDate.toISOString().slice(0, 10) === date
  // Resolve the offset on the event date, independently of the guest's timezone.
  // Manila has a constant offset throughout the event day.
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  })
  const noon = new Date(date + 'T12:00:00Z')
  const offset = valid ? Date.parse(date + 'T' + clock.format(noon) + ':00Z') - +noon : 0
  const midnight = +localDate - offset
  const instant = (time: string | null) => valid && validTime(time)
    ? Date.parse(date + 'T' + time + ':00Z') - offset : null
  const start = instant(startTime)
  // A same-day celebration cannot be over while a scheduled gathering is still ahead.
  const starts = [instant(ceremony?.time ?? null), instant(reception?.time ?? null)]
  const end = instant(endTime)
  const validEnd = end !== null && (start === null || start < end) &&
    starts.every(time => time === null || time <= end)
  return {
    instant,
    dateLabel: valid ? localDate.toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }) : null,
    at(now: number) {
      const ended = validEnd && now >= end
      const today = valid && now >= midnight && now < midnight + 86400000
      const seconds = start === null ? null : Math.max(0, Math.ceil((start - now) / 1000))
      return { ended, today, seconds }
    },
  }
}
