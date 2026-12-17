// Peer notes. status: reviewed | in_review | rejected (with a reviewNote). `authorId` links a note to a demo student's "Mine" tab.
export const notes = [
  {
    id: 'nt-trig', level: 'school', authorId: null, author: 'Sadia M.', initials: 'SM',
    title: { en: 'Trigonometry formulas, one page', bn: 'ত্রিকোণমিতির সূত্র, এক পৃষ্ঠায়' },
    subject: { en: 'Higher Math · Class 10', bn: 'উচ্চতর গণিত · ১০ম শ্রেণি' },
    pages: 1, rating: 4.7, ratings: 98, status: 'reviewed', createdAt: '2026-10-11',
  },
  {
    id: 'nt-newton', level: 'school', authorId: null, author: 'Arif H.', initials: 'AH',
    title: { en: 'Newton’s three laws, mind map with solved sums', bn: 'নিউটনের তিন সূত্র, সমাধানসহ মাইন্ড ম্যাপ' },
    subject: { en: 'Physics · Class 9–10', bn: 'পদার্থবিজ্ঞান · ৯ম–১০ম শ্রেণি' },
    pages: 3, rating: 4.9, ratings: 164, status: 'reviewed', createdAt: '2026-10-02',
  },
  {
    id: 'nt-rahim', level: 'school', authorId: 'st-rahim', author: 'Rahim Uddin', initials: 'RU',
    title: { en: 'All formulas of Physics Ch 2–4', bn: 'পদার্থবিজ্ঞান অধ্যায় ২–৪-এর সব সূত্র' },
    subject: { en: 'Physics · Class 9–10', bn: 'পদার্থবিজ্ঞান · ৯ম–১০ম শ্রেণি' },
    pages: 2, rating: 0, ratings: 0, status: 'in_review', createdAt: '2026-10-17',
  },
  {
    id: 'nt-organic', level: 'college', authorId: null, author: 'Tanvir A.', initials: 'TA',
    title: { en: 'Organic reactions cheat-sheet', bn: 'জৈব বিক্রিয়ার চিট-শিট' },
    subject: { en: 'Chemistry · Class 12', bn: 'রসায়ন · দ্বাদশ শ্রেণি' },
    pages: 6, rating: 4.9, ratings: 212, status: 'reviewed', createdAt: '2026-09-28',
  },
  {
    id: 'nt-mole', level: 'college', authorId: 'st-tasnim', author: 'Tasnim Ferdous', initials: 'TF',
    title: { en: 'Mole concept shortcuts for admission tests', bn: 'ভর্তি পরীক্ষার জন্য মোল ধারণার শর্টকাট' },
    subject: { en: 'Chemistry · HSC', bn: 'রসায়ন · এইচএসসি' },
    pages: 4, rating: 4.6, ratings: 41, status: 'reviewed', createdAt: '2026-10-05',
  },
  {
    id: 'nt-vectors', level: 'college', authorId: null, author: 'Nafisa K.', initials: 'NK',
    title: { en: 'Vectors: every board question type', bn: 'ভেক্টর: বোর্ডের সব ধরনের প্রশ্ন' },
    subject: { en: 'Physics 1st paper · HSC', bn: 'পদার্থবিজ্ঞান ১ম পত্র · এইচএসসি' },
    pages: 8, rating: 4.4, ratings: 57, status: 'reviewed', createdAt: '2026-10-09',
  },
  {
    id: 'nt-graphs', level: 'university', authorId: 'st-nusrat', author: 'Nusrat Akter', initials: 'NA',
    title: { en: 'Graph algorithms, handwritten lecture notes', bn: 'গ্রাফ অ্যালগরিদম, হাতে লেখা লেকচার নোট' },
    subject: { en: 'CSE-2201 · Algorithms', bn: 'সিএসই-২২০১ · অ্যালগরিদম' },
    pages: 14, rating: 4.8, ratings: 77, status: 'reviewed', createdAt: '2026-10-03',
  },
  {
    id: 'nt-dbms', level: 'university', authorId: null, author: 'Tanjim R.', initials: 'TR',
    title: { en: 'Database normalisation cheat-sheet', bn: 'ডেটাবেস নরমালাইজেশন চিট-শিট' },
    subject: { en: 'CSE-2203 · Databases', bn: 'সিএসই-২২০৩ · ডেটাবেস' },
    pages: 2, rating: 4.5, ratings: 30, status: 'reviewed', createdAt: '2026-10-13',
  },
  {
    id: 'nt-rahim-poster', level: 'school', authorId: 'st-rahim', author: 'Rahim Uddin', initials: 'RU',
    title: { en: 'Light: ray diagrams drawn step by step', bn: 'আলো: ধাপে ধাপে আঁকা রশ্মিচিত্র' },
    subject: { en: 'Physics · Class 9–10', bn: 'পদার্থবিজ্ঞান · ৯ম–১০ম শ্রেণি' },
    pages: 4, rating: 4.6, ratings: 52, status: 'reviewed', createdAt: '2026-09-19',
  },
  {
    id: 'nt-rahim-chem', level: 'school', authorId: 'st-rahim', author: 'Rahim Uddin', initials: 'RU',
    title: { en: 'Periodic table memory tricks', bn: 'পর্যায় সারণি মনে রাখার কৌশল' },
    subject: { en: 'Chemistry · Class 9–10', bn: 'রসায়ন · ৯ম–১০ম শ্রেণি' },
    pages: 2, rating: 0, ratings: 0, status: 'rejected', createdAt: '2026-10-08',
    reviewNote: { en: 'Groups 3 and 13 are mixed up on page 2. Fix the table and send it again.', bn: '২য় পৃষ্ঠায় গ্রুপ ৩ ও ১৩ গুলিয়ে গেছে। সারণি ঠিক করে আবার পাঠান।' },
  },
  {
    id: 'nt-cell', level: 'school', authorId: null, author: 'Lamia H.', initials: 'LH',
    title: { en: 'Cell structure, labelled and coloured', bn: 'কোষের গঠন, চিহ্নিত ও রঙিন' },
    subject: { en: 'Biology · Class 9–10', bn: 'জীববিজ্ঞান · ৯ম–১০ম শ্রেণি' },
    pages: 3, rating: 4.5, ratings: 61, status: 'reviewed', createdAt: '2026-10-14',
  },
  {
    id: 'nt-somas', level: 'school', authorId: null, author: 'Mehedi P.', initials: 'MP',
    title: { en: 'Samas and sandhi on two pages', bn: 'দুই পৃষ্ঠায় সমাস ও সন্ধি' },
    subject: { en: 'Bangla 2nd paper · Class 9–10', bn: 'বাংলা ২য় পত্র · ৯ম–১০ম শ্রেণি' },
    pages: 2, rating: 4.2, ratings: 38, status: 'reviewed', createdAt: '2026-09-30',
  },
  {
    id: 'nt-bonds', level: 'school', authorId: null, author: 'Nayeem I.', initials: 'NI',
    title: { en: 'Ionic and covalent bonds, side by side', bn: 'আয়নিক ও সমযোজী বন্ধন, পাশাপাশি' },
    subject: { en: 'Chemistry · Class 9–10', bn: 'রসায়ন · ৯ম–১০ম শ্রেণি' },
    pages: 3, rating: 4.8, ratings: 87, status: 'reviewed', createdAt: '2026-10-06',
  },
  {
    id: 'nt-ict-school', level: 'school', authorId: null, author: 'Shuvo M.', initials: 'SM',
    title: { en: 'Spreadsheet shortcuts with pictures', bn: 'ছবিসহ স্প্রেডশিটের শর্টকাট' },
    subject: { en: 'ICT · Class 9–10', bn: 'আইসিটি · ৯ম–১০ম শ্রেণি' },
    pages: 4, rating: 0, ratings: 0, status: 'in_review', createdAt: '2026-10-16',
  },
  {
    id: 'nt-tasnim-cprog', level: 'college', authorId: 'st-tasnim', author: 'Tasnim Ferdous', initials: 'TF',
    title: { en: 'C programming: 20 outputs explained', bn: 'সি প্রোগ্রামিং: ২০টি আউটপুটের ব্যাখ্যা' },
    subject: { en: 'ICT · HSC', bn: 'আইসিটি · এইচএসসি' },
    pages: 6, rating: 0, ratings: 0, status: 'in_review', createdAt: '2026-10-17',
  },
  {
    id: 'nt-tasnim-orbit', level: 'college', authorId: 'st-tasnim', author: 'Tasnim Ferdous', initials: 'TF',
    title: { en: 'Satellite motion formulas', bn: 'কৃত্রিম উপগ্রহের গতির সূত্র' },
    subject: { en: 'Physics 1st paper · HSC', bn: 'পদার্থবিজ্ঞান ১ম পত্র · এইচএসসি' },
    pages: 3, rating: 0, ratings: 0, status: 'rejected', createdAt: '2026-09-22',
    reviewNote: { en: 'Two pages are copied from a guide book. Write them in your own words.', bn: 'দুটি পৃষ্ঠা গাইড বই থেকে কপি করা। নিজের ভাষায় লিখুন।' },
  },
  {
    id: 'nt-plant', level: 'college', authorId: null, author: 'Riad H.', initials: 'RH',
    title: { en: 'Plant tissue, drawn and compared', bn: 'উদ্ভিদ টিস্যু, চিত্র ও তুলনা' },
    subject: { en: 'Biology 1st paper · HSC', bn: 'জীববিজ্ঞান ১ম পত্র · এইচএসসি' },
    pages: 5, rating: 4.7, ratings: 96, status: 'reviewed', createdAt: '2026-10-12',
  },
  {
    id: 'nt-gas', level: 'college', authorId: null, author: 'Wasif K.', initials: 'WK',
    title: { en: 'Gas laws with 25 solved sums', bn: '২৫টি সমাধানসহ গ্যাসের সূত্র' },
    subject: { en: 'Chemistry 1st paper · HSC', bn: 'রসায়ন ১ম পত্র · এইচএসসি' },
    pages: 7, rating: 4.3, ratings: 44, status: 'reviewed', createdAt: '2026-09-24',
  },
  {
    id: 'nt-number', level: 'college', authorId: null, author: 'Ishrat Z.', initials: 'IZ',
    title: { en: 'Number systems, every conversion', bn: 'সংখ্যা পদ্ধতি, সব রূপান্তর' },
    subject: { en: 'ICT · HSC', bn: 'আইসিটি · এইচএসসি' },
    pages: 4, rating: 4.8, ratings: 133, status: 'reviewed', createdAt: '2026-10-15',
  },
  {
    id: 'nt-nusrat-dp', level: 'university', authorId: 'st-nusrat', author: 'Nusrat Akter', initials: 'NA',
    title: { en: 'Dynamic programming in six patterns', bn: 'ছয়টি ধাঁচে ডায়নামিক প্রোগ্রামিং' },
    subject: { en: 'CSE-2201 · Algorithms', bn: 'সিএসই-২২০১ · অ্যালগরিদম' },
    pages: 9, rating: 0, ratings: 0, status: 'in_review', createdAt: '2026-10-16',
  },
  {
    id: 'nt-nusrat-os', level: 'university', authorId: 'st-nusrat', author: 'Nusrat Akter', initials: 'NA',
    title: { en: 'Process scheduling, worked timelines', bn: 'প্রসেস শিডিউলিং, টাইমলাইনসহ' },
    subject: { en: 'CSE-3101 · Operating systems', bn: 'সিএসই-৩১০১ · অপারেটিং সিস্টেম' },
    pages: 5, rating: 0, ratings: 0, status: 'rejected', createdAt: '2026-09-27',
    reviewNote: { en: 'The round-robin example on page 3 gives the wrong waiting time. Please correct it.', bn: '৩য় পৃষ্ঠায় রাউন্ড-রবিন উদাহরণে অপেক্ষার সময় ভুল। ঠিক করে দিন।' },
  },
  {
    id: 'nt-hash', level: 'university', authorId: null, author: 'Adnan R.', initials: 'AR',
    title: { en: 'Hashing: collisions on one page', bn: 'হ্যাশিং: এক পৃষ্ঠায় কলিশন' },
    subject: { en: 'CSE-2101 · Data structures', bn: 'সিএসই-২১০১ · ডেটা স্ট্রাকচার' },
    pages: 1, rating: 4.6, ratings: 48, status: 'reviewed', createdAt: '2026-10-15',
  },
  {
    id: 'nt-regression', level: 'university', authorId: null, author: 'Priya D.', initials: 'PD',
    title: { en: 'Linear regression by hand, then in R', bn: 'হাতে-কলমে ও R-এ লিনিয়ার রিগ্রেশন' },
    subject: { en: 'STAT-2105 · Regression', bn: 'স্ট্যাট-২১০৫ · রিগ্রেশন' },
    pages: 8, rating: 4.7, ratings: 65, status: 'reviewed', createdAt: '2026-09-29',
  },
  {
    id: 'nt-circuits', level: 'university', authorId: null, author: 'Tousif M.', initials: 'TM',
    title: { en: 'Circuit theorems with solved boards', bn: 'সমাধানসহ সার্কিট থিওরেম' },
    subject: { en: 'EEE-1101 · Circuits', bn: 'ইইই-১১০১ · সার্কিট' },
    pages: 10, rating: 4.2, ratings: 27, status: 'reviewed', createdAt: '2026-10-07',
  },
]

// Reward tiers from the proposal (Figure 6), by average rating of a contributor's notes
export const rewardTiers = [
  { min: 4.8, key: 'master' },
  { min: 4.0, key: 'senior' },
  { min: 3.5, key: 'active' },
]

export const FREE_BOOK_POINTS = 2000
