import { moreStudentReviewers } from './talentMore.js'

// More sample reviewers, so a publisher finds a teacher and a student in every division for each subject.
// All people here are invented.
const s = (en, bn) => ({ en, bn })

// [id, name, division, institution]
const SCHOOL_TEACHERS = [
  ['rv-hafiza', 'Hafiza Khatun', 'dhaka', 'Motijheel Govt. Girls’ High School', 'মতিঝিল সরকারি বালিকা উচ্চ বিদ্যালয়'],
  ['rv-anwar', 'Anwar Hossain', 'chattogram', 'Chattogram Collegiate School', 'চট্টগ্রাম কলেজিয়েট স্কুল'],
  ['rv-nasima', 'Nasima Akter', 'chattogram', 'Cox’s Bazar Govt. High School', 'কক্সবাজার সরকারি উচ্চ বিদ্যালয়'],
  ['rv-delwar', 'Delwar Hossain', 'rajshahi', 'Rajshahi Collegiate School', 'রাজশাহী কলেজিয়েট স্কুল'],
  ['rv-sultana', 'Sultana Razia', 'khulna', 'Khulna Zilla School', 'খুলনা জিলা স্কুল'],
  ['rv-bimal', 'Bimal Chandra Das', 'barishal', 'Barishal Zilla School', 'বরিশাল জিলা স্কুল'],
  ['rv-mahfuza', 'Mahfuza Khanam', 'sylhet', 'Sylhet Govt. Agragami Girls’ High School', 'সিলেট সরকারি অগ্রগামী বালিকা উচ্চ বিদ্যালয়'],
  ['rv-golam', 'Golam Mostafa', 'rangpur', 'Rangpur Zilla School', 'রংপুর জিলা স্কুল'],
  ['rv-selina', 'Selina Akter', 'rangpur', 'Carmichael Collegiate School', 'কারমাইকেল কলেজিয়েট স্কুল'],
  ['rv-rehana', 'Rehana Parvin', 'mymensingh', 'Mymensingh Zilla School', 'ময়মনসিংহ জিলা স্কুল'],
]
const UNIVERSITY_TEACHERS = [
  ['rv-tareq', 'Tareq Aziz', 'dhaka', 'Jahangirnagar University', 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়'],
  ['rv-nilufar', 'Nilufar Yeasmin', 'chattogram', 'CUET', 'চুয়েট'],
  ['rv-kabir', 'Kabir Ahmed', 'rajshahi', 'RUET', 'রুয়েট'],
  ['rv-shyamal', 'Shyamal Kumar Roy', 'khulna', 'KUET', 'কুয়েট'],
  ['rv-tahera', 'Tahera Begum', 'barishal', 'University of Barishal', 'বরিশাল বিশ্ববিদ্যালয়'],
  ['rv-moin', 'Moin Uddin', 'sylhet', 'SUST', 'শাবিপ্রবি'],
  ['rv-laila', 'Laila Arjumand', 'rangpur', 'Begum Rokeya University', 'বেগম রোকেয়া বিশ্ববিদ্যালয়'],
  ['rv-zakir', 'Zakir Hossain', 'mymensingh', 'Jatiya Kabi Kazi Nazrul Islam University', 'জাতীয় কবি কাজী নজরুল ইসলাম বিশ্ববিদ্যালয়'],
]

const initials = (name) => {
  const words = name.split(' ')
  return words[0][0] + words.at(-1)[0]
}
const teacher = (title, teaches, offset) => ([id, name, division, en, bn], i) => ({
  id, role: 'teacher', name, initials: initials(name), division,
  org: s(`${title.en} · ${en}`, `${title.bn} · ${bn}`),
  teaches, pastReviews: (i * 2 + offset) % 9,
})

export const moreReviewers = [
  ...SCHOOL_TEACHERS.map(teacher(s('Senior teacher, Science', 'সিনিয়র শিক্ষক, বিজ্ঞান'), ['physics', 'chemistry', 'math', 'biology'], 1)),
  ...UNIVERSITY_TEACHERS.map(teacher(s('Lecturer, CSE', 'প্রভাষক, সিএসই'), ['algorithms', 'ict'], 2)),
  ...moreStudentReviewers,
]

// Extra published reviews, so each book shows several opinions, publisher answers and both report states
const r = (id, bookId, reviewerId, stars, [syllabus, clarity, questions, value], text, at, readPct, readHours, more = {}) => ({
  id, bookId, reviewerId, stars, criteria: { syllabus, clarity, questions, value }, text, at, readPct, readHours, status: 'public', ...more,
})

export const moreBookReviews = [
  r('rv-18', 'bk-physics', 'rv-bimal', 5, [5, 5, 4, 5],
    s('I use the Chapter 3 force problems in class every week. The answers are worked out step by step, so weaker students can follow alone.', 'অধ্যায় ৩-এর বলের সমস্যাগুলো প্রতি সপ্তাহে ক্লাসে ব্যবহার করি। উত্তর ধাপে ধাপে করা, তাই দুর্বল শিক্ষার্থীরাও একা অনুসরণ করতে পারে।'),
    '2026-04-18', 96, 170, { reply: { text: s('Thank you. A teacher’s copy with extra problems is on the way.', 'ধন্যবাদ। বাড়তি সমস্যাসহ শিক্ষক সংস্করণ আসছে।'), at: '2026-04-20' } }),
  r('rv-19', 'bk-physics', 'st-nayeem-islam', 4, [5, 4, 4, 4],
    s('The model tests feel like the real board paper. The light chapter needs more ray diagrams.', 'মডেল টেস্টগুলো আসল বোর্ড প্রশ্নের মতোই। আলোর অধ্যায়ে আরও রশ্মিচিত্র দরকার।'), '2026-06-27', 78, 220),
  r('rv-20', 'bk-physics', 'rv-golam', 2, [3, 2, 2, 2],
    s('Buy my own sheet instead, it is cheaper. This guide is not needed.', 'এর বদলে আমার নিজের শিট কিনুন, দাম কম। এই গাইডের দরকার নেই।'), '2026-10-09', 52, 8,
    { status: 'reported', report: { reason: 'conflict', note: 'The reviewer sells a competing sheet and advertises it here.', at: '2026-10-10' } }),
  r('rv-21', 'bk-algo', 'rv-kabir', 5, [5, 5, 5, 4],
    s('My second-year class solved two chapters with it. The tracing tables for Dijkstra and Kruskal are very good.', 'আমার দ্বিতীয় বর্ষের ক্লাস এটি দিয়ে দুটি অধ্যায় সমাধান করেছে। ডায়াকস্ট্রা ও ক্রুসকালের ট্রেসিং টেবিল খুব ভালো।'), '2026-07-22', 94, 260),
  r('rv-22', 'bk-algo', 'st-faisal-ahmed', 3, [4, 3, 4, 3],
    s('Good problems, but the recursion chapter moves too quickly for a first reading.', 'সমস্যাগুলো ভালো, তবে রিকার্শন অধ্যায় প্রথমবার পড়ার জন্য বেশি দ্রুত এগোয়।'), '2026-09-14', 71, 140,
    { reply: { text: s('Fair point. Two slower examples are added in the next print.', 'ঠিক বলেছেন। পরের মুদ্রণে ধীরে বোঝানো দুটি উদাহরণ যোগ হচ্ছে।'), at: '2026-09-16' } }),
  r('rv-23', 'bk-chem-easy', 'rv-sultana', 4, [4, 4, 4, 4],
    s('The bonding chapter is the clearest I have seen at this price. A few answers need checking.', 'এই দামে বন্ধনের অধ্যায়টি আমার দেখা সবচেয়ে পরিষ্কার। কয়েকটি উত্তর যাচাই করা দরকার।'), '2026-08-28', 88, 150),
  r('rv-24', 'bk-bio-nobodoy', 'rv-hafiza', 4, [4, 4, 4, 4],
    s('Handy for the last month before the exam. The summaries are short and correct.', 'পরীক্ষার আগের শেষ মাসের জন্য কাজের। সারসংক্ষেপগুলো ছোট ও সঠিক।'), '2026-08-11', 82, 125),
  r('rv-25', 'bk-bio-nobodoy', 'st-shuvo-mondal', 1, [1, 1, 1, 1],
    s('I did not like the courier service. They called at a bad time.', 'কুরিয়ার সার্ভিস ভালো লাগেনি। অসময়ে ফোন করেছিল।'), '2026-10-14', 51, 30,
    { status: 'reported', report: { reason: 'offTopic', note: 'This is about delivery, not about the book.', at: '2026-10-15' } }),
  r('rv-26', 'bk-hsc-chem', 'rv-anwar', 4, [5, 4, 5, 3],
    s('Complete and well ordered. The book is heavy on theory, so students should solve the board section alongside.', 'সম্পূর্ণ ও গোছানো। তত্ত্ব বেশি, তাই শিক্ষার্থীদের পাশাপাশি বোর্ড অংশ সমাধান করা উচিত।'), '2026-08-09', 90, 210),
  r('rv-27', 'bk-admission', 'st-tahmid-reza', 5, [5, 4, 5, 5],
    s('Having eleven years of questions in one place saved me weeks. The physics solutions are short and easy to remember.', 'এগারো বছরের প্রশ্ন এক জায়গায় পাওয়ায় অনেক সময় বেঁচেছে। পদার্থবিজ্ঞানের সমাধান ছোট ও মনে রাখা সহজ।'), '2026-09-25', 76, 190),
  r('rv-38', 'bk-admission', 'st-rahim', 4, [4, 4, 5, 4],
    s('I am still in Class 10, but the physics questions showed me what comes next. The index is hard to use on a phone.', 'আমি এখনো ১০ম শ্রেণিতে, তবু পদার্থবিজ্ঞানের প্রশ্নগুলো দেখে সামনে কী আসবে বুঝেছি। ফোনে সূচি ব্যবহার করা কঠিন।'), '2026-10-05', 64, 130),
  r('rv-39', 'bk-medical', 'st-priya', 4, [4, 4, 5, 4],
    s('Good timing practice. The physics questions are a little easier than the real test.', 'সময় ধরে অনুশীলনের জন্য ভালো। পদার্থবিজ্ঞানের প্রশ্ন আসল পরীক্ষার চেয়ে একটু সহজ।'), '2026-09-26', 73, 115),
  r('rv-40', 'bk-hsc-bangla', 'st-wasif-karim', 5, [5, 5, 4, 5],
    s('The word meanings saved me from carrying a dictionary.', 'শব্দার্থ থাকায় আলাদা অভিধান লাগেনি।'), '2026-09-30', 85, 168),
  r('rv-41', 'bk-ssc-revision', 'rv-delwar', 5, [5, 5, 4, 5],
    s('I gave the 60-day plan to my whole class. Each day is short enough to finish after school.', '৬০ দিনের পরিকল্পনাটি পুরো ক্লাসকে দিয়েছি। প্রতিদিনের অংশ স্কুলের পরেই শেষ করা যায়।'), '2026-09-12', 97, 190),
  r('rv-42', 'bk-ssc-revision', 'rv-mahfuza', 4, [4, 5, 4, 4],
    s('A good last-month book. It does not replace the textbook, and it says so on page one.', 'শেষ মাসের জন্য ভালো বই। এটি পাঠ্যবইয়ের বিকল্প নয়, প্রথম পৃষ্ঠাতেই তা লেখা আছে।'), '2026-09-24', 88, 144),
  r('rv-43', 'bk-ssc-revision', 'st-tahmid-reza', 4, [4, 4, 4, 5],
    s('The daily checklist keeps me honest. Bangla and English parts could be longer.', 'প্রতিদিনের চেকলিস্ট আমাকে নিয়মে রাখে। বাংলা ও ইংরেজি অংশ আরও বড় হতে পারত।'), '2026-10-07', 77, 152),
  r('rv-28', 'bk-bangla-grammar', 'st-mehedi-parvez', 4, [5, 4, 4, 4],
    s('The letter-writing samples helped me score better in school. More practice on sandhi would be nice.', 'পত্র লেখার নমুনাগুলো স্কুলে ভালো নম্বর পেতে সাহায্য করেছে। সন্ধির আরও অনুশীলন থাকলে ভালো হতো।'), '2026-09-29', 84, 160),
  r('rv-29', 'bk-bangla-grammar', 'st-sabbir-chowdhury', 5, [5, 5, 5, 5],
    s('Every rule has an example from daily life, so I could finally remember the types of samas.', 'প্রতিটি নিয়মে দৈনন্দিন জীবনের উদাহরণ আছে, তাই অবশেষে সমাসের প্রকারগুলো মনে রাখতে পেরেছি।'), '2026-10-06', 92, 175),
  r('rv-30', 'bk-ict-hsc', 'rv-moin', 4, [4, 4, 5, 4],
    s('The number-system practice is excellent. The C chapter now matches the 2026 syllabus.', 'সংখ্যা পদ্ধতির অনুশীলনী চমৎকার। সি অধ্যায় এখন ২০২৬-এর সিলেবাসের সাথে মেলে।'), '2026-10-04', 86, 145),
  r('rv-31', 'bk-medical', 'rv-rehana', 4, [4, 5, 4, 4],
    s('Biology and chemistry are strong. The general knowledge part is short, so keep a newspaper habit too.', 'জীববিজ্ঞান ও রসায়ন অংশ শক্তিশালী। সাধারণ জ্ঞান অংশ ছোট, তাই পত্রিকা পড়ার অভ্যাসও রাখুন।'), '2026-09-08', 79, 165),
  r('rv-32', 'bk-medical', 'st-rafiul-karim', 5, [5, 5, 5, 4],
    s('The timed sets are the best part. I could see my weak chapter after each one.', 'সময় ধরা সেটগুলোই সবচেয়ে ভালো। প্রতিটির পর দুর্বল অধ্যায়টি বুঝতে পেরেছি।'), '2026-10-01', 81, 155),
  r('rv-33', 'bk-data-structures', 'rv-tareq', 4, [5, 4, 4, 4],
    s('Clean C code and correct drawings. I would move hashing before AVL trees, but that is a matter of taste.', 'পরিষ্কার সি কোড ও সঠিক চিত্র। আমি এভিএল ট্রির আগে হ্যাশিং রাখতাম, তবে সেটা পছন্দের ব্যাপার।'), '2026-08-30', 89, 230),
  r('rv-34', 'bk-data-structures', 'st-adnan-rahim', 5, [5, 5, 4, 5],
    s('The linked-list drawings made pointers clear to me. I finished the workbook in one month.', 'লিংকড লিস্টের চিত্র দেখে পয়েন্টার বুঝেছি। এক মাসে ওয়ার্কবুকটি শেষ করেছি।'), '2026-09-19', 93, 2, { status: 'removed' }),
  r('rv-37', 'bk-data-structures', 'st-samiul-alam', 5, [5, 4, 5, 5],
    s('Short programs I could run on my phone. The tree questions came in our term final almost unchanged.', 'ছোট প্রোগ্রাম, ফোনেই চালাতে পেরেছি। ট্রির প্রশ্নগুলো টার্ম ফাইনালে প্রায় একইভাবে এসেছে।'), '2026-09-27', 87, 205),
  r('rv-35', 'bk-hsc-bangla', 'rv-nasrin', 4, [5, 4, 4, 4],
    s('Covers every prose and poem of the syllabus with model answers. Print quality of the last chapter could be better.', 'সিলেবাসের প্রতিটি গদ্য ও কবিতা নমুনা উত্তরসহ আছে। শেষ অধ্যায়ের ছাপার মান আরও ভালো হতে পারত।'), '2026-09-22', 91, 185),
  r('rv-36', 'bk-hsc-bangla', 'st-tanvir-sikder', 4, [4, 5, 4, 4],
    s('The short poem summaries are easy to read on a phone between classes.', 'কবিতার ছোট সারাংশগুলো ক্লাসের ফাঁকে ফোনে পড়া সহজ।'), '2026-10-08', 69, 98),
]

// One government case in each state, with its steps
export const sampleReviewerCases = {
  'rv-golam': {
    status: 'suspended', publisherId: null, at: '2026-10-12T10:20:00', clarification: null,
    reason: s('A review advertises the reviewer’s own paid sheet. Please explain.', 'একটি রিভিউতে রিভিউয়ার নিজের বিক্রির শিটের প্রচার করেছেন। ব্যাখ্যা দিন।'),
    history: [{ status: 'suspended', at: '2026-10-12T10:20:00' }],
  },
  'st-shuvo-mondal': {
    status: 'clarified', publisherId: null, at: '2026-10-15T09:10:00', clarifiedAt: '2026-10-16T19:40:00',
    clarification: 'I mixed up the delivery form and the review form. I am sorry and will write about the book itself.',
    reason: s('The review is about delivery, not about the book.', 'রিভিউটি ডেলিভারি নিয়ে, বই নিয়ে নয়।'),
    history: [{ status: 'suspended', at: '2026-10-15T09:10:00' }, { status: 'clarified', at: '2026-10-16T19:40:00' }],
  },
  'rv-kabir': {
    status: 'cleared', publisherId: null, at: '2026-08-02T11:00:00', clarifiedAt: '2026-08-03T12:30:00',
    clarification: 'I wrote the review after using the book with my own class for a month. The class plan is attached.',
    reason: s('Please confirm how the book was used before the review was written.', 'রিভিউ লেখার আগে বইটি কীভাবে ব্যবহার করেছেন নিশ্চিত করুন।'),
    history: [{ status: 'suspended', at: '2026-08-02T11:00:00' }, { status: 'clarified', at: '2026-08-03T12:30:00' }, { status: 'cleared', at: '2026-08-05T10:00:00' }],
  },
  'st-adnan-rahim': {
    status: 'upheld', publisherId: null, at: '2026-09-21T10:00:00', clarifiedAt: '2026-09-23T18:00:00',
    clarification: 'A friend read part of the copy for me.',
    reason: s('The reading record shows the copy was opened by another account.', 'পড়ার রেকর্ডে দেখা যায় কপিটি অন্য অ্যাকাউন্ট থেকে খোলা হয়েছে।'),
    history: [{ status: 'suspended', at: '2026-09-21T10:00:00' }, { status: 'clarified', at: '2026-09-23T18:00:00' }, { status: 'upheld', at: '2026-09-24T15:00:00' }],
  },
}
