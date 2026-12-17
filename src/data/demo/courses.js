// Courses: playlists of video lectures made by government-verified students, teachers and industry.
// Every new course is checked by the government review team first. status: review | live | returned.
// Text that differs by language is { en, bn }; text a creator typed in the demo may be a plain string.
//
// topic: { kind: 'subject', subject, classId? } (classId keys into curriculum.js; without it the label comes
// from SUBJECT_LABELS) or { kind: 'skill', skill } (a skill name as used in talent.js).
// level: the catalog filter: school | college | admission | university | skills.
// base*: numbers from before this demo, so the cards and dashboards are not empty.

const s = (en, bn) => ({ en, bn })

export const COURSE_LEVELS = ['school', 'college', 'admission', 'university', 'skills']

// SETU keeps this share of every sale
export const PLATFORM_FEE_PERCENT = 10
// Lectures a paid course can open as a free preview
export const MAX_PREVIEWS = 2
// Learners can rate once they have watched this share of the lectures
export const RATE_AFTER = 0.5
// A student may teach a subject with a practice score at least this high (or a verified skill)
export const COURSE_QUALIFY_SCORE = 80
export const MIN_LECTURES = 2
export const MAX_LECTURES = 20
export const MIN_PRICE = 20

// One shared sample video stands in for every lecture, like the single sample PDF for books
export const SAMPLE_VIDEO = 'videos/sample.mp4'

// Labels for practice-score subjects (reviewerPool scores in reviews.js)
export const SUBJECT_LABELS = {
  physics: s('Physics', 'পদার্থবিজ্ঞান'),
  chemistry: s('Chemistry', 'রসায়ন'),
  biology: s('Biology', 'জীববিজ্ঞান'),
  math: s('Mathematics', 'গণিত'),
  bangla: s('Bangla', 'বাংলা'),
  ict: s('ICT', 'তথ্য ও যোগাযোগ প্রযুক্তি'),
  algorithms: s('Algorithms', 'অ্যালগরিদম'),
}

// Suggestions for skill courses; creators can also type their own
export const SKILL_SUGGESTIONS = [
  'Python', 'Excel', 'Canva', 'Graphic design', 'Web development', 'UI design', 'Machine learning', 'OpenCV',
  'Data cleaning', 'Data visualisation', 'Power BI', 'Field survey', 'Technical writing', 'Bangla translation',
]

const lectures = (courseId, list) =>
  list.map(([en, bn, minutes, preview = false], i) => ({ id: `${courseId}-l${i + 1}`, title: s(en, bn), minutes, preview }))

export const courses = [
  {
    id: 'crs-ssc-physics',
    creatorId: 'teacher-kamrul', creatorRole: 'teacher', creatorName: 'Md. Kamrul Hasan', creatorInitials: 'KH',
    level: 'school', topic: { kind: 'subject', classId: 'class9_10', subject: 'physics' },
    title: s('SSC Physics: Motion & Force, chapter by chapter', 'এসএসসি পদার্থবিজ্ঞান: গতি ও বল, অধ্যায় ধরে ধরে'),
    about: s(
      'Short classroom-style lectures on Chapters 2 and 3 of the NCTB Physics book, with board questions solved on the board after each idea.',
      'এনসিটিবি পদার্থবিজ্ঞান বইয়ের অধ্যায় ২ ও ৩ নিয়ে ক্লাসরুমের মতো ছোট লেকচার; প্রতিটি ধারণার পর বোর্ড প্রশ্ন সমাধান।',
    ),
    price: 0, cover: 'teal', status: 'live',
    submittedAt: '2026-09-02T10:00:00', reviewedAt: '2026-09-03T12:00:00',
    baseEnrolled: 1840, baseSales: 0, baseRating: { avg: 4.8, count: 212 },
    lectures: lectures('crs-ssc-physics', [
      ['Rest, motion and reference frames', 'স্থিতি, গতি ও প্রসঙ্গ কাঠামো', 14],
      ['Speed, velocity and acceleration', 'দ্রুতি, বেগ ও ত্বরণ', 18],
      ['Equations of motion, solved problems', 'গতির সমীকরণ, সমাধানকৃত সমস্যা', 22],
      ['Newton’s first and second laws', 'নিউটনের প্রথম ও দ্বিতীয় সূত্র', 16],
      ['Momentum and the third law', 'ভরবেগ ও তৃতীয় সূত্র', 15],
      ['Board creative questions, 2019–2025', 'বোর্ডের সৃজনশীল প্রশ্ন, ২০১৯–২০২৫', 25],
    ]),
  },
  {
    id: 'crs-admission-physics',
    creatorId: 'teacher-kamrul', creatorRole: 'teacher', creatorName: 'Md. Kamrul Hasan', creatorInitials: 'KH',
    level: 'admission', topic: { kind: 'subject', classId: 'admission', subject: 'engineering' },
    title: s('Admission Physics: 60 problems that keep coming back', 'ভর্তি পদার্থবিজ্ঞান: বারবার আসা ৬০টি সমস্যা'),
    about: s(
      'The physics problems asked most often in BUET, CKRUET and DU science-unit tests since 2015, solved with shortcuts you can use in the exam hall.',
      '২০১৫ থেকে বুয়েট, চুয়েট-কুয়েট-রুয়েট ও ঢাবি বিজ্ঞান ইউনিটে সবচেয়ে বেশি আসা পদার্থবিজ্ঞানের সমস্যা, পরীক্ষার হলে কাজে লাগার মতো শর্টকাটসহ।',
    ),
    price: 250, cover: 'amber', status: 'live',
    submittedAt: '2026-08-20T09:00:00', reviewedAt: '2026-08-22T11:00:00',
    baseEnrolled: 410, baseSales: 410, baseRating: { avg: 4.7, count: 64 },
    lectures: lectures('crs-admission-physics', [
      ['How admission physics is marked', 'ভর্তি পরীক্ষায় পদার্থবিজ্ঞানের নম্বর যেভাবে দেওয়া হয়', 9, true],
      ['Vectors and projectiles', 'ভেক্টর ও প্রক্ষেপক', 28, true],
      ['Work, energy and power', 'কাজ, শক্তি ও ক্ষমতা', 26],
      ['Gravitation and satellites', 'মহাকর্ষ ও কৃত্রিম উপগ্রহ', 24],
      ['Current electricity', 'চল তড়িৎ', 30],
      ['Waves and sound', 'তরঙ্গ ও শব্দ', 22],
      ['Modern physics quick set', 'আধুনিক পদার্থবিজ্ঞানের দ্রুত সেট', 27],
    ]),
  },
  {
    id: 'crs-algo-graphs',
    creatorId: 'teacher-mahbub', creatorRole: 'teacher', creatorName: 'Dr. Mahbubur Rahman', creatorInitials: 'MR',
    level: 'university', topic: { kind: 'subject', classId: 'university', subject: 'cse' },
    title: s('Graph algorithms with worked examples', 'উদাহরণসহ গ্রাফ অ্যালগরিদম'),
    about: s(
      'BFS, DFS, shortest paths and minimum spanning trees, traced by hand on small graphs before any code. Follows the CSE-2201 outline used at most public universities.',
      'কোড লেখার আগে ছোট গ্রাফে হাতে-কলমে BFS, DFS, শর্টেস্ট পাথ ও মিনিমাম স্প্যানিং ট্রি। বেশিরভাগ পাবলিক বিশ্ববিদ্যালয়ের সিএসই-২২০১ রূপরেখা অনুযায়ী।',
    ),
    price: 0, cover: 'mist', status: 'live',
    submittedAt: '2026-07-14T10:00:00', reviewedAt: '2026-07-15T16:00:00',
    baseEnrolled: 960, baseSales: 0, baseRating: { avg: 4.9, count: 133 },
    lectures: lectures('crs-algo-graphs', [
      ['Graphs and how to store them', 'গ্রাফ ও তা সংরক্ষণের উপায়', 21],
      ['Breadth-first search', 'ব্রেডথ-ফার্স্ট সার্চ', 24],
      ['Depth-first search and topological sort', 'ডেপথ-ফার্স্ট সার্চ ও টপোলজিক্যাল সর্ট', 27],
      ['Dijkstra’s algorithm', 'ডায়াকস্ট্রার অ্যালগরিদম', 31],
      ['Bellman–Ford and negative edges', 'বেলম্যান–ফোর্ড ও ঋণাত্মক এজ', 23],
      ['Kruskal and Prim', 'ক্রুসকাল ও প্রিম', 29],
    ]),
  },
  {
    id: 'crs-canva-school',
    creatorId: 'st-rahim', creatorRole: 'student', creatorName: 'Rahim Uddin', creatorInitials: 'RU',
    level: 'skills', topic: { kind: 'skill', skill: 'Canva' },
    title: s('Canva for school posters and projects', 'স্কুলের পোস্টার ও প্রজেক্টের জন্য ক্যানভা'),
    about: s(
      'How I made the poster that won our district science fair: layouts, Bangla fonts, free images and printing on a small budget. Made for Class 6–10 students.',
      'জেলা বিজ্ঞান মেলায় প্রথম হওয়া পোস্টারটি যেভাবে বানিয়েছি: লেআউট, বাংলা ফন্ট, ফ্রি ছবি ও কম খরচে প্রিন্ট। ৬ষ্ঠ–১০ম শ্রেণির শিক্ষার্থীদের জন্য।',
    ),
    price: 60, cover: 'amber', status: 'live',
    submittedAt: '2026-09-18T19:00:00', reviewedAt: '2026-09-20T10:00:00',
    baseEnrolled: 320, baseSales: 318, baseRating: { avg: 4.6, count: 41 },
    lectures: lectures('crs-canva-school', [
      ['A tour of Canva on a phone', 'ফোনে ক্যানভার পরিচিতি', 8, true],
      ['Layouts that are easy to read', 'সহজে পড়া যায় এমন লেআউট', 11],
      ['Writing in Bangla with good fonts', 'ভালো ফন্টে বাংলায় লেখা', 9],
      ['Free photos and icons, used fairly', 'ফ্রি ছবি ও আইকন, নিয়ম মেনে', 10],
      ['Printing your poster cheaply', 'কম খরচে পোস্টার প্রিন্ট', 7],
    ]),
  },
  {
    id: 'crs-hsc-mole',
    creatorId: 'st-tasnim', creatorRole: 'student', creatorName: 'Tasnim Ferdous', creatorInitials: 'TF',
    level: 'college', topic: { kind: 'subject', subject: 'chemistry' },
    title: s('HSC Chemistry: Mole concept made easy', 'এইচএসসি রসায়ন: সহজে মোল ধারণা'),
    about: s(
      'Mole, molar mass, concentration and stoichiometry explained by a student who scored 91% in SETU practice exams, with the shortcuts that helped me.',
      'সেতুর অনুশীলনী পরীক্ষায় ৯১% পাওয়া এক শিক্ষার্থীর ব্যাখ্যায় মোল, মোলার ভর, ঘনমাত্রা ও স্টয়কিওমিতি, সাথে আমার কাজে লাগা শর্টকাট।',
    ),
    price: 80, cover: 'teal', status: 'live',
    submittedAt: '2026-09-25T21:00:00', reviewedAt: '2026-09-27T09:30:00',
    baseEnrolled: 540, baseSales: 536, baseRating: { avg: 4.7, count: 77 },
    lectures: lectures('crs-hsc-mole', [
      ['What a mole really is', 'মোল আসলে কী', 12, true],
      ['Grams ⇄ moles ⇄ particles', 'গ্রাম ⇄ মোল ⇄ কণা', 15, true],
      ['Molarity and molality', 'মোলারিটি ও মোলালিটি', 14],
      ['Balancing and stoichiometry', 'সমতাকরণ ও স্টয়কিওমিতি', 18],
      ['Limiting reagent problems', 'লিমিটিং বিক্রিয়ক সমস্যা', 16],
      ['Board and admission questions', 'বোর্ড ও ভর্তি প্রশ্ন', 20],
    ]),
  },
  {
    id: 'crs-python-zero',
    creatorId: 'st-nusrat', creatorRole: 'student', creatorName: 'Nusrat Akter', creatorInitials: 'NA',
    level: 'skills', topic: { kind: 'skill', skill: 'Python' },
    title: s('Python from zero, in Bangla', 'শূন্য থেকে পাইথন, বাংলায়'),
    about: s(
      'Eight hands-on lessons for complete beginners. Every lesson ends with a small task you can run in a free online editor, no laptop needed.',
      'একেবারে নতুনদের জন্য আটটি হাতে-কলমে পাঠ। প্রতিটি পাঠ শেষে একটি ছোট কাজ, যা ফ্রি অনলাইন এডিটরে চালানো যায়; ল্যাপটপ লাগবে না।',
    ),
    price: 150, cover: 'teal', status: 'live',
    submittedAt: '2026-08-05T20:00:00', reviewedAt: '2026-08-07T10:00:00',
    baseEnrolled: 1320, baseSales: 1290, baseRating: { avg: 4.8, count: 186 },
    lectures: lectures('crs-python-zero', [
      ['Why Python, and how to run it on a phone', 'কেন পাইথন, আর ফোনে কীভাবে চালাবে', 10, true],
      ['Variables, numbers and text', 'ভেরিয়েবল, সংখ্যা ও টেক্সট', 16],
      ['Making decisions with if', 'if দিয়ে সিদ্ধান্ত নেওয়া', 14],
      ['Loops that do the boring work', 'লুপ দিয়ে একঘেয়ে কাজ', 17],
      ['Lists and dictionaries', 'লিস্ট ও ডিকশনারি', 19],
      ['Functions', 'ফাংশন', 15],
      ['Reading a CSV of exam marks', 'পরীক্ষার নম্বরের CSV পড়া', 21],
      ['Mini project: result calculator', 'মিনি প্রজেক্ট: ফলাফল ক্যালকুলেটর', 24],
    ]),
  },
  {
    id: 'crs-excel-farm',
    creatorId: 'agrosense', creatorRole: 'industry', creatorName: 'AgroSense Ltd.', creatorInitials: 'AS',
    level: 'skills', topic: { kind: 'skill', skill: 'Excel' },
    title: s('Excel for farm survey data', 'খামার জরিপের ডেটার জন্য এক্সেল'),
    about: s(
      'The exact Excel steps our field team uses to clean and summarise farmer surveys. Free training for students who want to work on our data challenges.',
      'কৃষক জরিপ পরিষ্কার ও সারসংক্ষেপ করতে আমাদের মাঠ-দল এক্সেলের যে ধাপগুলো ব্যবহার করে। আমাদের ডেটা চ্যালেঞ্জে কাজ করতে চাওয়া শিক্ষার্থীদের জন্য বিনামূল্যে প্রশিক্ষণ।',
    ),
    price: 0, cover: 'mist', status: 'live',
    submittedAt: '2026-09-08T11:00:00', reviewedAt: '2026-09-09T15:00:00',
    baseEnrolled: 610, baseSales: 0, baseRating: { avg: 4.5, count: 58 },
    lectures: lectures('crs-excel-farm', [
      ['Opening a raw survey export', 'জরিপের কাঁচা ফাইল খোলা', 9],
      ['Cleaning names, dates and units', 'নাম, তারিখ ও একক পরিষ্কার করা', 17],
      ['Pivot tables by district and crop', 'জেলা ও ফসল ধরে পিভট টেবিল', 19],
      ['Charts a manager can read in 10 seconds', '১০ সেকেন্ডে বোঝা যায় এমন চার্ট', 13],
    ]),
  },
  {
    id: 'crs-ml-mango',
    creatorId: 'st-sadia', creatorRole: 'student', creatorName: 'Sadia Mahmud', creatorInitials: 'SM',
    level: 'university', topic: { kind: 'skill', skill: 'Machine learning' },
    title: s('Machine learning project: a mango ripeness detector', 'মেশিন লার্নিং প্রজেক্ট: আমের পাকা শনাক্তকারী'),
    about: s(
      'Build the mango ripeness detector from my RUET project step by step: collecting photos, labelling, training a small model and testing it in a Rajshahi market.',
      'আমার রুয়েট প্রজেক্টের আমের পাকা শনাক্তকারী ধাপে ধাপে বানাও: ছবি সংগ্রহ, লেবেলিং, ছোট মডেল ট্রেনিং ও রাজশাহীর বাজারে পরীক্ষা।',
    ),
    price: 200, cover: 'amber', status: 'review',
    submittedAt: '2026-10-16T10:00:00',
    baseEnrolled: 0, baseSales: 0, baseRating: { avg: 0, count: 0 },
    lectures: lectures('crs-ml-mango', [
      ['The problem and the plan', 'সমস্যা ও পরিকল্পনা', 8, true],
      ['Collecting and labelling 1,200 photos', '১,২০০ ছবি সংগ্রহ ও লেবেলিং', 18],
      ['Colour features with OpenCV', 'ওপেনসিভি দিয়ে রঙের বৈশিষ্ট্য', 22],
      ['Training a small classifier', 'ছোট ক্লাসিফায়ার ট্রেনিং', 26],
      ['Testing in a real market', 'আসল বাজারে পরীক্ষা', 15],
    ]),
  },
  {
    id: 'crs-web-first',
    creatorId: 'st-tanjim', creatorRole: 'student', creatorName: 'Tanjim Rahman', creatorInitials: 'TR',
    level: 'skills', topic: { kind: 'skill', skill: 'Web development' },
    title: s('Build your first website with HTML & CSS', 'এইচটিএমএল ও সিএসএস দিয়ে প্রথম ওয়েবসাইট'),
    about: s(
      'We rebuild the tea-garden school website I made for a client: page structure, styling for phones, and putting it online for free.',
      'একটি ক্লায়েন্টের জন্য বানানো চা-বাগান স্কুলের ওয়েবসাইটটি আবার বানাব: পেজের কাঠামো, ফোনের জন্য স্টাইল এবং বিনামূল্যে অনলাইনে তোলা।',
    ),
    price: 120, cover: 'teal', status: 'review',
    submittedAt: '2026-10-17T15:30:00',
    baseEnrolled: 0, baseSales: 0, baseRating: { avg: 0, count: 0 },
    lectures: lectures('crs-web-first', [
      ['How a web page is put together', 'একটি ওয়েব পেজ যেভাবে তৈরি', 11, true],
      ['Headings, text, images and links', 'হেডিং, লেখা, ছবি ও লিংক', 16],
      ['CSS colours, fonts and spacing', 'সিএসএস রং, ফন্ট ও স্পেসিং', 18],
      ['Layouts that work on phones', 'ফোনে ঠিকঠাক চলা লেআউট', 20],
      ['Publishing on a free host', 'ফ্রি হোস্টে প্রকাশ', 12],
    ]),
  },
  {
    id: 'crs-field-survey',
    creatorId: 'agrosense', creatorRole: 'industry', creatorName: 'AgroSense Ltd.', creatorInitials: 'AS',
    level: 'skills', topic: { kind: 'skill', skill: 'Field survey' },
    title: s('Field surveys with a smartphone', 'স্মার্টফোনে মাঠ জরিপ'),
    about: s(
      'How to plan a village survey, ask questions without leading the farmer, and record answers offline in a phone form.',
      'গ্রামের জরিপ পরিকল্পনা, কৃষককে প্রভাবিত না করে প্রশ্ন করা এবং ফোনের ফর্মে অফলাইনে উত্তর লেখার উপায়।',
    ),
    price: 100, cover: 'mist', status: 'returned',
    submittedAt: '2026-10-09T12:00:00', reviewedAt: '2026-10-12T11:00:00',
    reviewNote: s(
      'Lecture 3 shows real farmers’ phone numbers on screen. Blur them and resubmit.',
      'লেকচার ৩-এ পর্দায় প্রকৃত কৃষকদের ফোন নম্বর দেখা যাচ্ছে। ঝাপসা করে আবার জমা দিন।',
    ),
    baseEnrolled: 0, baseSales: 0, baseRating: { avg: 0, count: 0 },
    lectures: lectures('crs-field-survey', [
      ['Planning who and where to survey', 'কাকে ও কোথায় জরিপ করবে', 12, true],
      ['Asking fair questions', 'নিরপেক্ষ প্রশ্ন করা', 15],
      ['Recording answers in an offline form', 'অফলাইন ফর্মে উত্তর লেখা', 14],
      ['Checking your data the same evening', 'সেই সন্ধ্যায় ডেটা যাচাই', 10],
    ]),
  },
  {
    id: 'crs-ssc-numericals',
    creatorId: 'teacher-kamrul', creatorRole: 'teacher', creatorName: 'Md. Kamrul Hasan', creatorInitials: 'KH',
    level: 'school', topic: { kind: 'subject', classId: 'class9_10', subject: 'physics' },
    title: s('SSC Physics: 80 numericals solved', 'এসএসসি পদার্থবিজ্ঞান: ৮০টি গাণিতিক সমস্যার সমাধান'),
    about: s(
      'Work, energy, pressure and heat sums in the order of the board paper, with the steps that earn marks.',
      'কাজ, শক্তি, চাপ ও তাপের অঙ্ক বোর্ড প্রশ্নের ক্রমে, নম্বর পাওয়ার ধাপসহ।',
    ),
    price: 120, cover: 'amber', status: 'live',
    submittedAt: '2026-08-28T10:00:00', reviewedAt: '2026-08-30T12:00:00',
    baseEnrolled: 380, baseSales: 380, baseRating: { avg: 4.6, count: 52 },
    lectures: lectures('crs-ssc-numericals', [
      ['How marks are given', 'নম্বর যেভাবে দেওয়া হয়', 8, true],
      ['Work and energy sums', 'কাজ ও শক্তির অঙ্ক', 24],
      ['Pressure and density sums', 'চাপ ও ঘনত্বের অঙ্ক', 22],
      ['Heat sums', 'তাপের অঙ্ক', 19],
      ['Mixed board set', 'মিশ্র বোর্ড সেট', 26],
    ]),
  },
  {
    id: 'crs-hsc-vectors',
    creatorId: 'teacher-kamrul', creatorRole: 'teacher', creatorName: 'Md. Kamrul Hasan', creatorInitials: 'KH',
    level: 'college', topic: { kind: 'subject', subject: 'physics' },
    title: s('HSC Physics: vectors from zero', 'এইচএসসি পদার্থবিজ্ঞান: শূন্য থেকে ভেক্টর'),
    about: s(
      'Addition, components, dot and cross products, and the river problems that boards like.',
      'যোগ, উপাংশ, ডট ও ক্রস গুণন এবং বোর্ডের প্রিয় নদীর সমস্যা।',
    ),
    price: 0, cover: 'mist', status: 'live',
    submittedAt: '2026-07-20T10:00:00', reviewedAt: '2026-07-22T12:00:00',
    baseEnrolled: 1120, baseSales: 0, baseRating: { avg: 4.7, count: 148 },
    lectures: lectures('crs-hsc-vectors', [
      ['What makes a vector', 'ভেক্টর কাকে বলে', 11],
      ['Adding vectors', 'ভেক্টরের যোগ', 17],
      ['Components', 'উপাংশ', 16],
      ['Dot and cross products', 'ডট ও ক্রস গুণন', 21],
      ['River and rain problems', 'নদী ও বৃষ্টির সমস্যা', 23],
    ]),
  },
  {
    id: 'crs-admission-plan',
    creatorId: 'st-tasnim', creatorRole: 'student', creatorName: 'Tasnim Ferdous', creatorInitials: 'TF',
    level: 'admission', topic: { kind: 'subject', subject: 'chemistry' },
    title: s('Admission test: a 30-day chemistry plan', 'ভর্তি পরীক্ষা: ৩০ দিনের রসায়ন পরিকল্পনা'),
    about: s(
      'What I study each week, how I time myself and which chapters I leave for the last days.',
      'প্রতি সপ্তাহে কী পড়ি, কীভাবে সময় ধরি এবং কোন অধ্যায় শেষের জন্য রাখি।',
    ),
    price: 0, cover: 'teal', status: 'live',
    submittedAt: '2026-09-10T20:00:00', reviewedAt: '2026-09-12T11:00:00',
    baseEnrolled: 760, baseSales: 0, baseRating: { avg: 4.5, count: 83 },
    lectures: lectures('crs-admission-plan', [
      ['Know the question pattern', 'প্রশ্নের ধরন জানা', 9],
      ['Week 1: physical chemistry', 'সপ্তাহ ১: ভৌত রসায়ন', 14],
      ['Weeks 2–3: organic reactions', 'সপ্তাহ ২–৩: জৈব বিক্রিয়া', 18],
      ['Last week: timed sets', 'শেষ সপ্তাহ: সময় ধরে সেট', 12],
    ]),
  },
  {
    id: 'crs-opencv-project',
    creatorId: 'teacher-mahbub', creatorRole: 'teacher', creatorName: 'Dr. Mahbubur Rahman', creatorInitials: 'MR',
    level: 'university', topic: { kind: 'skill', skill: 'OpenCV' },
    title: s('Computer vision with OpenCV: from pixels to a project', 'ওপেনসিভি দিয়ে কম্পিউটার ভিশন: পিক্সেল থেকে প্রজেক্ট'),
    about: s(
      'Filters, edges, contours and a small leaf-counting project, as taught in the BUET vision lab.',
      'ফিল্টার, এজ, কনট্যুর ও পাতা গণনার ছোট প্রজেক্ট, বুয়েটের ভিশন ল্যাবের মতো করে।',
    ),
    price: 300, cover: 'teal', status: 'live',
    submittedAt: '2026-08-11T10:00:00', reviewedAt: '2026-08-13T15:00:00',
    baseEnrolled: 290, baseSales: 290, baseRating: { avg: 4.8, count: 47 },
    lectures: lectures('crs-opencv-project', [
      ['Images as numbers', 'সংখ্যা হিসেবে ছবি', 15, true],
      ['Filters and noise', 'ফিল্টার ও নয়েজ', 22],
      ['Finding edges', 'এজ খোঁজা', 24],
      ['Contours and counting', 'কনট্যুর ও গণনা', 26],
      ['Project: counting leaves', 'প্রজেক্ট: পাতা গণনা', 31],
    ]),
  },
  {
    id: 'crs-powerbi-start',
    creatorId: 'st-rakib', creatorRole: 'student', creatorName: 'Rakib Hasan', creatorInitials: 'RH',
    level: 'skills', topic: { kind: 'skill', skill: 'Power BI' },
    title: s('Power BI: your first dashboard', 'পাওয়ার বিআই: প্রথম ড্যাশবোর্ড'),
    about: s(
      'Build the survey dashboard that won my first paid challenge, one chart at a time.',
      'আমার প্রথম পেইড চ্যালেঞ্জের জরিপ ড্যাশবোর্ডটি এক এক চার্ট করে বানান।',
    ),
    price: 180, cover: 'mist', status: 'live',
    submittedAt: '2026-08-18T20:00:00', reviewedAt: '2026-08-20T10:00:00',
    baseEnrolled: 430, baseSales: 430, baseRating: { avg: 4.7, count: 66 },
    lectures: lectures('crs-powerbi-start', [
      ['Loading your data', 'ডেটা লোড করা', 10, true],
      ['Cleaning columns', 'কলাম পরিষ্কার', 16],
      ['Charts that answer a question', 'প্রশ্নের উত্তর দেয় এমন চার্ট', 18],
      ['Sharing the dashboard', 'ড্যাশবোর্ড শেয়ার করা', 11],
    ]),
  },
]

// Enrollments before this demo for the switchable demo users, so My courses has something in it
export const enrollments = [
  { courseId: 'crs-ssc-physics', userId: 'st-rahim', paid: 0, pointsUsed: 0, at: '2026-10-02T18:00:00' },
  { courseId: 'crs-python-zero', userId: 'st-tasnim', paid: 150, pointsUsed: 0, at: '2026-10-10T20:00:00' },
  { courseId: 'crs-algo-graphs', userId: 'st-nusrat', paid: 0, pointsUsed: 0, at: '2026-09-12T21:00:00' },
  { courseId: 'crs-excel-farm', userId: 'st-nusrat', paid: 0, pointsUsed: 0, at: '2026-10-15T19:00:00' },
  { courseId: 'crs-canva-school', userId: 'st-tasnim', paid: 60, pointsUsed: 0, at: '2026-10-06T18:30:00' },
  { courseId: 'crs-admission-physics', userId: 'st-tasnim', paid: 250, pointsUsed: 0, at: '2026-09-29T21:00:00' },
  { courseId: 'crs-python-zero', userId: 'st-rahim', paid: 150, pointsUsed: 0, at: '2026-10-11T20:30:00' },
  { courseId: 'crs-excel-farm', userId: 'teacher-kamrul', paid: 0, pointsUsed: 0, at: '2026-10-04T16:00:00' },
  { courseId: 'crs-excel-farm', userId: 'teacher-mahbub', paid: 0, pointsUsed: 0, at: '2026-09-25T16:00:00' },
  { courseId: 'crs-opencv-project', userId: 'st-nusrat', paid: 300, pointsUsed: 0, at: '2026-09-30T20:00:00' },
]

// Lectures watched per `${userId}:${courseId}`
export const watched = {
  'st-rahim:crs-ssc-physics': ['crs-ssc-physics-l1', 'crs-ssc-physics-l2', 'crs-ssc-physics-l3'],
  'st-tasnim:crs-python-zero': ['crs-python-zero-l1', 'crs-python-zero-l2'],
  'st-nusrat:crs-algo-graphs': ['crs-algo-graphs-l1', 'crs-algo-graphs-l2', 'crs-algo-graphs-l3', 'crs-algo-graphs-l4', 'crs-algo-graphs-l5'],
  'st-tasnim:crs-canva-school': ['crs-canva-school-l1', 'crs-canva-school-l2', 'crs-canva-school-l3', 'crs-canva-school-l4', 'crs-canva-school-l5'],
  'st-tasnim:crs-admission-physics': ['crs-admission-physics-l1', 'crs-admission-physics-l2', 'crs-admission-physics-l3'],
  'st-nusrat:crs-excel-farm': ['crs-excel-farm-l1'],
}

// A few written ratings to show on course pages; the rest of each course's rating is in baseRating
export const ratings = [
  { id: 'rt-1', courseId: 'crs-ssc-physics', userId: 'x-afsana', name: 'Afsana Rahman', initials: 'AR', role: 'student', stars: 5, comment: s('The board questions at the end of each lecture are gold.', 'প্রতিটি লেকচারের শেষে বোর্ড প্রশ্নগুলো অসাধারণ।'), at: '2026-10-12T20:00:00' },
  { id: 'rt-2', courseId: 'crs-ssc-physics', userId: 'x-tanvir', name: 'Tanvir Hossain', initials: 'TH', role: 'student', stars: 4, comment: s('Clear and slow enough to follow. Wish there was a chapter on pressure.', 'পরিষ্কার এবং বোঝার মতো ধীর। চাপ অধ্যায়টাও থাকলে ভালো হতো।'), at: '2026-10-05T21:00:00' },
  { id: 'rt-3', courseId: 'crs-python-zero', userId: 'x-mim', name: 'Mim Akter', initials: 'MA', role: 'student', stars: 5, comment: s('I did every task on my phone. The result calculator project was fun.', 'সব কাজ ফোনেই করেছি। ফলাফল ক্যালকুলেটর প্রজেক্টটা মজার ছিল।'), at: '2026-10-18T22:00:00' },
  { id: 'rt-4', courseId: 'crs-algo-graphs', userId: 'st-nusrat', name: 'Nusrat Akter', initials: 'NA', role: 'student', stars: 5, comment: s('Tracing Dijkstra by hand first finally made it click.', 'আগে হাতে ডায়াকস্ট্রা ট্রেস করায় অবশেষে বুঝতে পেরেছি।'), at: '2026-10-01T20:00:00' },
  { id: 'rt-5', courseId: 'crs-hsc-mole', userId: 'x-farhan', name: 'Farhan Ishraq', initials: 'FI', role: 'student', stars: 5, comment: s('Explained like a friend, not like a guide book.', 'গাইড বইয়ের মতো নয়, বন্ধুর মতো বুঝিয়েছে।'), at: '2026-10-14T19:00:00' },
  { id: 'rt-6', courseId: 'crs-canva-school', userId: 'x-nabila', name: 'Nabila Sultana', initials: 'NS', role: 'student', stars: 4, comment: s('The Bangla font tips saved my class project.', 'বাংলা ফন্টের টিপসগুলো আমার ক্লাস প্রজেক্ট বাঁচিয়েছে।'), at: '2026-10-09T18:00:00' },
  { id: 'rt-7', courseId: 'crs-excel-farm', userId: 'x-raisa', name: 'Raisa Noor', initials: 'RN', role: 'student', stars: 5, comment: s('Real data, real steps. Pivot tables make sense now.', 'আসল ডেটা, আসল ধাপ। পিভট টেবিল এখন বুঝি।'), at: '2026-10-10T17:00:00' },
  { id: 'rt-8', courseId: 'crs-admission-physics', userId: 'st-tasnim', name: 'Tasnim Ferdous', initials: 'TF', role: 'student', stars: 5, comment: s('The projectile shortcuts saved me minutes in every mock test.', 'প্রক্ষেপকের শর্টকাটগুলো প্রতিটি মক টেস্টে সময় বাঁচিয়েছে।'), at: '2026-10-11T19:00:00' },
  { id: 'rt-9', courseId: 'crs-admission-physics', userId: 'x-sajid', name: 'Sajid Mollah', initials: 'SM', role: 'student', stars: 4, comment: s('Great problem choice. I would like a PDF of the answers.', 'সমস্যা বাছাই দারুণ। উত্তরের একটি পিডিএফ থাকলে ভালো হতো।'), at: '2026-09-26T19:00:00' },
  { id: 'rt-10', courseId: 'crs-admission-physics', userId: 'x-nadia', name: 'Nadia Islam', initials: 'NI', role: 'student', stars: 5, comment: s('Current electricity finally makes sense.', 'চল তড়িৎ অবশেষে বুঝেছি।'), at: '2026-10-03T19:00:00' },
  { id: 'rt-11', courseId: 'crs-ssc-physics', userId: 'x-nayeem', name: 'Nayeem Islam', initials: 'NI', role: 'student', stars: 5, comment: s('I watch one lecture after school each day. Easy to follow.', 'প্রতিদিন স্কুলের পর একটি লেকচার দেখি। সহজে বোঝা যায়।'), at: '2026-10-09T19:00:00' },
  { id: 'rt-12', courseId: 'crs-python-zero', userId: 'x-arman', name: 'Arman Siddique', initials: 'AS', role: 'student', stars: 5, comment: s('The small tasks kept me going to the end.', 'ছোট ছোট কাজের জন্য শেষ পর্যন্ত করতে পেরেছি।'), at: '2026-09-21T19:00:00' },
  { id: 'rt-13', courseId: 'crs-python-zero', userId: 'x-sanjida', name: 'Sanjida Afrin', initials: 'SA', role: 'student', stars: 4, comment: s('Clear voice and pace. The CSV lesson could be longer.', 'কথা ও গতি পরিষ্কার। CSV পাঠটি আরও বড় হতে পারত।'), at: '2026-10-05T19:00:00' },
  { id: 'rt-14', courseId: 'crs-algo-graphs', userId: 'x-adnan', name: 'Adnan Rahim', initials: 'AR', role: 'student', stars: 5, comment: s('Better than my textbook for shortest paths.', 'শর্টেস্ট পাথের জন্য পাঠ্যবইয়ের চেয়ে ভালো।'), at: '2026-09-18T19:00:00' },
  { id: 'rt-15', courseId: 'crs-algo-graphs', userId: 'x-rezwan', name: 'Rezwan Kabir', initials: 'RK', role: 'student', stars: 4, comment: s('The hand tracing is excellent. Please add network flow.', 'হাতে ট্রেস করার অংশ চমৎকার। নেটওয়ার্ক ফ্লো যোগ করুন।'), at: '2026-10-07T19:00:00' },
  { id: 'rt-16', courseId: 'crs-hsc-mole', userId: 'x-riad', name: 'Riad Howlader', initials: 'RH', role: 'student', stars: 5, comment: s('Limiting reagent was my weak topic. Not any more.', 'লিমিটিং বিক্রিয়ক আমার দুর্বল ছিল। এখন আর নেই।'), at: '2026-10-08T19:00:00' },
  { id: 'rt-17', courseId: 'crs-hsc-mole', userId: 'x-ishrat', name: 'Ishrat Zaman', initials: 'IZ', role: 'student', stars: 4, comment: s('Good examples. The sound is low in lecture 3.', 'উদাহরণ ভালো। লেকচার ৩-এ শব্দ কম।'), at: '2026-10-02T19:00:00' },
  { id: 'rt-18', courseId: 'crs-canva-school', userId: 'x-shirina', name: 'Shirina Begum', initials: 'SB', role: 'student', stars: 5, comment: s('We printed our science fair poster for 80 taka.', 'বিজ্ঞান মেলার পোস্টার ৮০ টাকায় ছাপিয়েছি।'), at: '2026-10-10T19:00:00' },
  { id: 'rt-19', courseId: 'crs-canva-school', userId: 'x-tahmid', name: 'Tahmid Reza', initials: 'TR', role: 'student', stars: 4, comment: s('Short and useful. I finished it in one evening.', 'ছোট ও কাজের। এক সন্ধ্যায় শেষ করেছি।'), at: '2026-10-04T19:00:00' },
  { id: 'rt-20', courseId: 'crs-excel-farm', userId: 'st-nusrat', name: 'Nusrat Akter', initials: 'NA', role: 'student', stars: 4, comment: s('The cleaning steps helped me in a real challenge.', 'পরিষ্কার করার ধাপগুলো আসল চ্যালেঞ্জে কাজে লেগেছে।'), at: '2026-10-16T19:00:00' },
  { id: 'rt-21', courseId: 'crs-excel-farm', userId: 'x-jubayer', name: 'Jubayer Hossain', initials: 'JH', role: 'student', stars: 5, comment: s('Our survey class now uses the same template.', 'আমাদের জরিপ ক্লাস এখন একই টেমপ্লেট ব্যবহার করে।'), at: '2026-10-06T19:00:00' },
  { id: 'rt-22', courseId: 'crs-ssc-numericals', userId: 'x-mehedi', name: 'Mehedi Parvez', initials: 'MP', role: 'student', stars: 5, comment: s('Every step shows where the mark comes from.', 'প্রতিটি ধাপে বোঝা যায় নম্বর কোথায় আসে।'), at: '2026-09-28T19:00:00' },
  { id: 'rt-23', courseId: 'crs-ssc-numericals', userId: 'x-afia', name: 'Afia Anjum', initials: 'AA', role: 'student', stars: 4, comment: s('Worth the price. More heat sums please.', 'দামের তুলনায় ভালো। তাপের আরও অঙ্ক চাই।'), at: '2026-10-12T19:00:00' },
  { id: 'rt-24', courseId: 'crs-hsc-vectors', userId: 'x-tamim', name: 'Tamim Hasan', initials: 'TH', role: 'student', stars: 5, comment: s('The river problems are finally easy.', 'নদীর সমস্যাগুলো এখন সহজ।'), at: '2026-09-15T19:00:00' },
  { id: 'rt-25', courseId: 'crs-hsc-vectors', userId: 'x-zahin', name: 'Zahin Ahmed', initials: 'ZA', role: 'student', stars: 4, comment: s('Good for revision the night before a test.', 'পরীক্ষার আগের রাতে রিভিশনের জন্য ভালো।'), at: '2026-10-01T19:00:00' },
  { id: 'rt-26', courseId: 'crs-admission-plan', userId: 'x-abir', name: 'Abir Hossain', initials: 'AH', role: 'student', stars: 5, comment: s('A simple plan I could keep.', 'সহজ পরিকল্পনা, মেনে চলতে পেরেছি।'), at: '2026-09-30T19:00:00' },
  { id: 'rt-27', courseId: 'crs-admission-plan', userId: 'x-sinthia', name: 'Sinthia Roy', initials: 'SR', role: 'student', stars: 4, comment: s('Honest advice from someone preparing too.', 'নিজেও প্রস্তুতি নিচ্ছে এমন একজনের সৎ পরামর্শ।'), at: '2026-10-09T19:00:00' },
  { id: 'rt-28', courseId: 'crs-opencv-project', userId: 'x-tousif', name: 'Tousif Mahbub', initials: 'TM', role: 'student', stars: 5, comment: s('The leaf project is now in my portfolio.', 'পাতার প্রজেক্টটি এখন আমার পোর্টফোলিওতে।'), at: '2026-09-20T19:00:00' },
  { id: 'rt-29', courseId: 'crs-opencv-project', userId: 'st-sadia', name: 'Sadia Mahmud', initials: 'SM', role: 'student', stars: 5, comment: s('Edges and contours are explained with real field photos.', 'আসল মাঠের ছবি দিয়ে এজ ও কনট্যুর বোঝানো হয়েছে।'), at: '2026-09-11T19:00:00' },
  { id: 'rt-30', courseId: 'crs-powerbi-start', userId: 'x-wasif', name: 'Wasif Karim', initials: 'WK', role: 'student', stars: 5, comment: s('My first dashboard took two evenings.', 'দুই সন্ধ্যায় প্রথম ড্যাশবোর্ড বানিয়েছি।'), at: '2026-09-17T19:00:00' },
  { id: 'rt-31', courseId: 'crs-powerbi-start', userId: 'x-mousumi', name: 'Mousumi Akhter', initials: 'MA', role: 'student', stars: 4, comment: s('Clear steps. Needs a lesson on maps.', 'ধাপগুলো পরিষ্কার। মানচিত্র নিয়ে একটি পাঠ দরকার।'), at: '2026-10-08T19:00:00' },
]

// Class sections the demo students sit in, so a teacher's course assignment reaches them
export const studentSections = {
  'st-rahim': { teacherId: 'teacher-kamrul', sectionId: '10b' },
  'st-nusrat': { teacherId: 'teacher-mahbub', sectionId: 'cse2201a' },
}

// Teachers pointing class sections to courses: { courseId, teacherId, sectionId, at }
export const assignments = [
  { courseId: 'crs-ssc-physics', teacherId: 'teacher-kamrul', sectionId: '10b', at: '2026-10-03T09:00:00' },
  { courseId: 'crs-ssc-physics', teacherId: 'teacher-kamrul', sectionId: '10a', at: '2026-10-03T09:00:00' },
  { courseId: 'crs-algo-graphs', teacherId: 'teacher-mahbub', sectionId: 'cse2201a', at: '2026-09-10T10:00:00' },
  { courseId: 'crs-python-zero', teacherId: 'teacher-mahbub', sectionId: 'cse2201a', at: '2026-10-12T10:00:00' },
]
