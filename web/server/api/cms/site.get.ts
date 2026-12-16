export default cachedCms('cms-site', async (): Promise<SiteSettings> => {
  const s = await cmsGet<any>('/globals/site-settings', { depth: 0 })
  return {
    streetAddress: s.streetAddress,
    townPostcode: s.townPostcode,
    phone: s.phone,
    email: s.email,
    accessInfo: s.accessInfo,
    mapUrl: s.mapUrl,
    replyTime: s.replyTime,
    emergencyNumber: s.emergencyNumber,
    timezone: s.timezone || 'Europe/London',
    weekdayOpen: s.weekdayOpen || '09:00',
    weekdayClose: s.weekdayClose || '17:00',
    saturdayOpen: s.saturdayOpen || '09:00',
    saturdayClose: s.saturdayClose || '13:00',
    peopleSupported: s.peopleSupported,
    volunteers: s.volunteers,
    volunteerHours: s.volunteerHours,
    registeredIn: s.registeredIn,
    companyNumber: s.companyNumber,
    privacyPolicyUrl: s.privacyPolicyUrl,
    photoCredit: s.photoCredit,
  }
})
