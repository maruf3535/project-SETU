// Sample comments and rating tags for the reviewed notes. Read only by server/seed/build.mjs: the app
// gets them from the API. Times are in UTC. Keep every `at` before the sample day, 2026-10-18.
import { students } from './talent.js'

const teachers = {
  'teacher-kamrul': { name: 'Md. Kamrul Hasan', role: 'teacher', initials: 'KH' },
  'teacher-mahbub': { name: 'Dr. Mahbubur Rahman', role: 'teacher', initials: 'MR' },
}
export const people = { ...Object.fromEntries(students.map((s) => [s.id, { name: s.name, role: 'student', initials: s.initials }])), ...teachers }

// How often each tag was chosen with a rating
export const noteTags = {
  'nt-trig': { clear: 61, accurate: 34, organised: 22, examples: 9 },
  'nt-newton': { clear: 88, accurate: 52, organised: 47, examples: 103 },
  'nt-organic': { clear: 74, accurate: 96, organised: 131, examples: 40 },
  'nt-mole': { clear: 24, accurate: 15, organised: 8, examples: 19 },
  'nt-vectors': { clear: 17, accurate: 26, organised: 12, examples: 33 },
  'nt-graphs': { clear: 45, accurate: 31, organised: 20, examples: 38 },
  'nt-dbms': { clear: 16, accurate: 11, organised: 18, examples: 5 },
  'nt-rahim-poster': { clear: 35, accurate: 14, organised: 21, examples: 10 },
  'nt-cell': { clear: 40, accurate: 27, organised: 30, examples: 6 },
  'nt-somas': { clear: 12, accurate: 14, organised: 9, examples: 20 },
  'nt-bonds': { clear: 58, accurate: 33, organised: 41, examples: 17 },
  'nt-plant': { clear: 49, accurate: 55, organised: 28, examples: 12 },
  'nt-gas': { clear: 13, accurate: 18, organised: 7, examples: 36 },
  'nt-number': { clear: 79, accurate: 62, organised: 44, examples: 71 },
  'nt-hash': { clear: 29, accurate: 13, organised: 22, examples: 8 },
  'nt-regression': { clear: 26, accurate: 35, organised: 19, examples: 42 },
  'nt-circuits': { clear: 6, accurate: 12, organised: 5, examples: 16 },
}

// note id → [author, time, English, Bangla, reports]
const list = {
  'nt-trig': [
    ['st-lamia-haque', '2026-10-12T11:20', 'I printed this and stuck it above my desk. Very handy.', 'প্রিন্ট করে পড়ার টেবিলের ওপর লাগিয়ে রেখেছি। খুব কাজের।'],
    ['st-rahim', '2026-10-13T14:05', 'Can you add the values for 15° and 75° too?', '১৫° ও ৭৫°-এর মানগুলোও যোগ করা যাবে?'],
    ['teacher-kamrul', '2026-10-14T05:40', 'All the identities are correct. Learn how to derive the first three instead of memorising them.', 'সব অভেদ ঠিক আছে। প্রথম তিনটি মুখস্থ না করে প্রমাণ করতে শেখো।'],
    ['st-tahmid-reza', '2026-10-16T15:30', 'Solved two board questions with only this page open.', 'শুধু এই পৃষ্ঠা খুলে রেখেই দুটি বোর্ড প্রশ্ন সমাধান করেছি।'],
  ],
  'nt-newton': [
    ['st-arman-siddique', '2026-10-04T12:10', 'The lift problem finally makes sense to me.', 'লিফটের অঙ্কটা অবশেষে বুঝতে পারলাম।'],
    ['teacher-kamrul', '2026-10-05T04:30', 'Good mind map. I shared it with my Class 9 section.', 'ভালো মাইন্ড ম্যাপ। আমার ৯ম শ্রেণির শাখায় দিয়েছি।'],
    ['st-jannatul-mawa', '2026-10-07T13:45', 'In sum 4, is friction ignored on purpose?', '৪ নম্বর অঙ্কে কি ঘর্ষণ ইচ্ছে করেই বাদ দেওয়া হয়েছে?'],
    ['st-rahim', '2026-10-08T15:15', 'Yes, the question says “smooth surface”, so there is no friction.', 'হ্যাঁ, প্রশ্নে “মসৃণ তল” বলা আছে, তাই ঘর্ষণ নেই।'],
    ['st-sharmin-sultana', '2026-10-15T10:00', 'Best three pages for the night before the exam.', 'পরীক্ষার আগের রাতের জন্য সেরা তিন পৃষ্ঠা।'],
  ],
  'nt-organic': [
    ['st-ishrat-zaman', '2026-09-30T12:00', 'The colour code for conditions and reagents is a great idea.', 'শর্ত আর বিকারক আলাদা রঙে দেখানোর ভাবনাটা দারুণ।'],
    ['st-tasnim', '2026-10-01T14:25', 'Please add the Cannizzaro reaction. It came twice in recent years.', 'ক্যানিজারো বিক্রিয়াটা যোগ করে দিন। সম্প্রতি দুবার এসেছে।'],
    ['st-wasif-karim', '2026-10-06T09:35', 'Covers almost everything in chapter 2.', 'দ্বিতীয় অধ্যায়ের প্রায় সবই আছে।'],
    ['st-puja-deb', '2026-10-13T16:10', 'I revise one page of this every morning.', 'প্রতিদিন সকালে এর এক পৃষ্ঠা করে রিভিশন দিই।'],
  ],
  'nt-mole': [
    ['st-nafis-iqbal', '2026-10-06T13:20', 'The limiting reagent shortcut saved me a lot of time.', 'লিমিটিং বিক্রিয়কের শর্টকাটে অনেক সময় বেঁচেছে।'],
    ['st-nadia-islam', '2026-10-08T11:50', 'Does the 22.4 litre rule still hold at 25 °C?', '২৫ °সে তাপমাত্রায়ও কি ২২.৪ লিটারের নিয়ম খাটে?'],
    ['st-tasnim', '2026-10-08T15:40', 'No, use 24.8 litres at 25 °C and 100 kPa. I will add a line about it.', 'না, ২৫ °সে ও ১০০ kPa-তে ২৪.৮ লিটার। এ নিয়ে একটা লাইন যোগ করব।'],
    ['st-abir-hossain', '2026-10-14T10:15', 'Clear and short. Thank you, apu!', 'পরিষ্কার ও ছোট। ধন্যবাদ, আপু!'],
  ],
  'nt-vectors': [
    ['st-tamim-hasan', '2026-10-10T12:30', 'The river crossing part is explained step by step. Loved it.', 'নদী পারাপারের অংশটা ধাপে ধাপে বোঝানো। দারুণ লেগেছে।'],
    ['st-tasnim', '2026-10-11T14:00', 'Page 5 uses i, j, k before explaining them. A short note would help.', '৫ম পৃষ্ঠায় i, j, k ব্যাখ্যার আগেই ব্যবহার হয়েছে। ছোট একটা টীকা থাকলে ভালো হতো।'],
    ['teacher-kamrul', '2026-10-13T04:50', 'A complete set of question types. Practise the dot product ones twice.', 'সব ধরনের প্রশ্নই আছে। ডট গুণনের অঙ্কগুলো দুবার করে অনুশীলন করো।'],
  ],
  'nt-graphs': [
    ['teacher-mahbub', '2026-10-05T05:15', 'Careful work. The Dijkstra trace on page 6 is exactly how I want it in the exam.', 'যত্ন করে করা কাজ। ৬ষ্ঠ পৃষ্ঠার ডায়াক্সট্রা ট্রেসটি পরীক্ষায় ঠিক এভাবেই চাই।'],
    ['st-rakib', '2026-10-06T13:10', 'Could you add a page on Bellman-Ford with a negative edge?', 'নেগেটিভ এজসহ বেলম্যান-ফোর্ডের একটা পৃষ্ঠা যোগ করা যাবে?'],
    ['st-nusrat', '2026-10-06T16:20', 'Good idea, I will put it in the next version.', 'ভালো প্রস্তাব, পরের সংস্করণে রাখব।'],
    ['st-tanjim', '2026-10-11T09:05', 'BFS and DFS side by side made the difference very clear.', 'BFS ও DFS পাশাপাশি থাকায় পার্থক্যটা একদম পরিষ্কার।'],
    ['st-farzana-mim', '2026-10-15T14:45', 'Your handwriting is better than my printed book!', 'আপনার হাতের লেখা আমার ছাপা বইয়ের চেয়েও সুন্দর!'],
  ],
  'nt-dbms': [
    ['st-nusrat', '2026-10-14T13:30', 'The 3NF and BCNF example is the one I was looking for.', '3NF ও BCNF-এর ঠিক এই উদাহরণটাই খুঁজছিলাম।'],
    ['st-sadia', '2026-10-15T11:25', 'Short enough to revise on the bus.', 'বাসে বসেই রিভিশন দেওয়ার মতো ছোট।'],
    ['teacher-mahbub', '2026-10-16T05:05', 'Correct. Also write down why each step removes an anomaly.', 'ঠিক আছে। প্রতিটি ধাপ কেন অ্যানোমালি দূর করে, সেটাও লিখে রাখো।'],
  ],
  'nt-rahim-poster': [
    ['st-mehedi-parvez', '2026-09-21T12:40', 'Concave mirror diagrams are so easy to follow here.', 'অবতল দর্পণের চিত্রগুলো এখানে বোঝা খুব সহজ।'],
    ['teacher-kamrul', '2026-09-23T04:20', 'Use a ruler and arrowheads exactly like this in the exam.', 'পরীক্ষায় ঠিক এভাবেই স্কেল ও তিরচিহ্ন ব্যবহার করবে।'],
    ['st-afia-anjum', '2026-10-02T14:15', 'Please make one for lenses as well.', 'লেন্সের জন্যও একটা বানান।'],
    ['st-rahim', '2026-10-02T15:50', 'Working on it. Coming next week!', 'কাজ চলছে। আগামী সপ্তাহে আসছে!'],
  ],
  'nt-cell': [
    ['st-maliha-akter', '2026-10-15T12:05', 'I could draw the cell from memory after two tries.', 'দুবার চেষ্টার পরেই মন থেকে কোষ আঁকতে পেরেছি।'],
    ['st-nowshin-tabassum', '2026-10-16T10:40', 'The plant and animal cell comparison is the best part.', 'উদ্ভিদ ও প্রাণিকোষের তুলনাটা সবচেয়ে ভালো।'],
    ['st-sabbir-chowdhury', '2026-10-17T06:30', 'Is the Golgi body label on the right place in the second picture?', 'দ্বিতীয় ছবিতে গলগি বডির লেবেল কি ঠিক জায়গায় আছে?'],
  ],
  'nt-somas': [
    ['st-shirina-begum', '2026-10-02T11:15', 'The examples are easy to remember.', 'উদাহরণগুলো মনে রাখা সহজ।'],
    ['st-nayeem-islam', '2026-10-05T13:55', 'Visit my page for paid suggestion papers, 100% common!', 'টাকার বিনিময়ে ১০০% কমন সাজেশন পেতে আমার পেজে আসুন!', [['st-shirina-begum', 'spam', '2026-10-16T12:20'], ['st-rafiul-karim', 'spam', '2026-10-16T15:35']]],
    ['st-rafiul-karim', '2026-10-09T10:25', 'Two more examples of bahubrihi would make it perfect.', 'বহুব্রীহির আরও দুটি উদাহরণ থাকলে একদম পূর্ণ হতো।'],
  ],
  'nt-bonds': [
    ['st-sabina-yasmin', '2026-10-07T12:50', 'The electron pictures helped me more than the text in the book.', 'বইয়ের লেখার চেয়ে ইলেকট্রনের ছবিগুলো বেশি কাজে লেগেছে।'],
    ['st-rahim', '2026-10-09T14:30', 'Now I know why salt melts at such a high temperature.', 'এখন বুঝলাম লবণের গলনাঙ্ক এত বেশি কেন।'],
    ['st-tanvir-sikder', '2026-10-12T11:35', 'Could you show the MgO example as well?', 'MgO-এর উদাহরণটাও দেখানো যাবে?'],
    ['st-shuvo-mondal', '2026-10-16T13:00', 'Side by side is the right way to learn this.', 'পাশাপাশি রেখে শেখাটাই ঠিক উপায়।'],
  ],
  'nt-plant': [
    ['st-moushumi-biswas', '2026-10-13T12:15', 'The xylem and phloem table is very clear.', 'জাইলেম ও ফ্লোয়েমের ছকটা খুব পরিষ্কার।'],
    ['st-zahin-ahmed', '2026-10-14T14:40', 'Good for the practical exam too.', 'ব্যবহারিক পরীক্ষার জন্যও ভালো।'],
    ['st-ritu-rani', '2026-10-16T11:10', 'I would add the scale next to each drawing.', 'প্রতিটি চিত্রের পাশে স্কেল থাকলে ভালো হতো।'],
  ],
  'nt-gas': [
    ['st-asif-mahmud', '2026-09-26T13:25', 'Sum 12 uses Celsius by mistake. It should be Kelvin.', '১২ নম্বর অঙ্কে ভুলে সেলসিয়াস ব্যবহার হয়েছে। কেলভিন হবে।'],
    ['st-sajid-mollah', '2026-09-28T12:05', 'Only a fool would not know this already.', 'এগুলো যে জানে না সে বোকা।', [['st-tasnim', 'rude', '2026-10-17T11:45']]],
    ['st-tasnim', '2026-10-03T15:20', 'The mixed sums at the end are close to the board standard.', 'শেষের মিশ্র অঙ্কগুলো বোর্ডের মানের কাছাকাছি।'],
    ['st-lubna-jahan', '2026-10-10T10:50', 'I solved all 25 in three days. Very useful practice.', 'তিন দিনে ২৫টিই করেছি। খুব ভালো অনুশীলন।'],
  ],
  'nt-number': [
    ['st-sumaiya-binte-noor', '2026-10-16T09:20', 'Octal to hexadecimal through binary is so much quicker.', 'বাইনারি হয়ে অক্টাল থেকে হেক্সাডেসিমেল অনেক দ্রুত হয়।'],
    ['st-tasnim', '2026-10-16T13:50', 'Every conversion in one place, exactly what I needed.', 'সব রূপান্তর এক জায়গায়, ঠিক এটাই দরকার ছিল।'],
    ['st-riad-howlader', '2026-10-17T08:15', 'Please add two sums with fractions.', 'ভগ্নাংশসহ দুটি অঙ্ক যোগ করুন।'],
  ],
  'nt-hash': [
    ['st-adnan-rahim', '2026-10-16T12:35', 'Chaining and probing on the same table is a smart way to show it.', 'একই টেবিলে চেইনিং ও প্রোবিং দেখানোটা দারুণ বুদ্ধি।'],
    ['st-nusrat', '2026-10-16T16:05', 'You could mention the load factor in one line.', 'এক লাইনে লোড ফ্যাক্টরের কথাও বলা যায়।'],
    ['st-rezwan-kabir', '2026-10-17T09:45', 'One page and nothing is missing.', 'এক পৃষ্ঠা, অথচ কিছুই বাদ নেই।'],
  ],
  'nt-regression': [
    ['st-faisal-ahmed', '2026-10-01T10:30', 'Doing it by hand first made the R output easy to read.', 'আগে হাতে করায় R-এর আউটপুট পড়া সহজ হয়েছে।'],
    ['st-rumana-yeasmin', '2026-10-04T13:40', 'Can you share the data file used on page 5?', '৫ম পৃষ্ঠার ডেটা ফাইলটা শেয়ার করা যাবে?'],
    ['teacher-mahbub', '2026-10-07T05:30', 'Good method. Always plot the residuals before trusting the line.', 'ভালো পদ্ধতি। রেখায় ভরসা করার আগে সব সময় রেসিডুয়াল এঁকে দেখবে।'],
    ['st-mousumi-akhter', '2026-10-13T11:20', 'This got me through my lab report.', 'এটা দিয়েই আমার ল্যাব রিপোর্ট শেষ করেছি।'],
  ],
  'nt-circuits': [
    ['st-tousif-mahbub', '2026-10-09T12:20', 'The Thevenin steps are in the right order, easy to copy into an answer.', 'থেভেনিনের ধাপগুলো ঠিক ক্রমে আছে, উত্তরে লেখা সহজ।'],
    ['st-fahim', '2026-10-11T14:10', 'In figure 7 the current source arrow looks reversed.', '৭ নম্বর চিত্রে কারেন্ট সোর্সের তির উল্টো মনে হচ্ছে।'],
    ['st-imran-gazi', '2026-10-14T13:05', 'More examples with dependent sources, please.', 'ডিপেন্ডেন্ট সোর্সের আরও উদাহরণ চাই।'],
  ],
}

export const comments = Object.entries(list).flatMap(([noteId, rows]) =>
  rows.map(([authorId, at, en, bn, reports], i) => ({
    id: `cm-${noteId.slice(3)}-${i + 1}`, noteId, authorId, ...people[authorId], text: { en, bn }, at,
    ...(reports && { reports: reports.map(([by, reason, when]) => ({ by, reason, at: when })) }),
  })),
)
