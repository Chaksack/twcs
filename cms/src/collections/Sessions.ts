import type { CollectionConfig } from 'payload'
import { anyone } from '../access'
import { colourField } from '../fields/colour'

export const weekdays = [
  { label: 'Monday', value: 'mon' },
  { label: 'Tuesday', value: 'tue' },
  { label: 'Wednesday', value: 'wed' },
  { label: 'Thursday', value: 'thu' },
  { label: 'Friday', value: 'fri' },
  { label: 'Saturday', value: 'sat' },
]

const timeValidate = (v: unknown) =>
  typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? true : 'Use 24-hour time, e.g. 09:30'

export const Sessions: CollectionConfig = {
  slug: 'sessions',
  labels: { singular: 'Weekly session', plural: 'Weekly sessions' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'days', 'startTime', 'endTime'],
    group: 'Content',
    description: 'Regular sessions shown in “What’s on this week” on the home page.',
  },
  access: { read: anyone },
  defaultSort: 'startTime',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'description', type: 'text', required: true },
    { name: 'days', type: 'select', hasMany: true, required: true, options: weekdays },
    {
      type: 'row',
      fields: [
        { name: 'startTime', type: 'text', required: true, validate: timeValidate, admin: { placeholder: '10:00' } },
        { name: 'endTime', type: 'text', required: true, validate: timeValidate, admin: { placeholder: '12:00' } },
      ],
    },
    colourField(),
  ],
}

export { timeValidate }
