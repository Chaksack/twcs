import type { SelectField } from 'payload'

/** The five TWCShub brand colours (one per hand in the logo), plus orange and navy. */
export const brandColours = [
  { label: 'Teal (Unity)', value: 'teal' },
  { label: 'Amber (Warmth)', value: 'amber' },
  { label: 'Coral (Courage)', value: 'coral' },
  { label: 'Purple (Dignity)', value: 'purple' },
  { label: 'Green (Growth)', value: 'green' },
  { label: 'Orange', value: 'orange' },
  { label: 'Navy', value: 'navy' },
]

export const colourField = (overrides: Partial<SelectField> = {}): SelectField =>
  ({
    name: 'colour',
    type: 'select',
    options: brandColours,
    defaultValue: 'teal',
    required: true,
    admin: { description: 'Accent colour used on the website.' },
    ...overrides,
  }) as SelectField
