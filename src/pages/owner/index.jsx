import { AllActivity } from '../activity/ActivityLog'
import Control from './Control'
import DemoKit from './DemoKit'
import UserList from './UserList'

// Pages of the project team's own area, keyed by nav key from src/data/portals.js
export const pages = { control: Control, users: UserList, demoKit: DemoKit, activity: AllActivity }
export const extraRoutes = []
