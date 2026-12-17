// Invented entries for the activity log, so every filter has something to show. Read only by
// server/seed/build.mjs. They follow the sample records: who posted, applied, reviewed and paid there.
// Times are in UTC and before the sample day, 2026-10-18.
import { challenges } from './challenges.js'
import { comments, people } from './noteComments.js'
import { notes } from './notes.js'

const GOV = 'gov-dhaka'
const OWNER = 'owner-sample'
const actors = {
  ...people,
  ...Object.fromEntries(challenges.map((c) => [c.orgId, { name: c.org, role: 'industry' }])),
  [GOV]: { name: 'Farhana Yasmin', role: 'government' },
  [OWNER]: { name: 'Setu owner 1', role: 'owner' },
}

// Items that are not a sample record: people whose ID was checked or whose account was suspended
const names = {
  'sample-id-1': 'Sadman Sakib', 'sample-id-2': 'Nafisa Kamal', 'sample-id-3': 'Grameen Fresh Ltd.', 'sample-id-4': 'Habiba Sultana', 'sample-id-5': 'Tareq Aziz', 'sample-id-6': 'Nobodoy Prokashoni',
  'sample-user-1': 'Test Visitor',
}
const titles = { ...names, ...Object.fromEntries([...notes, ...challenges].map((r) => [r.id, r.title])), passcode: '', demo: '' }

// [time, who, action, item]
const rows = [
  ['2026-09-05T05:00', OWNER, 'demo.reset', 'demo'],
  ['2026-09-06T04:10', GOV, 'challenge.approve', 'ch-dashboard'],
  ['2026-09-07T13:00', 'st-rakib', 'challenge.apply', 'ch-dashboard'],
  ['2026-09-09T05:30', 'agrosense', 'challenge.assign', 'ch-dashboard'],
  ['2026-09-18T15:20', 'st-rahim', 'note.upload', 'nt-rahim-poster'],
  ['2026-09-19T05:10', GOV, 'note.approve', 'nt-rahim-poster'],
  ['2026-09-20T14:30', 'st-rakib', 'challenge.submit', 'ch-dashboard'],
  ['2026-09-21T06:45', 'agrosense', 'challenge.pay', 'ch-dashboard'],
  ['2026-09-21T14:10', 'st-tasnim', 'note.upload', 'nt-tasnim-orbit'],
  ['2026-09-22T05:25', GOV, 'note.return', 'nt-tasnim-orbit'],
  ['2026-09-26T15:05', 'st-nusrat', 'note.upload', 'nt-nusrat-os'],
  ['2026-09-27T04:35', GOV, 'note.return', 'nt-nusrat-os'],
  ['2026-09-28T06:00', 'agrosense', 'challenge.post', 'ch-leaf'],
  ['2026-09-28T09:15', GOV, 'challenge.approve', 'ch-leaf'],
  ['2026-09-28T13:40', 'st-nusrat', 'challenge.apply', 'ch-leaf'],
  ['2026-09-29T05:50', 'agrosense', 'challenge.assign', 'ch-leaf'],
  ['2026-10-01T05:20', 'agrosense', 'challenge.post', 'ch-leaflet'],
  ['2026-10-01T08:30', GOV, 'challenge.approve', 'ch-leaflet'],
  ['2026-10-02T14:20', 'st-nusrat', 'note.upload', 'nt-graphs'],
  ['2026-10-03T04:40', GOV, 'note.approve', 'nt-graphs'],
  ['2026-10-03T12:10', 'st-rahim', 'note.rate', 'nt-newton'],
  ['2026-10-04T05:15', 'aloshiksha', 'challenge.post', 'ch-reading-fair'],
  ['2026-10-04T07:55', GOV, 'challenge.approve', 'ch-reading-fair'],
  ['2026-10-04T13:25', 'st-rahim', 'challenge.apply', 'ch-reading-fair'],
  ['2026-10-04T14:55', 'st-tasnim', 'note.upload', 'nt-mole'],
  ['2026-10-05T05:05', GOV, 'note.approve', 'nt-mole'],
  ['2026-10-05T06:10', 'aloshiksha', 'challenge.assign', 'ch-reading-fair'],
  ['2026-10-05T13:35', 'st-tasnim', 'challenge.apply', 'ch-fee-tracker'],
  ['2026-10-06T06:20', 'aloshiksha', 'challenge.assign', 'ch-fee-tracker'],
  ['2026-10-07T09:00', OWNER, 'passcode.on', 'passcode'],
  ['2026-10-07T15:45', 'st-rahim', 'note.upload', 'nt-rahim-chem'],
  ['2026-10-08T04:55', GOV, 'note.return', 'nt-rahim-chem'],
  ['2026-10-08T09:10', OWNER, 'passcode.off', 'passcode'],
  ['2026-10-09T05:35', GOV, 'id.approve', 'sample-id-1'],
  ['2026-10-09T05:50', GOV, 'id.reject', 'sample-id-2'],
  ['2026-10-10T05:10', 'agrosense', 'challenge.post', 'ch-photos'],
  ['2026-10-10T08:20', GOV, 'challenge.approve', 'ch-photos'],
  ['2026-10-10T14:05', 'st-nusrat', 'note.rate', 'nt-regression'],
  ['2026-10-11T06:30', 'agrosense', 'challenge.post', 'ch-soil-sensor'],
  ['2026-10-11T09:40', GOV, 'challenge.return', 'ch-soil-sensor'],
  ['2026-10-11T16:30', 'st-anika', 'challenge.submit', 'ch-leaflet'],
  ['2026-10-12T05:00', GOV, 'id.approve', 'sample-id-3'],
  ['2026-10-12T13:15', 'st-nusrat', 'challenge.submit', 'ch-leaf'],
  ['2026-10-12T14:50', 'st-tasnim', 'note.rate', 'nt-plant'],
  ['2026-10-13T05:45', 'agrosense', 'challenge.revise', 'ch-leaf'],
  ['2026-10-13T06:05', 'agrosense', 'challenge.invite', 'ch-price-board'],
  ['2026-10-13T14:10', 'st-rahim', 'challenge.submit', 'ch-reading-fair'],
  ['2026-10-14T04:45', GOV, 'id.reject', 'sample-id-4'],
  ['2026-10-14T06:15', 'agrosense', 'challenge.invite', 'ch-weed-drone'],
  ['2026-10-14T07:10', 'aloshiksha', 'challenge.revise', 'ch-reading-fair'],
  ['2026-10-14T13:20', 'st-tasnim', 'challenge.submit', 'ch-fee-tracker'],
  ['2026-10-14T15:10', 'st-nusrat', 'comment.delete', 'nt-dbms'],
  ['2026-10-15T05:25', GOV, 'id.approve', 'sample-id-5'],
  ['2026-10-15T06:40', 'aloshiksha', 'challenge.revise', 'ch-fee-tracker'],
  ['2026-10-15T08:30', OWNER, 'account.suspend', 'sample-user-1'],
  ['2026-10-15T12:45', 'st-rahim', 'comment.delete', 'nt-cell'],
  ['2026-10-15T14:20', 'st-nusrat', 'note.upload', 'nt-nusrat-dp'],
  ['2026-10-15T15:30', 'st-tasnim', 'comment.delete', 'nt-vectors'],
  ['2026-10-15T15:50', 'st-rahim', 'comment.report', 'nt-trig'],
  ['2026-10-16T04:30', GOV, 'comment.keep', 'nt-trig'],
  ['2026-10-16T05:00', 'teacher-kamrul', 'comment.report', 'nt-newton'],
  ['2026-10-16T05:20', GOV, 'comment.remove', 'nt-newton'],
  ['2026-10-16T06:10', 'teacher-mahbub', 'comment.report', 'nt-circuits'],
  ['2026-10-16T07:00', GOV, 'comment.remove', 'nt-circuits'],
  ['2026-10-16T08:00', OWNER, 'account.unsuspend', 'sample-user-1'],
  ['2026-10-16T10:00', GOV, 'id.approve', 'sample-id-6'],
  ['2026-10-16T14:15', 'st-nusrat', 'comment.report', 'nt-dbms'],
  ['2026-10-17T04:15', GOV, 'comment.keep', 'nt-dbms'],
  ['2026-10-17T04:40', 'teacher-kamrul', 'comment.delete', 'nt-bonds'],
  ['2026-10-17T05:10', 'teacher-mahbub', 'comment.delete', 'nt-graphs'],
  ['2026-10-17T05:30', 'agrosense', 'challenge.post', 'ch-campaign'],
  ['2026-10-17T06:20', 'sonarthread', 'challenge.post', 'ch-line-balance'],
  ['2026-10-17T14:35', 'st-tasnim', 'note.upload', 'nt-tasnim-cprog'],
  ['2026-10-17T15:25', 'st-rahim', 'note.upload', 'nt-rahim'],
]

// The comments people with a sample login wrote, and the reports that wait for the desk
const wrote = /^(st-(rahim|tasnim|nusrat)|teacher-.*)$/
const fromComments = comments.flatMap((c) => [
  ...(wrote.test(c.authorId) ? [[c.at, c.authorId, 'comment.add', c.noteId, c.id]] : []),
  ...(c.reports ?? []).map((r) => [r.at, r.by, 'comment.report', c.noteId, c.id]),
])

const TYPES = { id: 'id', challenge: 'challenge', note: 'note', comment: 'comment', account: 'account', passcode: 'setting', demo: 'demo' }

export const activity = [...rows, ...fromComments]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([at, actorId, action, item, itemId = item]) => ({
    id: `log-${at}-${actorId}-${action}`.replace(/[:.]/g, '').slice(0, 60),
    at, actorId, name: actors[actorId].name, role: actors[actorId].role, action, type: TYPES[action.split('.')[0]], itemId, title: titles[item],
  }))
