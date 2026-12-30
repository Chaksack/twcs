import { describe, expect, it } from 'vitest'
import { VOLUNTEER_AVAILABILITY, isAvailability, knownIds, validateVolunteer } from '../shared/utils/volunteer'

const ok = { name: 'Ada Lovelace', email: 'ada@example.com', consent: true }

describe('validateVolunteer', () => {
  it('accepts a complete sign-up', () => {
    expect(validateVolunteer(ok)).toEqual({})
  })

  it('asks for a name', () => {
    expect(validateVolunteer({ ...ok, name: '   ' })).toEqual({ name: 'Enter your full name.' })
  })

  it.each(['', 'ada', 'ada@', 'ada@example', 'a da@example.com'])('rejects the email %j', (email) => {
    expect(validateVolunteer({ ...ok, email }).email).toBeTruthy()
  })

  it('requires consent to be exactly true', () => {
    expect(validateVolunteer({ ...ok, consent: false }).consent).toBeTruthy()
    expect(validateVolunteer({ ...ok, consent: 'true' as unknown as boolean }).consent).toBeTruthy()
  })

  it('reports every problem at once', () => {
    expect(Object.keys(validateVolunteer({ name: '', email: '', consent: false })).sort()).toEqual([
      'consent',
      'email',
      'name',
    ])
  })
})

describe('isAvailability', () => {
  it('knows the three options and nothing else', () => {
    expect(['weekday-daytimes', 'weekday-evenings', 'weekends'].every(isAvailability)).toBe(true)
    expect(isAvailability('mornings')).toBe(false)
  })
})

describe('availability options', () => {
  it("lists the design's availability labels", () => {
    expect(VOLUNTEER_AVAILABILITY.map((a) => a.label)).toEqual(['Weekday daytimes', 'Weekday evenings', 'Weekends'])
  })
})

describe('knownIds', () => {
  it('keeps only ticked ids that exist in the CMS, as numbers', () => {
    expect(knownIds(['2', '5', '999', 'x', ' 3'], [1, 2, 3, 5])).toEqual([2, 5])
  })
  it('drops duplicates', () => expect(knownIds(['2', '2'], [2])).toEqual([2]))
  it('is empty when nothing is ticked', () => expect(knownIds([], [1, 2])).toEqual([]))
})
