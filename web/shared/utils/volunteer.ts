/**
 * The volunteer sign-up form's options and rules, shared by the form (browser)
 * and /api/forms/volunteer (server) so both check the same things.
 * The availability values must match the select options of the CMS's
 * volunteer-applications collection.
 */
export const VOLUNTEER_AVAILABILITY = [
  { value: 'weekday-daytimes', label: 'Weekday daytimes' },
  { value: 'weekday-evenings', label: 'Weekday evenings' },
  { value: 'weekends', label: 'Weekends' },
] as const

export type VolunteerAvailability = (typeof VOLUNTEER_AVAILABILITY)[number]['value']

export interface VolunteerSignup {
  name: string
  email: string
  phone: string
  postcode: string
  /** Ids of the programmes they ticked. */
  programmes: string[]
  /** Ticked "Wherever I'm needed". */
  anyRole: boolean
  availability: string[]
  /** "Anything you'd like us to know?" */
  interest: string
  consent: boolean
}

export type VolunteerErrors = Partial<Record<'name' | 'email' | 'consent', string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateVolunteer(v: Pick<VolunteerSignup, 'name' | 'email' | 'consent'>): VolunteerErrors {
  const errors: VolunteerErrors = {}
  if (!v.name.trim()) errors.name = 'Enter your full name.'
  if (!EMAIL.test(v.email.trim())) errors.email = 'Enter an email address like name@example.com.'
  if (v.consent !== true) errors.consent = 'Tick this box so we can contact you.'
  return errors
}

export function isAvailability(value: string): value is VolunteerAvailability {
  return VOLUNTEER_AVAILABILITY.some((a) => a.value === value)
}

/** The ticked programme ids that exist in the CMS, as numbers; a stale or forged id is dropped so it can't fail the save. */
export function knownIds(picked: string[], existing: (number | string)[]): number[] {
  const ids = new Set(existing.map(String))
  return [...new Set(picked.filter((id) => /^\d+$/.test(id) && ids.has(id)))].map(Number)
}
