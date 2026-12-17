// The sample identities team accounts can act as. Same ids as src/data/demo/profiles.js in the frontend.
const reviewTeam = 'Dhaka Division Review Team'

export const PERSONAS = {
  'st-rahim': { role: 'student', email: 'rahim@setu.demo', details: { name: 'Rahim Uddin', level: 'school', institution: 'Kurigram Govt. High School' } },
  'st-tasnim': { role: 'student', email: 'tasnim@setu.demo', details: { name: 'Tasnim Ferdous', level: 'college', institution: 'Mymensingh Govt. College' } },
  'st-nusrat': { role: 'student', email: 'nusrat@setu.demo', details: { name: 'Nusrat Akter', level: 'university', institution: 'University of Dhaka' } },
  'teacher-kamrul': { role: 'teacher', email: 'kamrul@setu.demo', details: { name: 'Md. Kamrul Hasan', level: 'highSchool', institution: 'Mymensingh Zilla School', subject: 'Physics' } },
  'teacher-mahbub': { role: 'teacher', email: 'mahbub@setu.demo', details: { name: 'Dr. Mahbubur Rahman', level: 'universityTeacher', institution: 'BUET, Dept. of CSE', subject: 'Computer vision' } },
  brightpage: { role: 'publisher', email: 'brightpage@setu.demo', details: { org: 'Brightpage Publications', pubId: 'BD-PUB-2041', contact: 'Shahidul Islam' } },
  agrosense: { role: 'industry', email: 'agrosense@setu.demo', details: { org: 'AgroSense Ltd.', license: 'TRAD/DNCC/041218/2024', contact: 'Tanvir Ahmed' } },
  'gov-dhaka': { role: 'government', email: 'review@setu.demo', details: { name: 'Farhana Yasmin', office: reviewTeam, employeeId: 'GOV-DHK-1187' } },
}

// A second login for the roles the live story cannot do without
export const SPARES = { 'st-nusrat': 'nusrat2@setu.demo', agrosense: 'agrosense2@setu.demo', 'gov-dhaka': 'review2@setu.demo' }
