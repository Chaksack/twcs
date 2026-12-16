/** Site-wide settings (address, hours, numbers). Fetched once and shared by every page. */
export function useSite() {
  return useFetch<SiteSettings>('/api/cms/site', { key: 'site', dedupe: 'defer' })
}
