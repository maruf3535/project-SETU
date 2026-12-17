// Public YouTube videos that stand in for the lectures. They belong to their own channels, so the player
// streams them from YouTube and shows a credit with the link; nothing is copied to SETU.
// Kept apart from courses.js, which browsers save a copy of, so clips can be swapped without resetting anyone.

// Each lecture plays only this many seconds
export const CLIP_SECONDS = 5

// seconds: the full length on YouTube, so a clip never starts past the end
const v = (id, title, channel, seconds) => ({ id, title, channel, seconds })

const byCourse = {
  'crs-ssc-physics': [
    v('LSa17eedH9A', 'What is Force? (Physics)', 'Manocha Academy', 1313),
    v('g550H4e5FCY', 'Newton’s Law of Motion - First, Second & Third', 'The Organic Chemistry Tutor', 2303),
  ],
  'crs-admission-physics': [
    v('8NLzuURxFwY', 'Introduction to Projectile Motion', 'The Organic Chemistry Tutor', 1691),
    v('hH-tz-1DYDk', 'Introduction to Projectile Motion', 'Najam Academy', 642),
  ],
  'crs-algo-graphs': [
    v('pcKY4hjDrxk', 'Graph Traversals - BFS & DFS', 'Abdul Bari', 1111),
    v('tWVWeAqZ0WU', 'Graph Algorithms for Technical Interviews', 'freeCodeCamp.org', 7939),
  ],
  'crs-canva-school': [v('Llnmf5BXLBA', 'Canva Tutorial For Beginners', 'Bring Your Own Laptop', 8407)],
  'crs-hsc-mole': [
    v('EowJsC7phzw', 'Introduction to Moles', 'The Organic Chemistry Tutor', 316),
    v('e_NbCEasz2E', 'Mole Concept', 'Manocha Academy', 743),
  ],
  'crs-python-zero': [
    v('kqtD5dpn9C8', 'Python for Beginners - Learn Coding with Python in 1 Hour', 'Programming with Mosh', 3606),
    v('K5KVEU3aaeQ', 'Python Full Course for Beginners', 'Programming with Mosh', 7341),
  ],
  'crs-excel-farm': [
    v('sWKVgWBD7CI', 'Excel Pivot Tables explained in Bangla', 'Rayhan Tanjim', 592),
    v('dvbLrwD2SpA', 'Pivot Table Excel', 'Kevin Stratvert', 516),
  ],
  'crs-ml-mango': [v('il8dMDlXrIE', 'Image classification with Python and Scikit learn', 'Felipe Tambasco', 1948)],
  'crs-web-first': [
    v('qz0aGYrrlhU', 'HTML Tutorial for Beginners', 'Programming with Mosh', 4174),
    v('HD13eq_Pmp8', 'Learn HTML in 1 hour', 'Bro Code', 3600),
  ],
  'crs-field-survey': [
    v('FkX-t0Pgzzs', 'Designing a Questionnaire or Survey', 'Dr Nic’s Maths and Stats', 323),
    v('Iq_fhTuY1hw', '7 tips for good survey questions', 'Elon University Poll', 242),
  ],
  'crs-ssc-numericals': [
    v('3gcCKvKzAW0', 'Work, Energy, & Power - Formulas and Equations', 'The Organic Chemistry Tutor', 615),
    v('_DwG8fukuj4', 'Conservation of Energy Physics Problems', 'The Organic Chemistry Tutor', 1569),
  ],
  'crs-hsc-vectors': [
    v('EwSHKuSxX_8', 'Vectors - Basic Introduction', 'The Organic Chemistry Tutor', 733),
    v('6oDhd_Qoe0o', 'Introduction to Vectors and Vector Algebra', 'Akiful Islam', 6558),
  ],
  'crs-admission-plan': [
    v('B_ketdzJtY8', 'Organic Chemistry - Basic Introduction', 'The Organic Chemistry Tutor', 2516),
    v('NVbvyApu0-Y', 'Introduction to Organic Chemistry', 'Najam Academy', 239),
  ],
  'crs-opencv-project': [v('oXlwWbU8l2o', 'OpenCV Course - Full Tutorial with Python', 'freeCodeCamp.org', 13302)],
  'crs-powerbi-start': [
    v('VaOhNqNtGGE', 'Power BI Tutorial for Beginners', 'Kevin Stratvert', 731),
    v('fZQ-OSQ_ZxM', 'Power BI Full Bangla Tutorial', 'Rayhan Tanjim', 1088),
  ],
}

// Courses made during the demo have no clips of their own, so they draw from all of them
const all = Object.values(byCourse).flat()

function hash(text) {
  let h = 0
  for (const ch of text) h = (h * 31 + ch.codePointAt(0)) >>> 0
  return h
}

// The clip for a lecture: picked by its id, so the same lecture always shows the same one.
// It starts somewhere in the middle of the video, past the intro and before the outro.
export function clipFor(courseId, lectureId) {
  const pool = byCourse[courseId] ?? all
  const h = hash(String(lectureId))
  const video = pool[h % pool.length]
  const start = Math.floor(video.seconds * (0.15 + ((h % 61) / 60) * 0.65))
  return { ...video, start, end: start + CLIP_SECONDS, url: `https://www.youtube.com/watch?v=${video.id}&t=${start}s` }
}
