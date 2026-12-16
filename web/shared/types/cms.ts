export type BrandColour = 'teal' | 'amber' | 'coral' | 'purple' | 'green' | 'navy'
export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'

export interface Img {
  url: string
  alt: string
  width?: number | null
  height?: number | null
}

export interface SiteSettings {
  streetAddress?: string | null
  townPostcode?: string | null
  phone?: string | null
  email?: string | null
  accessInfo?: string | null
  mapUrl?: string | null
  replyTime?: string | null
  emergencyNumber?: string | null
  timezone: string
  weekdayOpen: string
  weekdayClose: string
  saturdayOpen: string
  saturdayClose: string
  peopleSupported?: string | null
  volunteers?: string | null
  volunteerHours?: string | null
  registeredIn?: string | null
  companyNumber?: string | null
  privacyPolicyUrl?: string | null
  photoCredit?: string | null
}

export interface Value {
  name: string
  short: string
  description: string
  colour: BrandColour
}

export interface Slide {
  eyebrow: string
  title: string
  body: string
  image: Img | null
}

export interface SupportNeed {
  id: number
  label: string
  service: string
  description: string
  when: string
  day: Weekday
  colour: BrandColour
}

export interface Session {
  id: number
  name: string
  description: string
  days: Weekday[]
  startTime: string
  endTime: string
  colour: BrandColour
}

export type EventCategory = 'Community' | 'Family' | 'Wellbeing' | 'Skills'

export interface CmsEvent {
  id: number
  title: string
  category: EventCategory
  featured: boolean
  start: string
  end?: string | null
  venue?: string | null
  description: string
  image: Img | null
}

export interface TeamMember {
  id: number
  name: string
  role: string
  group: 'staff' | 'board'
  bio?: string | null
  photo: Img | null
  colour: BrandColour
}

export interface VolunteerRole {
  id: number
  title: string
  description: string
  commitment?: string | null
  colour: BrandColour
}

export interface Partner {
  id: number
  name: string
  logo: Img | null
  url?: string | null
}

export interface Report {
  id: number
  title: string
  url: string
}

export interface HomeData {
  slides: Slide[]
  autoplaySeconds: number
  steps: { title: string; body: string }[]
  visitImage: Img | null
  needs: SupportNeed[]
  sessions: Session[]
  values: Value[]
}

export interface AboutData {
  intro: string
  heroImage: Img | null
  purpose?: string | null
  whatWeDo?: string | null
  promise?: string | null
  cicText: string[]
  values: Value[]
  timeline: { year: string; title: string; body: string; colour: BrandColour }[]
  storyImage: Img | null
  reports: Report[]
}

export interface GetInvolvedData {
  roles: VolunteerRole[]
  partners: Partner[]
  donations: {
    amounts: { label: string; impact: string }[]
    monthlyUrl?: string | null
    oneOffUrl?: string | null
  }
}
