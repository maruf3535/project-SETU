// Invented people and organisations for the sample ID cards. Nobody here is real.
const row = (id_number, role, name, institution, level = null, subject = null) => ({ id_number, role, name, institution, level, subject })

export const REGISTRY = [
  row('STU-2026-1041', 'student', 'Arif Hossain', 'University of Dhaka', 'university'),
  row('STU-2026-1058', 'student', 'Maliha Rahman', 'Rajshahi University of Engineering & Technology', 'university'),
  row('STU-2026-1063', 'student', 'Tanjila Akter', 'Khulna University', 'university'),
  row('STU-2026-1077', 'student', 'Fahim Chowdhury', 'Chattogram College', 'college'),
  row('STU-2026-1084', 'student', 'Sumaiya Islam', 'Holy Cross College', 'college'),
  row('STU-2026-1092', 'student', 'Rakib Hasan', 'Rangpur Zilla School', 'school'),
  row('TCH-2026-2016', 'teacher', 'Shahana Begum', 'Comilla Zilla School', 'highSchool', 'Mathematics'),
  row('TCH-2026-2023', 'teacher', 'Dr. Imran Kabir', 'Shahjalal University of Science & Technology', 'universityTeacher', 'Physics'),
  row('BD-PUB-3307', 'publisher', 'Padma Prokashoni', 'Banglabazar, Dhaka'),
  row('TRAD/DNCC/052771/2026', 'industry', 'Nodi Robotics Ltd.', 'Mirpur, Dhaka'),
]

// Cards for the "a fake ID is caught" part of the demo: one number does not exist, one belongs to someone else
export const FAKE_CARDS = [
  { ...row('STU-2026-9999', 'student', 'Sajid Karim', 'University of Dhaka', 'university'), fake: 'number' },
  { ...row('STU-2026-1058', 'student', 'Nayeem Sarker', 'Jahangirnagar University', 'university'), fake: 'name' },
]

export const normalNumber = (text) => text.toUpperCase().replace(/\s+/g, '')
// "Dr. Imran  Kabir" and "imran kabir" are the same person; "&" and "and" are the same word
const normalText = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .replace(/^ ?(md|dr|mr|mrs|ms|prof) /, '')
    .trim()

// Compares what someone typed at sign-up with the registry entry for their number
export function compare(entry, { role, name, details }, usedByOther) {
  const found = Boolean(entry) && entry.role === role
  return {
    number: found,
    name: found && normalText(entry.name) === normalText(name),
    // Publishers, companies and reviewers do not give an institution at sign-up
    institution: details.institution === undefined ? null : found && normalText(entry.institution) === normalText(details.institution),
    unused: !usedByOther,
  }
}

export async function seedRegistry(db) {
  for (const r of REGISTRY) {
    await db.execute('INSERT IGNORE INTO registry (id_number, role, name, institution, level, subject) VALUES (?, ?, ?, ?, ?, ?)', [r.id_number, r.role, r.name, r.institution, r.level, r.subject])
  }
}
