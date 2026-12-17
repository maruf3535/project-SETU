// Guide books in the government-verified store. status: live | review | fix (the publisher portal shows all three;
// students only see live books). `cover` picks one of the brand surfaces for the generated cover.
export const books = [
  {
    id: 'bk-physics', publisherId: 'brightpage', publisher: 'Brightpage Publications', level: 'school',
    title: { en: 'Physics Complete Guide', bn: 'পদার্থবিজ্ঞান সম্পূর্ণ গাইড' },
    cls: { en: 'Class 9–10', bn: '৯ম–১০ম শ্রেণি' }, subject: 'physics',
    price: 120, pages: 340, syllabus: 2026, rating: 4.8, readers: 1200, sold: 412, status: 'live', cover: 'teal',
    about: { en: 'Chapter-wise theory, solved board questions from 2015–2025 and 12 model tests aligned to the national curriculum.', bn: 'অধ্যায়ভিত্তিক তত্ত্ব, ২০১৫–২০২৫ সালের সমাধানকৃত বোর্ড প্রশ্ন এবং জাতীয় শিক্ষাক্রম অনুযায়ী ১২টি মডেল টেস্ট।' },
    inside: [
      { en: '14 chapters with summaries', bn: 'সারসংক্ষেপসহ ১৪টি অধ্যায়' },
      { en: '600+ practice questions linked to exams', bn: 'পরীক্ষার সাথে যুক্ত ৬০০+ অনুশীলনী প্রশ্ন' },
      { en: 'Solved board questions 2015–2025', bn: '২০১৫–২০২৫ সালের সমাধানকৃত বোর্ড প্রশ্ন' },
    ],
  },
  {
    id: 'bk-highermath', publisherId: 'brightpage', publisher: 'Brightpage Publications', level: 'school',
    title: { en: 'Higher Math Model Tests', bn: 'উচ্চতর গণিত মডেল টেস্ট' },
    cls: { en: 'Class 9–10', bn: '৯ম–১০ম শ্রেণি' }, subject: 'math',
    price: 90, pages: 212, syllabus: 2026, rating: 4.6, readers: 0, sold: 0, status: 'review', cover: 'amber',
    about: { en: '20 full model tests with step-by-step solutions.', bn: 'ধাপে ধাপে সমাধানসহ ২০টি পূর্ণাঙ্গ মডেল টেস্ট।' },
    inside: [
      { en: '20 model tests', bn: '২০টি মডেল টেস্ট' },
      { en: 'Step-by-step solutions', bn: 'ধাপে ধাপে সমাধান' },
    ],
  },
  {
    id: 'bk-chemlab', publisherId: 'brightpage', publisher: 'Brightpage Publications', level: 'school',
    title: { en: 'Chemistry Lab Manual', bn: 'রসায়ন ল্যাব ম্যানুয়াল' },
    cls: { en: 'Class 9–10', bn: '৯ম–১০ম শ্রেণি' }, subject: 'chemistry',
    price: 70, pages: 96, syllabus: 2026, rating: 0, readers: 0, sold: 0, status: 'fix', cover: 'mist',
    reviewNote: { en: 'Ch 4 is off-syllabus for 2026. Replace it with the new titration experiment.', bn: 'অধ্যায় ৪ ২০২৬-এর সিলেবাসের বাইরে। নতুন টাইট্রেশন পরীক্ষণ দিয়ে বদলান।' },
    about: { en: '18 experiments with diagrams and viva questions.', bn: 'চিত্র ও মৌখিক প্রশ্নসহ ১৮টি পরীক্ষণ।' },
    inside: [{ en: '18 experiments', bn: '১৮টি পরীক্ষণ' }],
  },
  {
    id: 'bk-chem-easy', publisherId: 'nobodoy', publisher: 'Nobodoy Prokashoni', level: 'school',
    title: { en: 'Chemistry Made Easy', bn: 'সহজ রসায়ন' },
    cls: { en: 'Class 9–10', bn: '৯ম–১০ম শ্রেণি' }, subject: 'chemistry',
    price: 110, pages: 288, syllabus: 2026, rating: 4.5, readers: 860, sold: 0, status: 'live', cover: 'amber',
    about: { en: 'Short explanations, colour diagrams and 400 board-style MCQs.', bn: 'সংক্ষিপ্ত ব্যাখ্যা, রঙিন চিত্র ও ৪০০ বোর্ড-প্যাটার্ন এমসিকিউ।' },
    inside: [
      { en: '12 chapters', bn: '১২টি অধ্যায়' },
      { en: '400 board-style MCQs', bn: '৪০০ বোর্ড-প্যাটার্ন এমসিকিউ' },
    ],
  },
  {
    id: 'bk-hsc-chem', publisherId: 'alokito', publisher: 'Alokito Publications', level: 'college',
    title: { en: 'HSC Chemistry 1st & 2nd Paper', bn: 'এইচএসসি রসায়ন ১ম ও ২য় পত্র' },
    cls: { en: 'Class 11–12', bn: 'একাদশ–দ্বাদশ শ্রেণি' }, subject: 'chemistry',
    price: 180, pages: 520, syllabus: 2026, rating: 4.7, readers: 2100, sold: 0, status: 'live', cover: 'teal',
    about: { en: 'Both papers in one guide, with board and admission questions marked chapter by chapter.', bn: 'দুই পত্র এক গাইডে, অধ্যায় অনুযায়ী বোর্ড ও ভর্তি প্রশ্ন চিহ্নিত।' },
    inside: [
      { en: '10 chapters across both papers', bn: 'দুই পত্রে ১০টি অধ্যায়' },
      { en: 'Admission questions 2015–2025', bn: '২০১৫–২০২৫ সালের ভর্তি প্রশ্ন' },
    ],
  },
  {
    id: 'bk-admission', publisherId: 'alokito', publisher: 'Alokito Publications', level: 'admission',
    title: { en: 'Admission Question Bank', bn: 'ভর্তি প্রশ্ন ব্যাংক' },
    cls: { en: 'DU · BUET · Medical', bn: 'ঢাবি · বুয়েট · মেডিকেল' }, subject: 'all',
    price: 220, pages: 610, syllabus: 2026, rating: 4.8, readers: 3400, sold: 0, status: 'live', cover: 'mist',
    about: { en: 'Every admission question from 2015 to 2025 with solutions and topic tags.', bn: '২০১৫ থেকে ২০২৫ সালের সব ভর্তি প্রশ্ন, সমাধান ও বিষয়-ট্যাগসহ।' },
    inside: [
      { en: '11 years of questions', bn: '১১ বছরের প্রশ্ন' },
      { en: 'Topic-wise index', bn: 'বিষয়ভিত্তিক সূচি' },
    ],
  },
  {
    id: 'bk-algo', publisherId: 'brightpage', publisher: 'Brightpage Publications', level: 'university',
    title: { en: 'Algorithms Problem Workbook', bn: 'অ্যালগরিদম প্রবলেম ওয়ার্কবুক' },
    cls: { en: 'CSE · 2nd year', bn: 'সিএসই · ২য় বর্ষ' }, subject: 'algorithms',
    price: 250, pages: 300, syllabus: 2026, rating: 4.6, readers: 540, sold: 0, status: 'live', cover: 'teal',
    about: { en: '180 solved problems in Bangla and English, mapped to common university course outlines.', bn: 'বাংলা ও ইংরেজিতে ১৮০টি সমাধানকৃত সমস্যা, বিশ্ববিদ্যালয়ের সাধারণ কোর্স-রূপরেখা অনুযায়ী।' },
    inside: [
      { en: '180 solved problems', bn: '১৮০টি সমাধানকৃত সমস্যা' },
      { en: 'Past-semester style questions', bn: 'আগের সেমিস্টারের ধাঁচে প্রশ্ন' },
    ],
  },
  {
    id: 'bk-bio-nobodoy', publisherId: 'nobodoy', publisher: 'Nobodoy Prokashoni', level: 'school',
    title: { en: 'Biology Quick Revision', bn: 'জীববিজ্ঞান দ্রুত রিভিশন' },
    cls: { en: 'Class 9–10', bn: '৯ম–১০ম শ্রেণি' }, subject: 'biology',
    price: 95, pages: 240, syllabus: 2026, rating: 4.4, readers: 610, sold: 0, status: 'live', cover: 'mist',
    about: { en: 'Chapter summaries, labelled diagrams and 300 board-style MCQs.', bn: 'অধ্যায়ের সারসংক্ষেপ, লেবেলযুক্ত চিত্র ও ৩০০ বোর্ড-প্যাটার্ন এমসিকিউ।' },
    inside: [
      { en: '14 chapter summaries', bn: '১৪টি অধ্যায়ের সারসংক্ষেপ' },
      { en: '300 board-style MCQs', bn: '৩০০ বোর্ড-প্যাটার্ন এমসিকিউ' },
    ],
  },
  {
    id: 'bk-bangla-grammar', publisherId: 'gyankosh', publisher: 'Gyankosh Prokash', level: 'school',
    title: { en: 'Bangla Grammar & Composition', bn: 'বাংলা ব্যাকরণ ও নির্মিতি' },
    cls: { en: 'Class 9–10', bn: '৯ম–১০ম শ্রেণি' }, subject: 'bangla',
    price: 100, pages: 320, syllabus: 2026, rating: 4.7, readers: 940, sold: 0, status: 'live', cover: 'amber',
    about: { en: 'Grammar rules with new examples, letters, essays and the 2026 board question pattern.', bn: 'নতুন উদাহরণসহ ব্যাকরণের নিয়ম, পত্র, রচনা ও ২০২৬ বোর্ড প্রশ্ন-প্যাটার্ন।' },
    inside: [
      { en: 'Full grammar syllabus', bn: 'পূর্ণ ব্যাকরণ সিলেবাস' },
      { en: '60 model essays and letters', bn: '৬০টি নমুনা রচনা ও পত্র' },
    ],
  },
  {
    id: 'bk-ict-hsc', publisherId: 'shikkhalok', publisher: 'Shikkhalok Publishers', level: 'college',
    title: { en: 'HSC ICT Complete', bn: 'এইচএসসি আইসিটি সম্পূর্ণ' },
    cls: { en: 'Class 11–12', bn: 'একাদশ–দ্বাদশ শ্রেণি' }, subject: 'ict',
    price: 150, pages: 360, syllabus: 2026, rating: 4.3, readers: 1300, sold: 0, status: 'live', cover: 'teal',
    about: { en: 'All six chapters with C and HTML practice, plus solved board questions.', bn: 'সি ও এইচটিএমএল অনুশীলনসহ ছয়টি অধ্যায় এবং সমাধানকৃত বোর্ড প্রশ্ন।' },
    inside: [
      { en: '6 chapters', bn: '৬টি অধ্যায়' },
      { en: 'C and HTML practice sets', bn: 'সি ও এইচটিএমএল অনুশীলনী' },
    ],
  },
  {
    id: 'bk-medical', publisherId: 'alokito', publisher: 'Alokito Publications', level: 'admission',
    title: { en: 'Medical Admission Timed Sets', bn: 'মেডিকেল ভর্তি সময়ভিত্তিক সেট' },
    cls: { en: 'Medical · Dental', bn: 'মেডিকেল · ডেন্টাল' }, subject: 'all',
    price: 190, pages: 420, syllabus: 2026, rating: 4.5, readers: 1450, sold: 0, status: 'live', cover: 'teal',
    about: { en: '40 timed sets of 100 questions in the pattern of the medical admission test.', bn: 'মেডিকেল ভর্তি পরীক্ষার ধাঁচে ১০০ প্রশ্নের ৪০টি সময়ভিত্তিক সেট।' },
    inside: [
      { en: '40 timed sets', bn: '৪০টি সময়ভিত্তিক সেট' },
      { en: 'Weak-chapter checklist', bn: 'দুর্বল অধ্যায়ের চেকলিস্ট' },
    ],
  },
  {
    id: 'bk-ssc-revision', publisherId: 'gyankosh', publisher: 'Gyankosh Prokash', level: 'school',
    title: { en: 'SSC Final Revision, all subjects', bn: 'এসএসসি চূড়ান্ত রিভিশন, সব বিষয়' },
    cls: { en: 'Class 10', bn: '১০ম শ্রেণি' }, subject: 'all',
    price: 140, pages: 380, syllabus: 2026, rating: 4.5, readers: 1080, sold: 0, status: 'live', cover: 'teal',
    about: { en: 'One short chapter per subject for the last 60 days before the exam, with a daily plan.', bn: 'পরীক্ষার আগের শেষ ৬০ দিনের জন্য প্রতি বিষয়ের ছোট অধ্যায় ও দৈনিক পরিকল্পনা।' },
    inside: [
      { en: '60-day plan', bn: '৬০ দিনের পরিকল্পনা' },
      { en: 'Ten model tests', bn: '১০টি মডেল টেস্ট' },
    ],
  },
  {
    id: 'bk-data-structures', publisherId: 'shikkhalok', publisher: 'Shikkhalok Publishers', level: 'university',
    title: { en: 'Data Structures in C, a Workbook', bn: 'সি-তে ডেটা স্ট্রাকচার ওয়ার্কবুক' },
    cls: { en: 'CSE · 1st–2nd year', bn: 'সিএসই · ১ম–২য় বর্ষ' }, subject: 'algorithms',
    price: 210, pages: 264, syllabus: 2026, rating: 4.6, readers: 720, sold: 0, status: 'live', cover: 'amber',
    about: { en: 'Lists, trees, heaps and hashing with drawings and short C programs.', bn: 'চিত্র ও ছোট সি প্রোগ্রামসহ লিস্ট, ট্রি, হিপ ও হ্যাশিং।' },
    inside: [
      { en: '90 short programs', bn: '৯০টি ছোট প্রোগ্রাম' },
      { en: 'Lab tasks with answers', bn: 'উত্তরসহ ল্যাবের কাজ' },
    ],
  },
  {
    id: 'bk-hsc-bangla', publisherId: 'gyankosh', publisher: 'Gyankosh Prokash', level: 'college',
    title: { en: 'HSC Bangla Literature Companion', bn: 'এইচএসসি বাংলা সাহিত্য সহচর' },
    cls: { en: 'Class 11–12', bn: 'একাদশ–দ্বাদশ শ্রেণি' }, subject: 'bangla',
    price: 130, pages: 300, syllabus: 2026, rating: 4.4, readers: 880, sold: 0, status: 'live', cover: 'mist',
    about: { en: 'Summaries, word meanings and model creative answers for every text.', bn: 'প্রতিটি পাঠের সারাংশ, শব্দার্থ ও নমুনা সৃজনশীল উত্তর।' },
    inside: [
      { en: 'All prose and poems', bn: 'সব গদ্য ও কবিতা' },
      { en: '80 model answers', bn: '৮০টি নমুনা উত্তর' },
    ],
  },
  {
    id: 'bk-ssc-ict', publisherId: 'shikkhalok', publisher: 'Shikkhalok Publishers', level: 'school',
    title: { en: 'SSC ICT with Pictures', bn: 'ছবিতে এসএসসি আইসিটি' },
    cls: { en: 'Class 9–10', bn: '৯ম–১০ম শ্রেণি' }, subject: 'ict',
    price: 85, pages: 180, syllabus: 2026, rating: 0, readers: 0, sold: 0, status: 'review', cover: 'teal',
    about: { en: 'Short lessons on spreadsheets, safety and basic programming.', bn: 'স্প্রেডশিট, নিরাপত্তা ও প্রাথমিক প্রোগ্রামিংয়ের ছোট পাঠ।' },
    inside: [
      { en: '6 chapters', bn: '৬টি অধ্যায়' },
      { en: 'Practice screens in colour', bn: 'রঙিন অনুশীলনী স্ক্রিন' },
    ],
  },
  {
    id: 'bk-hsc-bio', publisherId: 'alokito', publisher: 'Alokito Publications', level: 'college',
    title: { en: 'HSC Biology Diagram Book', bn: 'এইচএসসি জীববিজ্ঞান চিত্র বই' },
    cls: { en: 'Class 11–12', bn: 'একাদশ–দ্বাদশ শ্রেণি' }, subject: 'biology',
    price: 140, pages: 220, syllabus: 2026, rating: 0, readers: 0, sold: 0, status: 'review', cover: 'amber',
    about: { en: '150 labelled diagrams with the questions boards ask about each one.', bn: '১৫০টি চিহ্নিত চিত্র ও প্রতিটি নিয়ে বোর্ডের প্রশ্ন।' },
    inside: [
      { en: '150 labelled diagrams', bn: '১৫০টি চিহ্নিত চিত্র' },
      { en: 'Board questions per diagram', bn: 'চিত্রভিত্তিক বোর্ড প্রশ্ন' },
    ],
  },
  {
    id: 'bk-os', publisherId: 'brightpage', publisher: 'Brightpage Publications', level: 'university',
    title: { en: 'Operating Systems Short Notes', bn: 'অপারেটিং সিস্টেম সংক্ষিপ্ত নোট' },
    cls: { en: 'CSE · 3rd year', bn: 'সিএসই · ৩য় বর্ষ' }, subject: 'ict',
    price: 160, pages: 150, syllabus: 2026, rating: 0, readers: 0, sold: 0, status: 'fix', cover: 'mist',
    reviewNote: { en: 'Chapter 5 has no source for its diagrams. Add credits or redraw them.', bn: 'অধ্যায় ৫-এর চিত্রের উৎস দেওয়া নেই। উৎস লিখুন বা নতুন করে আঁকুন।' },
    about: { en: 'Scheduling, memory and files explained in short sections.', bn: 'শিডিউলিং, মেমরি ও ফাইল সিস্টেমের সংক্ষিপ্ত ব্যাখ্যা।' },
    inside: [
      { en: '8 short chapters', bn: '৮টি ছোট অধ্যায়' },
      { en: 'Worked timelines', bn: 'সমাধানকৃত টাইমলাইন' },
    ],
  },
]

export const SAMPLE_PAGES = 12
export const POINTS_DISCOUNT = { points: 1000, percent: 20 }
