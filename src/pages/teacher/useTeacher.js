import { initialsOf } from '../../data/demo/profiles'
import { teacherLevels, writtenQuestions } from '../../data/demo/teacher'
import { useDemo } from '../../store/DemoStore'

// The signed-in teacher with the sample classes of their level
export function personaFor({ user }) {
  const level = user?.role === 'teacher' && user.details.level === 'universityTeacher' ? 'university' : 'school'
  const sample = teacherLevels[level]
  if (user?.role !== 'teacher' || user.persona) return { level, persona: sample }
  const detail = `${user.details.subject} · ${user.details.institution}`
  return { level, persona: { ...sample, id: user.actorId, name: user.name, initials: initialsOf(user.name), detail } }
}

// The signed-in teacher for the current level, plus a reader/writer for this portal's saved state
export function useTeacher() {
  const demo = useDemo()
  const { portalState, dispatch } = demo
  const { level, persona } = personaFor(demo)
  return {
    level,
    persona,
    saved: (name, fallback) => portalState?.[`teacher.${name}`] ?? fallback,
    save: (name, value) => dispatch({ type: 'setPortalState', key: `teacher.${name}`, value }),
  }
}

// Exams for the current level: the seeded ones plus anything published from the generator
export function useExams() {
  const { level, persona, saved } = useTeacher()
  const published = saved('published', []).filter((e) => e.level === level)
  return [...published, ...persona.exams]
}

// Written-answer checking progress: the seeded count plus scripts confirmed in this demo
export function useWrittenProgress() {
  const { level, persona, saved } = useTeacher()
  const confirmed = saved('written', {})
  const scripts = writtenQuestions[level].scripts
  const done = scripts.filter((s) => confirmed[s.id]).length
  return { total: persona.stats.scriptsTotal, checked: persona.stats.scriptsChecked + done, confirmed, scripts }
}

export function sectionLabel(persona, id) {
  return persona.sections.find((s) => s.id === id)?.label ?? id
}

// Ids and timestamps for records created by a click
export function newId(prefix) {
  return `${prefix}-${Date.now()}`
}

export function nowIso() {
  return new Date().toISOString()
}
