// What the sample people did before the demo starts, for screens that keep their state under portalState (DemoStore.jsx)
export const samplePortalState = {
  // Questions each sample student bookmarked
  'student.saved': {
    'st-rahim': ['sq1', 'sq4', 'sx-ch3', 'sx-ch7', 'mq-h3'],
    'st-tasnim': ['cq1', 'cq3', 'mq-cc5', 'cx-ph7', 'mq-cb2'],
    'st-nusrat': ['uq1', 'mq-ua4', 'ux-ds7', 'mq-ud2', 'ux-db7'],
  },
  // ID requests the review team already decided
  'government.ids': {
    'id-anik': { status: 'approved' },
    'id-bilkis': { status: 'approved' },
    'id-sumon': { status: 'rejected', reason: 'The photo on the card is not clear. Please upload it again in daylight.' },
  },
}
