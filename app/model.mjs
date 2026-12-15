import { children } from './data.mjs';

export const STORAGE_KEY = 'study-rhythm';
const childIds = new Set(children.map(({ id }) => id));

export function parseSelection(raw) {
  let stored;
  try {
    stored = JSON.parse(raw);
  } catch {
    return children[0].id;
  }
  return stored?.v === 2 && childIds.has(stored.childId) ? stored.childId : children[0].id;
}

function average(rows) {
  if (!rows.length) return null;
  return Math.round(rows.reduce((sum, row) => sum + row.score, 0) / rows.length);
}

export function overview(events, childId) {
  const completed = events.filter((event) => event.childId === childId && event.status !== 'planned');
  const bySubject = Map.groupBy(completed, (event) => event.subject);
  const subjects = Array.from(bySubject, ([name, rows]) => ({
    name, completed: rows.length, average: average(rows),
  }));
  return { completed: completed.length, average: average(completed), subjects };
}
