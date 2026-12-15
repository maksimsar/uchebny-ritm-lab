import { parseSelection } from './model.mjs';

const moscowOffset = 3 * 60 * 60 * 1000;

export const ideas = [
  'Выберите книгу и почитайте по очереди.',
  'Найдите дома пять предметов одной формы.',
  'Нарисуйте карту комнаты и отметьте на ней клад.',
  'Сочините по очереди пять предложений одной истории.',
  'Сделайте бумажную снежинку и найдите оси симметрии.',
  'Посчитайте, сколько минут до вашей вечерней прогулки.',
  'Составьте словарь из пяти новых слов.',
  'Придумайте задачу про покупки в магазине.',
  'Запишите три вопроса о зиме и найдите один ответ.',
  'Сделайте открытку и напишите короткое пожелание.',
  'Сравните длину трёх предметов без линейки.',
  'Составьте меню из продуктов разных цветов.',
  'Выберите стихотворение и прочитайте его вслух.',
  'Найдите в комнате по одному предмету на три буквы.',
  'Соберите узор из кубиков и продолжите его.',
  'Измерьте тень предмета и сравните с его высотой.',
  'Вспомните три события года и расставьте их по порядку.',
  'Придумайте ребус из названий предметов.',
  'Нарисуйте маршрут до школы и подпишите повороты.',
  'Опишите любимое блюдо, не называя его.',
  'Придумайте игру, где каждый ход увеличивает счёт на два.',
  'Назовите по три зимних звука и запаха.',
  'Запишите одно учебное открытие этого года.',
  'Выберите тему, которую хотите изучить вместе в январе.',
];

function moscowDate(date) {
  return new Date(date.getTime() + moscowOffset);
}

export function adventLimit(date) {
  const moscow = moscowDate(date);
  const day = moscow.getUTCDate();
  return moscow.getUTCMonth() === 11 && day <= 24 ? day : 0;
}

function calendarKey(childId, date) {
  return `${childId}:${moscowDate(date).getUTCFullYear()}`;
}

export function readAdventState(raw) {
  let stored;
  try {
    stored = JSON.parse(raw);
  } catch {
    stored = null;
  }
  const opened = {};
  if (stored?.v === 2) {
    for (const [key, days] of Object.entries(stored.opened ?? {})) {
      if (Array.isArray(days)) opened[key] = days.filter((day) => Number.isInteger(day) && day >= 1 && day <= 24);
    }
  }
  return { v: 2, childId: parseSelection(raw), opened };
}

export function adventDays(state, childId, date) {
  return state.opened[calendarKey(childId, date)] ?? [];
}

export function openAdventDay(state, childId, day, date) {
  if (!Number.isInteger(day) || day < 1 || day > adventLimit(date)) return false;
  const key = calendarKey(childId, date);
  const opened = adventDays(state, childId, date);
  if (!opened.includes(day)) state.opened[key] = [...opened, day];
  return true;
}
