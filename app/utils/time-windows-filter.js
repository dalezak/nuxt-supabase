// One PostgREST `or` filter matching rows whose `column` falls inside ANY of
// several time windows — pass it as `loadModels(…, { or })`.
//
//   timeWindowsFilter('created_at', [{ from: dateA, to: dateB }, …])
//   → 'and(created_at.gte."…",created_at.lt."…"),and(…)'
//
// Why: "what did the user write exactly 7 / 30 / 365 days ago?" is a handful of
// narrow windows spread over a year. Loading the whole year and matching in the
// browser downloads hundreds of rows to keep one; this asks the database for
// only the rows in the windows, each a range scan on a `(user_id, column)`
// index.
//
// `from` is inclusive, `to` exclusive. Dates or ISO strings. Values are
// double-quoted, so the colons and dots in a timestamp can't be read as filter
// syntax. Returns null for no windows, which `loadModels` treats as no filter —
// so callers should return early instead of querying everything.
export default function timeWindowsFilter(column, windows = []) {
  const iso = (value) => (value instanceof Date ? value.toISOString() : String(value));
  const parts = (windows ?? [])
    .filter(w => w?.from && w?.to)
    .map(w => `and(${column}.gte."${iso(w.from)}",${column}.lt."${iso(w.to)}")`);
  return parts.length ? parts.join(',') : null;
}
