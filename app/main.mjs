import { children, events } from './data.mjs';
import { overview, parseSelection, STORAGE_KEY } from './model.mjs';
import { demoYear, yearReport } from './year.mjs';

const select = document.querySelector('#child');
const yearFilter = document.querySelector('#year-filter');
for (const year of [demoYear, demoYear - 1]) yearFilter.add(new Option(year, year));
yearFilter.addEventListener('change', render);
for (const child of children) select.add(new Option(child.name, child.id));

function render() {
  const child = children.find(({ id }) => id === select.value);
  const progress = overview(events, child.id);
  document.querySelector('#avatar').textContent = child.initials;
  document.querySelector('#profile').textContent = `${child.name} · ${child.className}`;
  document.querySelector('#all-completed').textContent = progress.completed;
  document.querySelector('#all-average').textContent = progress.average === null ? '—' : `${progress.average}%`;

  const year = yearReport(events, child.id, Number(yearFilter.value));
  const best = year.subjects.toSorted((a, b) => b.average - a.average)[0];
  document.querySelector('#year-completed').textContent = year.completed;
  document.querySelector('#year-average').textContent = year.average === null ? '—' : `${year.average}%`;
  document.querySelector('#year-subject').textContent = best?.name ?? '—';

  const subjects = document.querySelector('#subjects');
  subjects.replaceChildren();
  if (!progress.subjects.length) subjects.textContent = 'Выполненных заданий пока нет';
  for (const subject of progress.subjects) {
    const row = document.createElement('div');
    row.className = 'subject';
    const name = document.createElement('span');
    name.textContent = subject.name;
    const bar = document.createElement('progress');
    bar.max = 100;
    bar.value = subject.average;
    bar.setAttribute('aria-label', subject.name);
    const value = document.createElement('strong');
    value.textContent = `${subject.average}%`;
    row.append(name, bar, value);
    subjects.append(row);
  }
}

select.value = parseSelection(localStorage.getItem(STORAGE_KEY));
select.addEventListener('change', () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, childId: select.value }));
  } finally {
    render();
  }
});
render();
