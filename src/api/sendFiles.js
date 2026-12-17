import { ApiError, uploadFile } from './client'
import { shrinkPhoto } from './shrinkPhoto'

// Uploads PDFs as they are and photos made smaller. Returns the server's records, in the same order.
export async function sendFiles(purpose, files) {
  const sent = []
  for (const file of files) {
    let ready = file
    if (file.type.startsWith('image/')) {
      ready = await shrinkPhoto(file).catch(() => {
        throw new ApiError(400, 'bad_file')
      })
    }
    sent.push(await uploadFile(purpose, ready))
  }
  return sent
}
