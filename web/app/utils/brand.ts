/** Brand palette: each hand in the logo is one colour. */
export const COLOURS: Record<BrandColour, { bg: string; ink: string; onDark: string }> = {
  teal: { bg: '#0E7C7B', ink: '#FFFFFF', onDark: '#2BB3B1' },
  amber: { bg: '#F2A541', ink: '#1B2A41', onDark: '#F2A541' },
  coral: { bg: '#E4572E', ink: '#FFFFFF', onDark: '#F07A55' },
  purple: { bg: '#7B3F8C', ink: '#FFFFFF', onDark: '#B77BCB' },
  green: { bg: '#3F8F4E', ink: '#FFFFFF', onDark: '#6CC17D' },
  navy: { bg: '#1B2A41', ink: '#FFFFFF', onDark: '#D3DAE5' },
}

export const colour = (c?: string | null) => COLOURS[(c as BrandColour) ?? 'teal'] ?? COLOURS.teal

export const EVENT_COLOURS: Record<EventCategory, BrandColour> = {
  Community: 'teal',
  Family: 'coral',
  Wellbeing: 'purple',
  Skills: 'green',
}

/** True for CMS text that is still a “[placeholder]”. */
export const isPlaceholder = (s?: string | null) => !s || /^\[.*\]$/.test(s.trim())
