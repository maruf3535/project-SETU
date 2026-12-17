import { useState } from 'react'
import Avatar from './Avatar'

// Shows public/team/<photo> when the file exists, otherwise the member's initials
export default function MemberPhoto({ member }) {
  const [failed, setFailed] = useState(false)
  if (failed || !member.photo) return <Avatar initials={member.initials} className="size-28 text-3xl" />
  return (
    <img
      src={`${import.meta.env.BASE_URL}team/${member.photo}`}
      alt={member.name}
      onError={() => setFailed(true)}
      className="size-28 rounded-full object-cover ring-4 ring-accent/30"
    />
  )
}
