/** Validates a 24-hour "HH:MM" time. */
export const timeValidate = (v: unknown) =>
  typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? true : 'Use 24-hour time, e.g. 09:30'
