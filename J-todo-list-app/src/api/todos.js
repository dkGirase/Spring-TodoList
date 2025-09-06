const API_BASE = (import.meta.env.VITE_API_BASE || "http://localhost:8085") + "/api";
async function handleRes(res) {
  if (res.ok) return res.json();
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch(e){ body = { error: text } }
  const err = new Error(body.error || 'Request failed');
  err.status = res.status;
  err.body = body;
  throw err;
}

export async function fetchTodos() {
  const r = await fetch(`${API_BASE}/todos`);
  return handleRes(r);
}
export async function fetchTodo(id) {
  const r = await fetch(`${API_BASE}/todos/${id}`);
  return handleRes(r);
}
export async function createTodo(title) {
  const r = await fetch(`${API_BASE}/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  return handleRes(r);
}
export async function updateTodoTitle(id, title) {
  const r = await fetch(`${API_BASE}/todos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  return handleRes(r);
}
export async function deleteTodoApi(id) {
  const r = await fetch(`${API_BASE}/todos/${id}`, { method: "DELETE" });
  if (r.status === 204) return;
  return handleRes(r);
}
export async function addItemApi(todoId, name) {
  const r = await fetch(`${API_BASE}/todos/${todoId}/items`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name })
  });
  return handleRes(r);
}
export async function editItemApi(todoId, itemId, name) {
  const r = await fetch(`${API_BASE}/todos/${todoId}/items/${itemId}`, {
    method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name })
  });
  return handleRes(r);
}
export async function toggleItemApi(todoId, itemId) {
  const r = await fetch(`${API_BASE}/todos/${todoId}/items/${itemId}/toggle`, { method: "PATCH" });
  return handleRes(r);
}
export async function deleteItemApi(todoId, itemId) {
  const r = await fetch(`${API_BASE}/todos/${todoId}/items/${itemId}`, { method: "DELETE" });
  if (r.status === 204) return;
  return handleRes(r);
}
