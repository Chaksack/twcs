export type BrandColour = 'teal' | 'amber' | 'coral' | 'purple' | 'green' | 'orange' | 'navy'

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
  figuresYear?: string | null
  volunteers?: string | null
  partnerOrganisations?: string | null
  surplusReinvested?: string | null
  summary?: string | null
  pressName?: string | null
  pressRole?: string | null
  pressEmail?: string | null
  pressPhone?: string | null
  pressOutOfHours?: string | null
  hireRates?: string | null
  rateCardUrl?: string | null
  registeredIn?: string | null
  companyNumber?: string | null
  privacyPolicyUrl?: string | null
  photoCredit?: string | null
}

export interface Programme {
  id: number
  title: string
  description: string
  schedule?: string | null
  colour: BrandColour
}

export interface Value {
  name: string
  short: string
  description?: string | null
  colour: BrandColour
}

export type EventCategory = 'Community' | 'Skills' | 'Family' | 'Wellbeing' | 'Partner briefing'

export interface CmsEvent {
  id: number
  title: string
  category: EventCategory
  featured: boolean
  start: string
  end?: string | null
  venue?: string | null
  cost?: string | null
  registrationUrl?: string | null
  description: string
  image: Img | null
}

export type PostCategory = 'Community' | 'Advice' | 'Skills' | 'Families' | 'Wellbeing' | 'Volunteering' | 'News'

export interface Post {
  id: number
  slug: string
  title: string
  category: PostCategory
  excerpt: string
  image: Img | null
  imageCaption?: string | null
  bodyHtml: string
  author?: string | null
  authorRole?: string | null
  authorBio?: string | null
  publishedAt: string
  readMinutes?: number | null
  featured: boolean
  callout?: { title?: string | null; text?: string | null; linkLabel?: string | null; linkUrl?: string | null } | null
}

/** A card in the home page’s “Latest from the hub”. */
export interface NewsItem {
  key: string
  tag: string
  date: string
  title: string
  href: string
  image: Img | null
}

export type TeamGroup = 'leadership' | 'staff' | 'board'

export interface TeamMember {
  id: number
  name: string
  role: string
  group: TeamGroup
  area?: string | null
  email?: string | null
  bio?: string | null
  photo: Img | null
  colour: BrandColour
}

export interface Vacancy {
  id: number
  title: string
  hours?: string | null
  summary?: string | null
  closingDate?: string | null
  url?: string | null
}

export interface Partner {
  id: number
  name: string
  logo: Img | null
  url?: string | null
}

export interface CmsReport {
  id: number
  title: string
  kind: 'report' | 'policy'
  url: string
  size?: number | null
  updatedAt: string
}

export interface PressRelease {
  id: number
  title: string
  date: string
  summary: string
  url?: string | null
  fileUrl?: string | null
}

export interface Coverage {
  id: number
  outlet: string
  outletType?: string | null
  headline: string
  date?: string | null
  url?: string | null
}

export interface BrandAsset {
  id: number
  kind: 'resource' | 'photo'
  title: string
  details?: string | null
  url: string
  image: Img | null
}

export interface HomeData {
  heroEyebrow: string
  heroTitle: string
  heroBody: string
  heroImage: Img | null
  approachImage: Img | null
  approach: { title: string; body: string }[]
  quote: { text?: string | null; name?: string | null; role?: string | null }
  volunteerBenefits: string[]
  programmes: Programme[]
  partners: Partner[]
  news: NewsItem[]
  report: CmsReport | null
}

export interface AboutData {
  intro: string
  heroImage: Img | null
  purpose?: string | null
  whatWeDo?: string | null
  promise?: string | null
  cicText: string[]
  atAGlance: { label: string; value: string }[]
  values: Value[]
  timeline: { year: string; title: string; body: string; colour: BrandColour }[]
  governance?: string | null
  reports: CmsReport[]
}

export interface EventsData {
  upcoming: CmsEvent[]
  past: CmsEvent[]
}

export interface TeamData {
  members: TeamMember[]
  vacancies: Vacancy[]
}

export interface BlogData {
  featured: Post | null
  posts: Post[]
}

export interface PostData {
  post: Post
  related: Post[]
}

export interface MediaData {
  boilerplate?: string | null
  mediaKitUrl?: string | null
  releases: PressRelease[]
  coverage: Coverage[]
  assets: BrandAsset[]
  heroImage: Img | null
  programmeCount: number
  /** The newest Community Interest Report (kind “report”), for “Full detail in our report”. */
  latestReportUrl: string | null
}
