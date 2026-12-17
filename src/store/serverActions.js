// Store actions that change records everyone shares. They go to the API instead of this browser,
// as soon as the server's state carries the named slice. Every rule (who may do it, in which order,
// how much is paid) is checked on the server.
const id = encodeURIComponent

export const serverActions = {
  updateProfile: {
    slice: 'me',
    request: ({ changes }) => {
      const { email, phone, division, district, bio, photo, privacy } = changes
      return ['PATCH', 'me/profile', { email, phone, division, district, bio, photo, privacy }]
    },
  },
  // Government decision on a real ID: approve, or reject with a reason
  decideId: { slice: 'idRequests', request: (a) => ['POST', `verifications/${a.id}/decide`, { approve: a.approve, reason: a.reason }] },
  // Clears everything people did in the demo
  resetDemo: { slice: 'control', request: (a) => ['POST', 'demo/reset', { confirm: a.confirm }] },
  // Owner only: the passcode popup for everyone, and letting an account in or out
  setPasscode: { slice: 'control', request: (a) => ['POST', 'owner/settings', { passcode: a.on }] },
  suspendUser: { slice: 'control', request: (a) => ['POST', `owner/users/${id(a.id)}/suspend`, { suspended: a.suspended }] },
  post: { slice: 'challenges', request: ({ challenge }) => ['POST', 'challenges', challenge] },
  approve: { slice: 'challenges', request: (a) => ['POST', `challenges/${id(a.id)}/approve`] },
  returnChallenge: { slice: 'challenges', request: (a) => ['POST', `challenges/${id(a.id)}/return`, { note: a.note }] },
  apply: { slice: 'challenges', request: (a) => ['POST', `challenges/${id(a.id)}/apply`] },
  invite: { slice: 'challenges', request: (a) => ['POST', `challenges/${id(a.id)}/invite`, { studentId: a.studentId }] },
  assign: { slice: 'challenges', request: (a) => ['POST', `challenges/${id(a.id)}/assign`, { studentId: a.studentId }] },
  submit: { slice: 'challenges', request: (a) => ['POST', `challenges/${id(a.id)}/submit`, a.submission] },
  revise: { slice: 'challenges', request: (a) => ['POST', `challenges/${id(a.id)}/revise`, { note: a.note }] },
  accept: { slice: 'challenges', request: (a) => ['POST', `challenges/${id(a.id)}/accept`, { rating: a.rating }] },
  addSkill: { slice: 'students', request: (a) => ['POST', 'me/skills', { skill: a.skill }] },
  uploadNote: { slice: 'notes', request: (a) => ['POST', 'notes', a.note] },
  reviewNote: { slice: 'notes', request: (a) => ['POST', `notes/${id(a.noteId)}/review`, { approve: a.status === 'reviewed', note: a.note }] },
  rateNote: { slice: 'notes', request: (a) => ['POST', `notes/${id(a.noteId)}/rate`, { stars: a.stars, tags: a.tags }] },
  // Comments on reviewed notes. The list itself is read with api('GET', `notes/${id}/comments`).
  addComment: { slice: 'notes', request: (a) => ['POST', `notes/${id(a.noteId)}/comments`, { text: a.text }] },
  deleteComment: { slice: 'notes', request: (a) => ['DELETE', `comments/${id(a.id)}`] },
  reportComment: { slice: 'notes', request: (a) => ['POST', `comments/${id(a.id)}/report`, { reason: a.reason }] },
  decideComment: { slice: 'reportedComments', request: (a) => ['POST', `comments/${id(a.id)}/decide`, { keep: a.keep }] },
}
