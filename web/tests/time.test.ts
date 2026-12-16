import { describe, expect, it } from 'vitest'
import { fmtTime, openStatus } from '../app/utils/time'

const hours = {
  timezone: 'Europe/London',
  weekdayOpen: '09:00',
  weekdayClose: '17:00',
  saturdayOpen: '09:00',
  saturdayClose: '13:00',
}
// Winter dates, so London time equals UTC.
const at = (iso: string) => new Date(`${iso}Z`)

describe('fmtTime', () => {
  it.each([
    ['09:00', '9am'],
    ['12:00', '12pm'],
    ['13:30', '1:30pm'],
    ['00:00', '12am'],
  ])('%s → %s', (input, out) => expect(fmtTime(input)).toBe(out))
})

describe('openStatus', () => {
  it('is open during weekday hours', () => {
    expect(openStatus(hours, at('2026-12-16T10:00:00'))).toEqual({ open: true, text: 'Open now · until 5pm' })
  })
  it('opens later today before opening time', () => {
    expect(openStatus(hours, at('2026-12-16T07:30:00')).text).toBe('Closed · opens today at 9am')
  })
  it('opens tomorrow after closing on a weekday', () => {
    expect(openStatus(hours, at('2026-12-16T18:00:00')).text).toBe('Closed · opens tomorrow at 9am')
  })
  it('uses Saturday hours', () => {
    expect(openStatus(hours, at('2026-12-19T12:59:00')).text).toBe('Open now · until 1pm')
    expect(openStatus(hours, at('2026-12-19T13:00:00')).text).toBe('Closed · opens Monday at 9am')
  })
  it('is closed on Sunday', () => {
    expect(openStatus(hours, at('2026-12-20T11:00:00')).text).toBe('Closed · opens tomorrow at 9am')
  })
})
