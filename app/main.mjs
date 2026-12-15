import { children, events } from './data.mjs';
import { overview, STORAGE_KEY } from './model.mjs';
import { adventDays, adventLimit, ideas, openAdventDay, readAdventState } from './advent.mjs';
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

function currentState() {
  try {
    return readAdventState(localStorage.getItem(STORAGE_KEY));
  } catch {
    return readAdventState(null);
  }
}

let state = currentState();
const calendar = document.querySelector('#advent-days');
const idea = document.querySelector('#advent-idea');

async function updateState(change) {
  function write() {
    const next = readAdventState(localStorage.getItem(STORAGE_KEY));
    if (!change(next)) return false;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    state = next;
    return true;
  }

  try {
    return navigator.locks ? await navigator.locks.request(STORAGE_KEY, write) : write();
  } catch {
    return false;
  }
}

function renderCalendar() {
  const date = new Date();
  const limit = adventLimit(date);
  document.querySelector('#advent-child').textContent = children.find(({ id }) => id === select.value).name;
  const opened = adventDays(state, select.value, date);
  document.querySelector('#advent-count').textContent = `Открыто ${opened.length} из 24`;
  calendar.replaceChildren();
  ideas.forEach((_, index) => {
    const day = index + 1;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.day = day;
    button.textContent = day;
    button.disabled = day > limit;
    button.setAttribute('aria-label', `День ${day}`);
    button.setAttribute('aria-pressed', String(opened.includes(day)));
    calendar.append(button);
  });
}

calendar.addEventListener('click', async (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const day = Number(button.dataset.day);
  const childId = select.value;
  const saved = await updateState((next) => openAdventDay(next, childId, day, new Date()));
  if (select.value !== childId) return;
  renderCalendar();
  calendar.querySelector(`[data-day="${day}"]`)?.focus();
  idea.textContent = saved ? ideas[day - 1] : 'Не получилось сохранить открытый день.';
});

select.value = state.childId;
select.addEventListener('change', async () => {
  const childId = select.value;
  idea.textContent = '';
  await updateState((next) => {
    next.childId = childId;
    return true;
  });
  if (select.value === childId) {
    render();
    renderCalendar();
  }
});

window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return;
  state = readAdventState(event.newValue);
  renderCalendar();
});
render();
renderCalendar();
