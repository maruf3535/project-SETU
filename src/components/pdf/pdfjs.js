// pdf.js is large, so it loads only when something first needs it.
// The legacy build also runs in browsers a year or more old; the modern one stops there with "could not be opened".
let pdfjsPromise = null
export function loadPdfjs() {
  pdfjsPromise ??= Promise.all([import('pdfjs-dist/legacy/build/pdf.mjs'), import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')]).then(([lib, worker]) => {
    lib.GlobalWorkerOptions.workerSrc = worker.default
    return lib
  })
  return pdfjsPromise
}

// Pages in a file someone picked: a photo is one page. Throws when a PDF cannot be opened.
export async function countPages(file) {
  if (file.type.startsWith('image/')) return 1
  const lib = await loadPdfjs()
  const task = lib.getDocument({ data: await file.arrayBuffer() })
  try {
    return (await task.promise).numPages
  } finally {
    task.destroy()
  }
}
