import { create } from "zustand";
import * as api from "../api/todos";

const useTodoStore = create((set, get) => ({
  todos: [],
  loadTodos: async () => {
    try {
      const todos = await api.fetchTodos();
      set({ todos });
    } catch (e) {
      console.error("Load todos failed", e);
    }
  },

  addTodo: async (title) => {
    try {
      const created = await api.createTodo(title);
      set(state => ({ todos: [...state.todos, created] }));
      return true;
    } catch (e) {
      // backend returns 400 for dup/empty -> show message in caller
      console.error(e);
      return false;
    }
  },

  deleteTodo: async (id) => {
    try {
      await api.deleteTodoApi(id);
      set(state => ({ todos: state.todos.filter(t => t.id !== id) }));
    } catch (e) { console.error(e); }
  },

addItem: async (todoId, itemName) => {
  try {
    const item = await api.addItemApi(todoId, itemName);
    set(state => ({
      todos: state.todos.map(t => 
        t.id === todoId 
          ? { ...t, items: [...(t.items ?? []), item] } // ✅ fallback to empty array
          : t
      )
    }));
    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
},


  toggleItem: async (todoId, itemId) => {
    try {
      const updated = await api.toggleItemApi(todoId, itemId);
      set(state => ({
        todos: state.todos.map(t => t.id === todoId ? { ...t, items: t.items.map(i => i.id === itemId ? updated : i) } : t)
      }));
    } catch (e) { console.error(e); }
  },

  deleteItem: async (todoId, itemId) => {
    try {
      await api.deleteItemApi(todoId, itemId);
      set(state => ({
        todos: state.todos.map(t => t.id === todoId ? { ...t, items: t.items.filter(i => i.id !== itemId) } : t)
      }));
    } catch (e) { console.error(e); }
  },

  editItem: async (todoId, itemId, newName) => {
    try {
      const updated = await api.editItemApi(todoId, itemId, newName);
      set(state => ({
        todos: state.todos.map(t => t.id === todoId ? { ...t, items: t.items.map(i => i.id === itemId ? updated : i) } : t)
      }));
      return true;
    } catch (e) { console.error(e); return false; }
  },

  editTodoTitle: async (todoId, newTitle) => {
    try {
      const updated = await api.updateTodoTitle(todoId, newTitle);
      set(state => ({ todos: state.todos.map(t => t.id === todoId ? updated : t) }));
      return true;
    } catch (e) { console.error(e); return false; }
  },

  getTodoById: (id) => get().todos.find(t => String(t.id) === String(id)),
}));

export default useTodoStore;
