import { describe, expect, it } from 'vitest'
import { eventDate, timeRange } from '../app/utils/time'

describe('eventDate', () => {
  it('formats in the hub’s time zone', () => {
    // 23:30 UTC on 30 June is 00:30 on 1 July in London (BST).
    const d = eventDate('2027-06-30T23:30:00Z', 'Europe/London')
    expect(d.long).toBe('Thursday, 1 July 2027')
    expect(d.short).toBe('1 July 2027')
    expect(d.time).toBe('00:30')
  })
})

describe('timeRange', () => {
  it('joins start and end with an en dash', () => {
    expect(timeRange('2027-03-14T10:00:00Z', '2027-03-14T15:00:00Z', 'Europe/London')).toBe('10:00–15:00')
  })
  it('shows only the start when there is no end', () => {
    expect(timeRange('2027-03-14T10:00:00Z', null, 'Europe/London')).toBe('10:00')
  })
})
