// The number from a scanned sample card, kept from the sign-up form to the ID step (also across a reload)
const KEY = 'setu.cardNumber'

export function rememberCardNumber(number) {
  try {
    sessionStorage.setItem(KEY, number)
  } catch {
    // storage can be blocked; the number can still be typed
  }
}

export function recallCardNumber() {
  try {
    return sessionStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}
