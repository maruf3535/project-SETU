// More sample students, so every filter on the talent and find-students screens has someone to show:
// six per division (two each from school, college and university), and in every division
// all skills of challenges.js are verified for at least one of them. All people here are invented.
const s = (en, bn) => ({ en, bn })

// Skills that belong together, with the work that proves them
const TRACKS = [
  {
    skills: ['Python', 'OpenCV', 'Basic AI', 'Machine learning'],
    extra: 'Statistics',
    evidence: [
      [s('Vegetable sorting by photo', 'ছবি দেখে সবজি বাছাই'), 'project', s('Reviewed by mentor', 'মেন্টর পর্যালোচিত')],
      [s('Divisional ICT olympiad, top 10', 'বিভাগীয় আইসিটি অলিম্পিয়াড, শীর্ষ ১০'), 'award', s('Verified certificate', 'যাচাইকৃত সনদ')],
    ],
  },
  {
    skills: ['Excel', 'Power BI', 'Data visualisation', 'Data cleaning'],
    extra: 'Python',
    evidence: [
      [s('School attendance dashboard', 'স্কুলের উপস্থিতির ড্যাশবোর্ড'), 'project', s('Reviewed by mentor', 'মেন্টর পর্যালোচিত')],
      [s('Sales records cleaned for a local shop', 'স্থানীয় দোকানের বিক্রির হিসাব পরিষ্কার'), 'challenge', s('Paid challenge', 'পেইড চ্যালেঞ্জ')],
    ],
  },
  {
    skills: ['Statistics', 'R', 'Field survey'],
    extra: 'Excel',
    evidence: [
      [s('Household water-use survey, 120 homes', 'পরিবারের পানি ব্যবহারের জরিপ, ১২০টি বাড়ি'), 'research', s('Supervised research', 'তত্ত্বাবধানে গবেষণা')],
      [s('Upazila statistics quiz, first place', 'উপজেলা পরিসংখ্যান কুইজ, প্রথম স্থান'), 'award', s('Verified certificate', 'যাচাইকৃত সনদ')],
    ],
  },
  {
    skills: ['Technical writing', 'Bangla translation'],
    extra: 'Canva',
    evidence: [
      [s('First-aid guide in plain Bangla', 'সহজ বাংলায় প্রাথমিক চিকিৎসার নির্দেশিকা'), 'project', s('Reviewed by mentor', 'মেন্টর পর্যালোচিত')],
      [s('Class notes rated 4.5 and above', '৪.৫ বা তার বেশি রেটিংয়ের ক্লাস নোট'), 'review', s('Setu notes', 'সেতু নোট')],
    ],
  },
  {
    skills: ['Graphic design', 'Canva', 'UI design', 'Web development'],
    extra: 'Technical writing',
    evidence: [
      [s('Website for the school science club', 'স্কুলের বিজ্ঞান ক্লাবের ওয়েবসাইট'), 'project', s('Reviewed by mentor', 'মেন্টর পর্যালোচিত')],
      [s('Poster set for a tree-planting week', 'বৃক্ষরোপণ সপ্তাহের পোস্টার'), 'challenge', s('Paid challenge', 'পেইড চ্যালেঞ্জ')],
    ],
  },
  {
    skills: ['Arduino', 'CAD'],
    extra: 'Python',
    evidence: [
      [s('Flood-level alarm with a buzzer', 'বাজারসহ বন্যার পানির অ্যালার্ম'), 'project', s('Reviewed by mentor', 'মেন্টর পর্যালোচিত')],
      [s('District science fair, runner-up', 'জেলা বিজ্ঞান মেলা, রানার-আপ'), 'award', s('Verified certificate', 'যাচাইকৃত সনদ')],
    ],
  },
]

const SLOT_FACTS = [
  { level: 'school', field: 'Science', year: 9, dept: s('Science, Class 9', 'বিজ্ঞান, ৯ম শ্রেণি') },
  { level: 'school', field: 'Business studies', year: 10, dept: s('Business studies, Class 10', 'ব্যবসায় শিক্ষা, ১০ম শ্রেণি') },
  { level: 'college', field: 'Science', year: 11, dept: s('Science, Class 11', 'বিজ্ঞান, একাদশ শ্রেণি') },
  { level: 'college', field: 'Humanities', year: 12, dept: s('Humanities, Class 12', 'মানবিক, দ্বাদশ শ্রেণি') },
]
const UNIVERSITY_FIELDS = [
  ['CSE', 'সিএসই'],
  ['Statistics', 'পরিসংখ্যান'],
  ['EEE', 'ইইই'],
  ['English', 'ইংরেজি'],
]
const YEARS = [null, ['1st', '১ম'], ['2nd', '২য়'], ['3rd', '৩য়'], ['4th', '৪র্থ']]

// [division, [name, district, institution] × 6] in the order school, school, college, college, university, university
const PEOPLE = [
  ['dhaka', [
    ['Tahmid Reza', 'Dhaka', 'Motijheel Govt. Boys’ High School'],
    ['Lamia Haque', 'Gazipur', 'Joydebpur Govt. Girls’ High School'],
    ['Ishrat Zaman', 'Narayanganj', 'Govt. Tolaram College'],
    ['Nafis Iqbal', 'Tangail', 'Govt. Saadat College'],
    ['Samiul Alam', 'Dhaka', 'Jahangirnagar University'],
    ['Rumana Yeasmin', 'Dhaka', 'Jagannath University'],
  ]],
  ['chattogram', [
    ['Arman Siddique', 'Chattogram', 'Chattogram Collegiate School'],
    ['Jannatul Mawa', 'Cox’s Bazar', 'Cox’s Bazar Govt. High School'],
    ['Wasif Karim', 'Cumilla', 'Cumilla Victoria Govt. College'],
    ['Sumaiya Binte Noor', 'Feni', 'Feni Govt. College'],
    ['Tousif Mahbub', 'Chattogram', 'CUET'],
    ['Ching Mya Marma', 'Rangamati', 'Rangamati Science and Technology University'],
  ]],
  ['rajshahi', [
    ['Mehedi Parvez', 'Rajshahi', 'Rajshahi Collegiate School'],
    ['Sharmin Sultana', 'Bogura', 'Bogura Zilla School'],
    ['Abir Hossain', 'Rajshahi', 'Rajshahi College'],
    ['Nadia Islam', 'Pabna', 'Govt. Edward College'],
    ['Faisal Ahmed', 'Rajshahi', 'University of Rajshahi'],
    ['Tania Khatun', 'Pabna', 'Pabna University of Science and Technology'],
  ]],
  ['khulna', [
    ['Shuvo Mondal', 'Khulna', 'Khulna Zilla School'],
    ['Afia Anjum', 'Jashore', 'Jashore Govt. Girls’ High School'],
    ['Sajid Mollah', 'Khulna', 'Govt. B. L. College'],
    ['Moushumi Biswas', 'Kushtia', 'Kushtia Govt. College'],
    ['Rezwan Kabir', 'Khulna', 'KUET'],
    ['Sanjida Afrin', 'Kushtia', 'Islamic University, Kushtia'],
  ]],
  ['barishal', [
    ['Tanvir Sikder', 'Barishal', 'Barishal Zilla School'],
    ['Maliha Akter', 'Bhola', 'Bhola Govt. Girls’ High School'],
    ['Riad Howlader', 'Barishal', 'Govt. Brojomohun College'],
    ['Sinthia Roy', 'Patuakhali', 'Patuakhali Govt. College'],
    ['Imran Gazi', 'Barishal', 'University of Barishal'],
    ['Farzana Mim', 'Patuakhali', 'Patuakhali Science and Technology University'],
  ]],
  ['sylhet', [
    ['Sabbir Chowdhury', 'Sylhet', 'Sylhet Govt. Pilot High School'],
    ['Nowshin Tabassum', 'Moulvibazar', 'Ali Amjad Govt. Girls’ High School'],
    ['Zahin Ahmed', 'Sylhet', 'Murari Chand College'],
    ['Puja Deb', 'Habiganj', 'Brindaban Govt. College'],
    ['Adnan Rahim', 'Sylhet', 'SUST'],
    ['Tahsin Jannat', 'Sylhet', 'Sylhet Agricultural University'],
  ]],
  ['rangpur', [
    ['Nayeem Islam', 'Rangpur', 'Rangpur Zilla School'],
    ['Shirina Begum', 'Dinajpur', 'Dinajpur Govt. Girls’ High School'],
    ['Asif Mahmud', 'Rangpur', 'Carmichael College'],
    ['Ritu Rani', 'Dinajpur', 'Dinajpur Govt. College'],
    ['Habibur Sarker', 'Dinajpur', 'Hajee Mohammad Danesh Science and Technology University'],
    ['Mousumi Akhter', 'Rangpur', 'Begum Rokeya University'],
  ]],
  ['mymensingh', [
    ['Rafiul Karim', 'Mymensingh', 'Mymensingh Zilla School'],
    ['Sabina Yasmin', 'Jamalpur', 'Jamalpur Govt. Girls’ High School'],
    ['Tamim Hasan', 'Mymensingh', 'Ananda Mohan College'],
    ['Lubna Jahan', 'Netrokona', 'Netrokona Govt. College'],
    ['Jubayer Hossain', 'Mymensingh', 'Bangladesh Agricultural University'],
    ['Ayesha Siddika', 'Mymensingh', 'Jatiya Kabi Kazi Nazrul Islam University'],
  ]],
]

const RATINGS = [4.9, 4.6, 4.8, 4.5, 4.7, 4.8]
const COMPLETED = [1, 3, 2, 5, 4, 6]
const slug = (name) => name.toLowerCase().replace(/[^a-z]+/g, '-')
const initials = (name) => name.split(' ').filter((_, i, all) => i === 0 || i === all.length - 1).map((w) => w[0]).join('')

function factsFor(slot, d) {
  if (slot < 4) return SLOT_FACTS[slot]
  const [en, bn] = UNIVERSITY_FIELDS[(d + (slot - 4) * 2) % 4]
  const year = ((d + slot) % 4) + 1
  return { level: 'university', field: en, year, dept: s(`${en}, ${YEARS[year][0]} year`, `${bn}, ${YEARS[year][1]} বর্ষ`) }
}

export const moreStudents = PEOPLE.flatMap(([division, people], d) =>
  people.map(([name, district, university], slot) => {
    // The tracks move one place per division, so each is also found at school, college and university
    const track = TRACKS[(slot + d) % TRACKS.length]
    const facts = factsFor(slot, d)
    const top = { school: 'intermediate', college: 'intermediate', university: 'advanced' }[facts.level]
    const completed = COMPLETED[(slot + d * 3 + Math.floor(d / 2)) % 6]
    return {
      id: `st-${slug(name)}`,
      level: facts.level, field: facts.field, year: facts.year, district,
      available: (slot + d) % 5 !== 4,
      name,
      initials: initials(name),
      university,
      dept: facts.dept,
      division,
      rating: RATINGS[(slot + d * 2) % 6],
      completed,
      earned: completed * (facts.level === 'university' ? 5500 : 2500),
      skills: [
        ...track.skills.map((skill, i) => ({ name: skill, level: i === 0 ? top : i === 3 ? 'beginner' : 'intermediate', verified: true })),
        { name: track.extra, level: 'beginner', verified: false },
      ],
      evidence: track.evidence.map(([title, kind, by]) => ({ title, kind, by })),
    }
  }),
)

// Practice-exam averages that make some of them book reviewers: two science pupils and one university student per division
export const moreStudentReviewers = moreStudents
  .filter((x, i) => [0, 2, 4].includes(i % 6))
  .map((x, i) => {
    const bump = i % 8
    return {
      id: x.id, role: 'student', name: x.name, initials: x.initials, division: x.division,
      org: s(`${x.dept.en} · ${x.university}`, `${x.dept.bn} · ${x.university}`),
      scores: x.level !== 'university' ? { physics: 82 + bump, chemistry: 81 + bump, math: 80 + bump, biology: 80 + bump, bangla: 83 } : { algorithms: 82 + bump, ict: 84 + bump, math: 81 + bump },
      topNotes: [], pastReviews: i % 4,
    }
  })
