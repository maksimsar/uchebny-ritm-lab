import { overview } from './model.mjs';

export const demoYear = 2026;
const moscowOffset = 3 * 60 * 60 * 1000;

export function yearReport(events, childId, year) {
  const start = Date.UTC(year, 0, 1) - moscowOffset;
  const end = Date.UTC(year + 1, 0, 1) - moscowOffset;
  const yearEvents = events.filter(({ at }) => {
    const time = Date.parse(at);
    return time >= start && time < end;
  });
  return overview(yearEvents, childId);
}
