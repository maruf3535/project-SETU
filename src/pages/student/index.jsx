import { initialsOf } from '../../data/demo/profiles'
import Exam from './Exam'
import ExamResult from './ExamResult'
import Home from './Home'
import Learn from './Learn'
import Notes from './Notes'
import Opportunities, { OpportunityDetail } from './Opportunities'
import Portfolio from './Portfolio'
import Store, { BookDetail } from './Store'
import Tutor from './Tutor'
import { StudentReviewerDesk } from '../reviews/ReviewerDesk'
import { CourseDetail, CoursePlayer, CreateCourse, StudentCourses } from '../courses'

// Built pages of the student portal, keyed by nav key from src/data/portals.js
export const pages = {
  home: Home,
  learn: Learn,
  exam: Exam,
  notes: Notes,
  store: Store,
  reviewCopies: StudentReviewerDesk,
  courses: StudentCourses,
  tutor: Tutor,
  portfolio: Portfolio,
  opportunities: Opportunities,
}

// Pages reached from inside the portal but not listed in its navigation
export const extraRoutes = [
  { path: 'exam/result', element: ExamResult },
  { path: 'store/:id', element: BookDetail },
  { path: 'opportunities/:id', element: OpportunityDetail },
  { path: 'courses/new', element: CreateCourse },
  { path: 'courses/:id', element: CourseDetail },
  { path: 'courses/:id/edit', element: CreateCourse },
  { path: 'courses/:id/watch', element: CoursePlayer },
]

// No level switcher: the account decides the level
export const SidebarExtra = undefined

export function getSidebarUser({ demo, i18n }) {
  const student = demo.studentById[demo.actorId]
  if (!student) return { name: demo.user.name, initials: initialsOf(demo.user.name), detail: demo.user.details.institution }
  return { name: student.name, initials: student.initials, detail: `${i18n.L(student.dept)} · ${student.university}` }
}
