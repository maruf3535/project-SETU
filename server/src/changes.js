import { randomBytes } from 'node:crypto'

// A number that moves on every change, so open pages can ask "anything new?" cheaply.
// It lives in memory because the API runs as one process; a restart makes every page reload once.
export function createChanges() {
  const boot = randomBytes(4).toString('hex')
  let count = 0
  return {
    get rev() {
      return `${boot}-${count}`
    },
    bump() {
      count += 1
    },
  }
}
