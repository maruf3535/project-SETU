import { initialsOf, profileIdFor, profiles } from '../../data/demo/profiles'
import { useDemo } from '../../store/DemoStore'

// A new account has no sample profile; its sign-up details are the start
function accountProfile(user) {
  return {
    role: user.role, fields: user.details, email: user.email, phone: user.details.phone ?? '', division: 'dhaka', district: '', bio: '',
    verifiedBy: user.verifiedBy, verifiedAt: user.verifiedAt,
  }
}

// The signed-in user's profile for a portal: seed details with any saved edits on top
export function useProfile(role) {
  const demo = useDemo()
  const id = profileIdFor(role, demo)
  const seed = profiles[id] ?? accountProfile(demo.user)
  const saved = (demo.user?.actorId === id ? demo.user.profile : demo.profiles?.[id]) ?? {}
  const fields = { ...seed.fields, ...(saved.fields ?? {}) }
  const name = fields.name ?? fields.org
  return {
    id,
    ...seed,
    ...saved,
    fields,
    name,
    initials: initialsOf(name),
    edited: Boolean(saved.photo),
    dispatch: demo.dispatch,
  }
}
