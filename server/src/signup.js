// Same field ids and options as the sign-up form (src/data/onboarding.js in the frontend).
// The first field is the name shown for the account.
const fields = {
  student: ['name', 'level', 'institution', 'phone'],
  teacher: ['name', 'level', 'institution', 'subject'],
  publisher: ['org', 'pubId', 'contact', 'phone'],
  industry: ['org', 'license', 'contact', 'phone'],
  government: ['name', 'office', 'employeeId', 'phone'],
}
const levels = {
  student: ['school', 'college', 'university'],
  teacher: ['primary', 'highSchool', 'collegeTeacher', 'universityTeacher'],
}
// Nobody has to give a phone number to try the demo
const OPTIONAL = ['phone']
const MAX_LENGTH = 200

export const ROLES = Object.keys(fields)

// Keeps only the known fields. Returns the ids of missing or wrong ones in `invalid`.
export function readDetails(role, input) {
  const details = {}
  const invalid = []
  for (const id of fields[role]) {
    const value = typeof input[id] === 'string' ? input[id].trim() : ''
    if (!value && OPTIONAL.includes(id)) continue
    const ok = value && value.length <= MAX_LENGTH && (id !== 'level' || levels[role].includes(value))
    if (ok) details[id] = value
    else invalid.push(id)
  }
  return { details, invalid, displayName: details[fields[role][0]] }
}
