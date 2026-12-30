/** Colour of an event's category tag (Events page, home news). */
export const EVENT_COLOURS: Record<EventCategory, BrandColour> = {
  Community: 'teal',
  Skills: 'green',
  Family: 'orange',
  Wellbeing: 'purple',
  'Partner briefing': 'navy',
}

/** Colour of a blog topic tag. Volunteering uses a darker amber so white text stays readable. */
export const POST_COLOURS: Record<PostCategory, string> = {
  Community: '#0E7C7B',
  Advice: '#1B2A41',
  Skills: '#3F8F4E',
  Families: '#C2410C',
  Wellbeing: '#7B3F8C',
  Volunteering: '#A16207',
  News: '#1B2A41',
}

export const BLOG_TOPICS = ['All', 'Advice', 'Community', 'Families', 'Skills', 'Volunteering', 'Wellbeing', 'News'] as const

/** True for CMS text that is still a “[placeholder]”. */
export const isPlaceholder = (s?: string | null) => !s || /^\[.*\]$/.test(s.trim())
