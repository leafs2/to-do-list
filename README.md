# 待辦清單網站（Todo List）

一個簡單的待辦清單網站：新增待辦、標記完成、刪除、篩選，資料存在瀏覽器裡，重新整理也不會消失。

## 技術

- 純前端：HTML、CSS、JavaScript，不需要安裝套件
- 待辦資料存在瀏覽器的 localStorage
- 不需要登入

## 本機執行

用 VS Code 的 Live Server 打開 `index.html`，或執行：

```bash
python3 -m http.server 8000
```

再打開 http://localhost:8000

## 團隊

| 成員 | 角色 | 負責 |
|---|---|---|
| 念慈 | Leader、前端 | 頁面與互動 |
| 沛鑫 | 後端 | 資料格式、資料存取 |

## 資料格式（S-111，暫定，待確認）

待辦清單以 JSON 陣列存在 localStorage 的 `todos` key，每筆待辦：

| 欄位 | 型別 | 說明 |
|---|---|---|
| `id` | string | 唯一識別碼（`crypto.randomUUID()`） |
| `text` | string | 待辦內容，已去除前後空白，1～100 字 |
| `done` | boolean | 是否完成，新增時為 `false` |
| `createdAt` | number | 建立時間（毫秒時間戳） |

資料存取模組為 `storage.js`（ES module）：`loadTodos()`、`addTodo(text)`、`validateTodoText(text)`、`saveTodos(todos)`。

## 測試

```bash
node --test
```
