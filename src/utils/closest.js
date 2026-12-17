// Most items shown when nothing matches every filter
const MAX = 6

// Filters a list by `checks` (functions of an item). When no item passes all of them, returns the items
// that pass the most instead, so a rare filter combination still has something to look at.
// `required` checks are never relaxed, e.g. a typed search.
export function matchOrClosest(items, checks, required = []) {
  const pool = items.filter((item) => required.every((ok) => ok(item)))
  const scored = pool.map((item) => ({ item, score: checks.filter((ok) => ok(item)).length }))
  const exact = scored.filter((x) => x.score === checks.length)
  if (exact.length || checks.length < 2) return { shown: exact.map((x) => x.item), exact: exact.length, closest: false }
  const best = Math.max(0, ...scored.map((x) => x.score))
  const shown = best ? scored.filter((x) => x.score === best).slice(0, MAX).map((x) => x.item) : []
  return { shown, exact: 0, closest: shown.length > 0 }
}
