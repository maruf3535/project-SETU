import { moreStudents } from './talentMore.js'

// Verified students in the talent pool. Any student with the skills can attempt a challenge, school to university.
// Text fields that differ by language are { en, bn }.
// Skill levels key into common.levels; divisions key into common.divisions.
export const students = [
  {
    id: 'st-nusrat',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'university', field: 'CSE', year: 2, district: 'Dhaka', available: true,
    name: 'Nusrat Akter',
    initials: 'NA',
    university: 'University of Dhaka',
    dept: { en: 'CSE, 2nd year', bn: 'সিএসই, ২য় বর্ষ' },
    division: 'dhaka',
    rating: 4.9,
    completed: 3,
    earned: 18500,
    skills: [
      { name: 'Python', level: 'advanced', verified: true },
      { name: 'OpenCV', level: 'intermediate', verified: true },
      { name: 'Basic AI', level: 'intermediate', verified: false },
      { name: 'Technical writing', level: 'intermediate', verified: false },
    ],
    evidence: [
      { title: { en: 'OMR reader prototype', bn: 'ওএমআর রিডার প্রোটোটাইপ' }, kind: 'project', by: { en: 'Reviewed by mentor', bn: 'মেন্টর পর্যালোচিত' } },
      { title: { en: 'National robotics olympiad, finalist 2025', bn: 'জাতীয় রোবটিক্স অলিম্পিয়াড, ফাইনালিস্ট ২০২৫' }, kind: 'award', by: { en: 'Verified certificate', bn: 'যাচাইকৃত সনদ' } },
    ],
  },
  {
    id: 'st-anika',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'university', field: 'English', year: 3, district: 'Chattogram', available: true,
    name: 'Anika Tabassum',
    initials: 'AT',
    university: 'University of Chittagong',
    dept: { en: 'English, 3rd year', bn: 'ইংরেজি, ৩য় বর্ষ' },
    division: 'chattogram',
    rating: 4.8,
    completed: 5,
    earned: 21000,
    skills: [
      { name: 'Technical writing', level: 'advanced', verified: true },
      { name: 'Bangla translation', level: 'advanced', verified: true },
      { name: 'Canva', level: 'intermediate', verified: false },
    ],
    evidence: [
      { title: { en: 'Health leaflet in plain Bangla for an NGO', bn: 'এনজিওর জন্য সহজ বাংলায় স্বাস্থ্য লিফলেট' }, kind: 'challenge', by: { en: 'Paid challenge · Alo Shiksha Foundation', bn: 'পেইড চ্যালেঞ্জ · আলো শিক্ষা ফাউন্ডেশন' } },
      { title: { en: 'Top 5% note contributor', bn: 'শীর্ষ ৫% নোট অবদানকারী' }, kind: 'award', by: { en: 'Setu notes', bn: 'সেতু নোট' } },
    ],
  },
  {
    id: 'st-rakib',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'university', field: 'EEE', year: 4, district: 'Dhaka', available: false,
    name: 'Rakib Hasan',
    initials: 'RH',
    university: 'BUET',
    dept: { en: 'EEE, 4th year', bn: 'ইইই, ৪র্থ বর্ষ' },
    division: 'dhaka',
    rating: 5,
    completed: 6,
    earned: 46000,
    skills: [
      { name: 'Excel', level: 'advanced', verified: true },
      { name: 'Power BI', level: 'advanced', verified: true },
      { name: 'Python', level: 'intermediate', verified: true },
      { name: 'Data visualisation', level: 'advanced', verified: true },
    ],
    evidence: [
      { title: { en: 'Farmer survey dashboard', bn: 'কৃষক জরিপ ড্যাশবোর্ড' }, kind: 'challenge', by: { en: 'Paid challenge · AgroSense', bn: 'পেইড চ্যালেঞ্জ · অ্যাগ্রোসেন্স' } },
      { title: { en: 'Load forecasting thesis', bn: 'লোড পূর্বাভাস থিসিস' }, kind: 'research', by: { en: 'Supervised research', bn: 'তত্ত্বাবধানে গবেষণা' } },
    ],
  },
  {
    id: 'st-sadia',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'university', field: 'CSE', year: 3, district: 'Rajshahi', available: true,
    name: 'Sadia Mahmud',
    initials: 'SM',
    university: 'RUET',
    dept: { en: 'CSE, 3rd year', bn: 'সিএসই, ৩য় বর্ষ' },
    division: 'rajshahi',
    rating: 4.7,
    completed: 2,
    earned: 12000,
    skills: [
      { name: 'Python', level: 'advanced', verified: true },
      { name: 'Machine learning', level: 'intermediate', verified: true },
      { name: 'OpenCV', level: 'intermediate', verified: true },
      { name: 'Data cleaning', level: 'advanced', verified: false },
    ],
    evidence: [
      { title: { en: 'Mango ripeness detector', bn: 'আমের পাকা শনাক্তকারী' }, kind: 'project', by: { en: 'Reviewed by mentor', bn: 'মেন্টর পর্যালোচিত' } },
    ],
  },
  {
    id: 'st-mitu',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'university', field: 'Agrotechnology', year: 4, district: 'Satkhira', available: true,
    name: 'Mitu Akter',
    initials: 'MA',
    university: 'Khulna University',
    dept: { en: 'Agrotechnology, 4th year', bn: 'অ্যাগ্রোটেকনোলজি, ৪র্থ বর্ষ' },
    division: 'khulna',
    rating: 4.6,
    completed: 4,
    earned: 15500,
    skills: [
      { name: 'Field survey', level: 'advanced', verified: true },
      { name: 'Data cleaning', level: 'intermediate', verified: true },
      { name: 'Excel', level: 'intermediate', verified: true },
    ],
    evidence: [
      { title: { en: 'Salinity survey, 12 villages in Satkhira', bn: 'সাতক্ষীরার ১২ গ্রামে লবণাক্ততা জরিপ' }, kind: 'research', by: { en: 'Supervised research', bn: 'তত্ত্বাবধানে গবেষণা' } },
    ],
  },
  {
    id: 'st-priya',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'university', field: 'Statistics', year: 3, district: 'Rangpur', available: true,
    name: 'Priya Das',
    initials: 'PD',
    university: 'Begum Rokeya University',
    dept: { en: 'Statistics, 3rd year', bn: 'পরিসংখ্যান, ৩য় বর্ষ' },
    division: 'rangpur',
    rating: 4.8,
    completed: 2,
    earned: 9000,
    skills: [
      { name: 'R', level: 'advanced', verified: true },
      { name: 'Statistics', level: 'advanced', verified: true },
      { name: 'Data cleaning', level: 'advanced', verified: true },
      { name: 'Excel', level: 'intermediate', verified: false },
    ],
    evidence: [
      { title: { en: 'Rangpur flood loss analysis', bn: 'রংপুর বন্যা ক্ষতি বিশ্লেষণ' }, kind: 'research', by: { en: 'Supervised research', bn: 'তত্ত্বাবধানে গবেষণা' } },
    ],
  },
  {
    id: 'st-tanjim',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'university', field: 'CSE', year: 2, district: 'Sylhet', available: true,
    name: 'Tanjim Rahman',
    initials: 'TR',
    university: 'SUST',
    dept: { en: 'CSE, 2nd year', bn: 'সিএসই, ২য় বর্ষ' },
    division: 'sylhet',
    rating: 4.5,
    completed: 1,
    earned: 5000,
    skills: [
      { name: 'Web development', level: 'advanced', verified: true },
      { name: 'UI design', level: 'intermediate', verified: false },
      { name: 'Graphic design', level: 'intermediate', verified: true },
    ],
    evidence: [
      { title: { en: 'Tea garden school website', bn: 'চা-বাগান স্কুলের ওয়েবসাইট' }, kind: 'project', by: { en: 'Reviewed by mentor', bn: 'মেন্টর পর্যালোচিত' } },
    ],
  },
  {
    id: 'st-rahim',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'school', field: 'Science', year: 10, district: 'Kurigram', available: true,
    name: 'Rahim Uddin',
    initials: 'RU',
    university: 'Kurigram Govt. High School',
    dept: { en: 'Class 10 (SSC)', bn: '১০ম শ্রেণি (এসএসসি)' },
    division: 'rangpur',
    rating: 4.6,
    completed: 1,
    earned: 3000,
    skills: [
      { name: 'Graphic design', level: 'intermediate', verified: true },
      { name: 'Canva', level: 'advanced', verified: true },
      { name: 'Bangla translation', level: 'intermediate', verified: false },
    ],
    evidence: [
      { title: { en: 'District science fair poster, 1st place 2025', bn: 'জেলা বিজ্ঞান মেলার পোস্টার, ১ম স্থান ২০২৫' }, kind: 'award', by: { en: 'Verified certificate', bn: 'যাচাইকৃত সনদ' } },
      { title: { en: 'Flood-safety poster for a local NGO', bn: 'স্থানীয় এনজিওর জন্য বন্যা-নিরাপত্তা পোস্টার' }, kind: 'challenge', by: { en: 'Paid challenge · Alo Shiksha Foundation', bn: 'পেইড চ্যালেঞ্জ · আলো শিক্ষা ফাউন্ডেশন' } },
    ],
  },
  {
    id: 'st-tasnim',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'college', field: 'Science', year: 12, district: 'Mymensingh', available: true,
    name: 'Tasnim Ferdous',
    initials: 'TF',
    university: 'Mymensingh Govt. College',
    dept: { en: 'Class 12 (HSC), Science', bn: 'দ্বাদশ শ্রেণি (এইচএসসি), বিজ্ঞান' },
    division: 'mymensingh',
    rating: 4.7,
    completed: 1,
    earned: 4000,
    skills: [
      { name: 'Python', level: 'intermediate', verified: true },
      { name: 'Web development', level: 'beginner', verified: false },
      { name: 'Excel', level: 'intermediate', verified: true },
    ],
    evidence: [
      { title: { en: 'National ICT olympiad, divisional winner', bn: 'জাতীয় আইসিটি অলিম্পিয়াড, বিভাগীয় বিজয়ী' }, kind: 'award', by: { en: 'Verified certificate', bn: 'যাচাইকৃত সনদ' } },
    ],
  },
  {
    id: 'st-fahim',
    // Filter facts: level school|college|university, year = class for school/college
    level: 'university', field: 'Mechanical', year: 3, district: 'Chattogram', available: false,
    name: 'Fahim Chowdhury',
    initials: 'FC',
    university: 'CUET',
    dept: { en: 'Mechanical, 3rd year', bn: 'মেকানিক্যাল, ৩য় বর্ষ' },
    division: 'chattogram',
    rating: 4.7,
    completed: 3,
    earned: 17000,
    skills: [
      { name: 'Arduino', level: 'advanced', verified: true },
      { name: 'CAD', level: 'advanced', verified: true },
      { name: 'Python', level: 'beginner', verified: false },
    ],
    evidence: [
      { title: { en: 'Low-cost soil moisture sensor', bn: 'স্বল্পমূল্যের মাটির আর্দ্রতা সেন্সর' }, kind: 'project', by: { en: 'Reviewed by mentor', bn: 'মেন্টর পর্যালোচিত' } },
    ],
  },
  ...moreStudents,
]
