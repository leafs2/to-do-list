// 待辦資料存取模組（S-111）
//
// 資料以 JSON 陣列存在 localStorage，每筆待辦的結構：
//   {
//     id:        string   唯一識別碼
//     text:      string   待辦內容（已去除前後空白，1～100 字）
//     done:      boolean  是否完成，新增時為 false
//     createdAt: number   建立時間（毫秒時間戳，Date.now()）
//   }
//
// 注意：STORAGE_KEY 與欄位名稱為暫定，需團隊確認；Story 2 的切換與刪除會沿用。

export const STORAGE_KEY = 'todos';
export const MAX_LENGTH = 100;

function getStorage(storage) {
  return storage ?? globalThis.localStorage;
}

function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

// 以字元（code point）計算長度，中文、emoji 都算 1 字
function charLength(str) {
  return Array.from(str).length;
}

/**
 * 驗證待辦內容。
 * @returns {{ ok: true, value: string } | { ok: false, error: string }}
 */
export function validateTodoText(text) {
  if (typeof text !== 'string') {
    return { ok: false, error: '待辦內容必須是文字' };
  }
  const value = text.trim();
  if (value === '') {
    return { ok: false, error: '待辦內容不可為空白' };
  }
  if (charLength(value) > MAX_LENGTH) {
    return { ok: false, error: `待辦內容不可超過 ${MAX_LENGTH} 字` };
  }
  return { ok: true, value };
}

/**
 * 從 localStorage 讀取待辦清單。
 * 無資料、JSON 解析失敗或格式不是陣列時回傳空陣列，不拋出錯誤。
 * @returns {Array<{id: string, text: string, done: boolean, createdAt: number}>}
 */
export function loadTodos(storage) {
  try {
    const raw = getStorage(storage).getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/**
 * 將整份待辦清單寫回 localStorage（Story 2 的切換、刪除也可使用）。
 */
export function saveTodos(todos, storage) {
  getStorage(storage).setItem(STORAGE_KEY, JSON.stringify(todos));
}

/**
 * 新增一筆待辦：驗證 → 建立 → 寫入 localStorage。
 * @returns {{ ok: true, todo: object, todos: object[] } | { ok: false, error: string }}
 */
export function addTodo(text, storage) {
  const result = validateTodoText(text);
  if (!result.ok) return result;

  const todo = {
    id: createId(),
    text: result.value,
    done: false,
    createdAt: Date.now(),
  };
  const todos = [...loadTodos(storage), todo];
  try {
    saveTodos(todos, storage);
  } catch {
    return { ok: false, error: '儲存失敗，瀏覽器空間可能已滿' };
  }
  return { ok: true, todo, todos };
}
