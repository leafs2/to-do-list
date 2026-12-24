// 執行：在專案根目錄執行 node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTodos, addTodo, validateTodoText, STORAGE_KEY } from '../storage.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
}

test('AC1：新增後重新讀取（模擬重新整理）資料仍存在', () => {
  const storage = fakeStorage();
  const r = addTodo('買牛奶', storage);
  assert.equal(r.ok, true);
  const todos = loadTodos(storage); // 重新整理後重新讀取
  assert.equal(todos.length, 1);
  assert.deepEqual(Object.keys(todos[0]).sort(), ['createdAt', 'done', 'id', 'text']);
  assert.equal(todos[0].text, '買牛奶');
  assert.equal(todos[0].done, false);
  assert.equal(typeof todos[0].id, 'string');
  assert.equal(typeof todos[0].createdAt, 'number');
  addTodo('倒垃圾', storage);
  assert.equal(loadTodos(storage).length, 2);
});

test('AC2：去除前後空白；空白內容拒絕新增', () => {
  const storage = fakeStorage();
  assert.equal(addTodo('  寫作業  ', storage).todo.text, '寫作業');
  for (const t of ['', '   ', '\n\t ']) {
    assert.equal(addTodo(t, storage).ok, false);
  }
  assert.equal(loadTodos(storage).length, 1);
});

test('AC3：超過 100 字拒絕，剛好 100 字可新增', () => {
  const storage = fakeStorage();
  assert.equal(addTodo('字'.repeat(100), storage).ok, true);
  assert.equal(addTodo('字'.repeat(101), storage).ok, false);
  assert.equal(addTodo(' ' + 'a'.repeat(100) + ' ', storage).ok, true); // 去空白後才計算
  assert.equal(validateTodoText('😀'.repeat(100)).ok, true); // emoji 算 1 字
  assert.equal(loadTodos(storage).length, 2);
});

test('AC4：無資料或 JSON 損毀時回傳空陣列且不拋錯', () => {
  assert.deepEqual(loadTodos(fakeStorage()), []);
  assert.deepEqual(loadTodos(fakeStorage({ [STORAGE_KEY]: '{壞掉的json' })), []);
  assert.deepEqual(loadTodos(fakeStorage({ [STORAGE_KEY]: '{"a":1}' })), []);
  assert.deepEqual(loadTodos(fakeStorage({ [STORAGE_KEY]: 'null' })), []);
  const throwing = { getItem() { throw new Error('denied'); } };
  assert.deepEqual(loadTodos(throwing), []);
});

test('損毀資料下仍可新增，並覆寫為正確格式', () => {
  const storage = fakeStorage({ [STORAGE_KEY]: 'oops' });
  assert.equal(addTodo('重新開始', storage).ok, true);
  assert.equal(loadTodos(storage).length, 1);
});
