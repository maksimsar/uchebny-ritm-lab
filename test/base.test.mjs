import test from 'node:test';
import assert from 'node:assert/strict';
import { overview, parseSelection, STORAGE_KEY } from '../app/model.mjs';

const done = (childId = 'anya', subject = 'Математика', score = 80) => (
  { childId, subject, score, status: 'done' }
);

test('BASE-01: в сводке только задания выбранного ребёнка', () => {
  assert.equal(overview([done(), done('misha')], 'anya').completed, 1);
});

test('BASE-02: средний балл округляется до ближайшего целого', () => {
  assert.equal(overview([done(), done('anya', 'Русский язык', 89)], 'anya').average, 85);
});

test('BASE-03: запланированное задание не появляется в разбивке', () => {
  const planned = { ...done('anya', 'Русский язык', 20), status: 'planned' };
  assert.deepEqual(overview([done(), planned], 'anya').subjects, [
    { name: 'Математика', completed: 1, average: 80 },
  ]);
});

test('BASE-04: у пустой сводки нет среднего балла', () => {
  assert.deepEqual(overview([], 'vika'), { completed: 0, average: null, subjects: [] });
});

test('BASE-05: после обновления можно прочитать старый выбор профиля', () => {
  assert.equal(STORAGE_KEY, 'study-rhythm');
  assert.equal(parseSelection('{"v":1,"childId":"misha"}'), 'misha');
  assert.equal(parseSelection('{'), 'anya');
  assert.equal(parseSelection('{"v":1,"childId":"unknown"}'), 'anya');
});

test('BASE-06: просмотр задания не увеличивает учебный прогресс', () => {
  const viewed = { ...done(), status: 'viewed' };
  assert.equal(overview([done(), viewed], 'anya').completed, 1);
});
