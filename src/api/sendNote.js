import { countPages } from '../components/pdf/pdfjs'
import { ApiError } from './client'
import { sendFiles } from './sendFiles'

// Uploads a note's file. Returns what the note needs: { pages, fileId, file }
export async function sendNoteFile(file) {
  const pages = await countPages(file).catch(() => {
    throw new ApiError(400, 'bad_file')
  })
  const [sent] = await sendFiles('note', [file])
  return { pages, fileId: sent.id, file: sent }
}
