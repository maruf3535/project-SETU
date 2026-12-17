// Addresses are clean (/signin) when the site is at the root of its domain. GitHub Pages serves it
// in a subfolder and cannot open deep links, so that copy keeps the # in its addresses.
export const cleanUrls = import.meta.env.BASE_URL === '/'

// The full address of a page, for sharing and QR codes
export function appUrl(path = '/') {
  return `${window.location.origin}${import.meta.env.BASE_URL}${cleanUrls ? '' : '#/'}${path.replace(/^\//, '')}`
}

// Links and QR codes made before this change still have the #
export function openOldLink() {
  if (cleanUrls && window.location.hash.startsWith('#/')) {
    window.history.replaceState(null, '', window.location.hash.replace(/^#\/+/, '/'))
  }
}
