// The demo uses one shared 2-page sample PDF (lorem ipsum) for every book, note and review file.
// Swap in real files later by returning a different { file, pages } per id.
const SAMPLE = { file: 'pdfs/sample-lorem.pdf', pages: 2, placeholder: false }

// PDF page to open when a reviewer jumps to an AI-flagged problem (kept within the sample's 2 pages)
const REVIEW_PAGES = { 'bk-highermath': 2, 'bk-chemlab': 2 }

export function bookPdf() {
  return SAMPLE
}

export function notePdf() {
  return SAMPLE
}

export function reviewPage(itemId) {
  return REVIEW_PAGES[itemId] ?? 1
}
