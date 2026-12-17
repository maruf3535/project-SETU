import { listChallenges } from './challenges.js'
import { currentRun } from './demo.js'
import { listNotes, reportedComments } from './notes.js'
import { controlState, readSettings } from './owner.js'
import { listProfiles, listStudents } from './students.js'
import { actorOf, findSessionUser, ownUser } from './users.js'
import { idRequests, latestVerification } from './verifications.js'

// Everything a page needs, in one answer. Open pages ask every few seconds with the `rev` they
// already have and get `{ unchanged: true }` until something moves.
export async function stateRoutes(app, { pool, changes }) {
  app.get('/state', async (request) => {
    const { rev } = changes
    const user = await findSessionUser(pool, request)
    // The account is part of the mark, so a page never keeps data of an account that signed out
    const mark = `${rev}:${user?.id ?? 0}`
    if (request.query.rev === mark) return { unchanged: true }
    const state = { rev: mark, run: await currentRun(pool), settings: await readSettings(pool), me: user && { ...ownUser(user), verification: await latestVerification(pool, user.id) } }
    // Visitors and unverified accounts get what the public profile pages show
    const viewer = user?.status === 'verified' ? user : null
    const { profiles, people, hidden } = await listProfiles(pool)
    const { students, points } = await listStudents(pool)
    state.profiles = profiles
    state.people = viewer ? people : people.filter((p) => !hidden.has(p.id))
    state.students = viewer ? students : students.filter((s) => !hidden.has(s.id)).map((s) => (profiles[s.id]?.privacy?.earnings ? s : { ...s, earned: 0 }))
    state.challenges = await listChallenges(pool, viewer)
    if (!viewer) return state
    Object.assign(state, await listNotes(pool, viewer))
    if (user.role === 'student') state.points = { [actorOf(user)]: points[actorOf(user)] ?? 0 }
    if (user.role === 'government') {
      state.idRequests = await idRequests(pool)
      state.reportedComments = await reportedComments(pool)
    }
    if (user.role === 'owner') state.control = await controlState(pool)
    return state
  })
}
