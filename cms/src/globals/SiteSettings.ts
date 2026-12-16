import type { GlobalConfig } from 'payload'
import { anyone } from '../access'
import { timeValidate } from '../collections/Sessions'

const hours = (name: string, label: string, def: string) => ({
  name,
  label,
  type: 'text' as const,
  required: true,
  defaultValue: def,
  validate: timeValidate,
})

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  admin: { group: 'Settings' },
  access: { read: anyone },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            { name: 'streetAddress', type: 'text', defaultValue: '[Street address]' },
            { name: 'townPostcode', label: 'Town and postcode', type: 'text', defaultValue: '[Town, postcode]' },
            { name: 'phone', type: 'text', defaultValue: '[Phone number]' },
            { name: 'email', type: 'email' },
            {
              name: 'accessInfo',
              label: 'Getting here',
              type: 'textarea',
              defaultValue: '[Step-free access, parking and nearest bus stop]',
            },
            { name: 'mapUrl', label: 'Map / directions link', type: 'text' },
            { name: 'replyTime', label: 'Usual reply time', type: 'text', defaultValue: '[x] working days' },
            { name: 'emergencyNumber', type: 'text', defaultValue: '999' },
          ],
        },
        {
          label: 'Opening hours',
          description: 'Used for the “Open now / Closed” badge. Sundays are closed.',
          fields: [
            {
              name: 'timezone',
              type: 'text',
              defaultValue: 'Europe/London',
              admin: { description: 'IANA time zone of the hub.' },
            },
            {
              type: 'row',
              fields: [hours('weekdayOpen', 'Mon–Fri opens', '09:00'), hours('weekdayClose', 'Mon–Fri closes', '17:00')],
            },
            {
              type: 'row',
              fields: [hours('saturdayOpen', 'Saturday opens', '09:00'), hours('saturdayClose', 'Saturday closes', '13:00')],
            },
          ],
        },
        {
          label: 'Impact numbers',
          fields: [
            { name: 'peopleSupported', type: 'text', defaultValue: '[000]' },
            { name: 'volunteers', label: 'Active volunteers', type: 'text', defaultValue: '[00]' },
            { name: 'volunteerHours', type: 'text', defaultValue: '[000]' },
          ],
        },
        {
          label: 'Legal and footer',
          fields: [
            { name: 'registeredIn', type: 'text', defaultValue: '[country]' },
            { name: 'companyNumber', type: 'text', defaultValue: '[number]' },
            { name: 'privacyPolicyUrl', type: 'text' },
            { name: 'photoCredit', type: 'text', defaultValue: 'Photos: Unsplash' },
          ],
        },
      ],
    },
  ],
}
