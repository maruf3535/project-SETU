// Sign-up details per role, the same ids as server/src/signup.js. `label` keys into
// onboarding.details.fields, select options key into onboarding.details.levels.
const phone = { id: 'phone', label: 'phone', type: 'tel', optional: true }

export const signupFields = {
  student: [
    { id: 'name', label: 'name' },
    { id: 'level', label: 'level', type: 'select', options: ['school', 'college', 'university'] },
    { id: 'institution', label: 'institution' },
    phone,
  ],
  teacher: [
    { id: 'name', label: 'name' },
    { id: 'level', label: 'level', type: 'select', options: ['primary', 'highSchool', 'collegeTeacher', 'universityTeacher'] },
    { id: 'institution', label: 'institution' },
    { id: 'subject', label: 'subject' },
  ],
  publisher: [
    { id: 'org', label: 'org' },
    { id: 'pubId', label: 'pubId', example: 'BD-PUB-0000' },
    { id: 'contact', label: 'contact' },
    phone,
  ],
  industry: [
    { id: 'org', label: 'org' },
    { id: 'license', label: 'license', example: 'TRAD/DNCC/000000/2026' },
    { id: 'contact', label: 'contact' },
    phone,
  ],
  government: [
    { id: 'name', label: 'name' },
    { id: 'office', label: 'office' },
    { id: 'employeeId', label: 'employeeId', example: 'GOV-DHK-0000' },
    phone,
  ],
}
