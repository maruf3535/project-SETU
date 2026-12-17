import { BookOpen, ClipboardList, FileText, MonitorPlay, Target } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { useCourses } from '../../store/CoursesStore'
import { useDemo } from '../../store/DemoStore'
import { coursesAwaitingReview } from '../courses/courseUtils'
import { bookSubmittedAt, DEMO_NOW, posterTypes, PRIORITY_HOURS, REVIEWED_TODAY_BASE, teacherContent } from '../../data/demo/government'

export const KIND_ICONS = { challenge: Target, book: BookOpen, note: FileText, exam: ClipboardList, course: MonitorPlay, courseUpdate: MonitorPlay }

// Sample challenges list their deliverables in both languages, posted ones in one
export const partsOf = (challenge) => (challenge.deliverables.en ?? challenge.deliverables).length

// Date-only stamps (e.g. a challenge posted today) count from the start of office hours
function parseStamp(stamp) {
  if (!stamp) return null
  return new Date(stamp.length === 10 ? `${stamp}T09:00:00` : stamp)
}

// Sample items wait on the fixed demo clock; records from the database on the real one
export function hoursWaiting(stamp, now = new Date(DEMO_NOW)) {
  const at = parseStamp(stamp)
  if (!at) return 0
  return Math.max(0, Math.floor((now - at) / 36e5))
}

// "Just now" / "5 h" / "3 days"
export function useWaitLabel() {
  const { t, num } = useI18n()
  return (hours) => {
    if (hours < 1) return t('government.wait.now')
    if (hours < 24) return t('government.wait.hours', { n: num(hours) })
    if (hours < 48) return t('government.wait.day')
    return t('government.wait.days', { n: num(Math.floor(hours / 24)) })
  }
}

// Every item waiting for this desk, longest wait first
export function useReviewQueue() {
  const { challenges, books, notes, portalState } = useDemo()
  const { courses } = useCourses()
  const decided = portalState?.['government.content'] ?? {}

  const items = [
    ...challenges
      .filter((c) => c.status === 'review')
      .map((c) => ({
        kind: 'challenge',
        id: c.id,
        title: c.title,
        source: posterTypes[c.orgId] ?? 'industry',
        by: c.org,
        size: { key: 'deliverables', n: partsOf(c) },
        stamp: c.sentAt ?? c.postedAt,
        now: new Date(),
        record: c,
      })),
    ...books
      .filter((b) => b.status === 'review')
      .map((b) => ({
        kind: 'book',
        id: b.id,
        title: b.title,
        source: 'publisher',
        by: b.publisher,
        size: { key: 'pages', n: b.pages },
        stamp: b.submittedAt ?? bookSubmittedAt[b.id] ?? b.createdAt,
        record: b,
      })),
    ...teacherContent
      .filter((x) => !decided[x.id])
      .map((x) => ({
        kind: 'exam',
        id: x.id,
        title: x.title,
        source: 'teacher',
        by: x.teacher,
        size: { key: 'questions', n: x.questions },
        stamp: x.submittedAt,
        record: x,
      })),
    ...notes
      .filter((n) => n.status === 'in_review')
      .map((n) => ({
        kind: 'note',
        id: n.id,
        title: n.title,
        // Teacher uploads carry authorRole 'teacher'
        source: n.authorRole === 'teacher' || n.role === 'teacher' ? 'teacher' : 'studentNote',
        by: n.author,
        size: { key: 'pages', n: n.pages },
        stamp: n.sentAt ?? n.createdAt,
        now: new Date(),
        record: n,
      })),
    // New video courses and edits of live courses; they open on the Courses review page
    ...coursesAwaitingReview(courses).map((c) => ({
      kind: c.kind === 'revision' ? 'courseUpdate' : 'course',
      id: c.id,
      title: c.title,
      source: c.creatorRole,
      by: c.creatorName,
      size: { key: 'lectures', n: c.lectures },
      stamp: c.submittedAt,
      href: `/government/courses/${c.id}`,
    })),
  ].map((item) => {
    const hours = hoursWaiting(item.stamp, item.now)
    return { ...item, hours, priority: hours >= PRIORITY_HOURS, tab: item.kind === 'note' ? 'notes' : 'content' }
  })

  // Content first, then notes, each longest-waiting first, so "next" follows the tabs
  const byWait = (a, b) => b.hours - a.hours
  return [...items.filter((i) => i.tab === 'content').sort(byWait), ...items.filter((i) => i.tab === 'notes').sort(byWait)]
}

export function useReviewedToday() {
  const { portalState } = useDemo()
  return REVIEWED_TODAY_BASE + (portalState?.['government.reviewed'] ?? 0)
}

// Counts one more decision for "You reviewed N items today"
export function useCountReview() {
  const { portalState, dispatch } = useDemo()
  return () => dispatch({ type: 'setPortalState', key: 'government.reviewed', value: (portalState?.['government.reviewed'] ?? 0) + 1 })
}
