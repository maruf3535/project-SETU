import { fileUrl } from '../../api/client'
import { useReader } from './useReader'

// Opens an uploaded file: a PDF in the reader, a photo in a new tab.
// const [openFile, viewer] = useFileReader(); openFile({ id, mime, name }, { title, note }); render {viewer}
export function useFileReader() {
  const [openReader, reader] = useReader()
  function open(file, { title = file.name, note, initialPage } = {}) {
    if (file.mime === 'application/pdf') openReader({ src: fileUrl(file.id), title, note, initialPage })
    else window.open(fileUrl(file.id), '_blank', 'noopener')
  }
  return [open, reader]
}
