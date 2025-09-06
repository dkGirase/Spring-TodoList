import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useTodoStore from "../store/todoStore";
import TodoItem from "./TodoItem";
import { Input } from "@/components/ui/input";
import { ExternalLink, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import ConfirmDeleteDialog from "./ConfirmDeleteDialog";

export default function TodoCard({ todo, isStandalone = false }) {
  const navigate = useNavigate();
  const [itemInput, setItemInput] = useState("");
  const [itemError, setItemError] = useState("");
  const [showItems, setShowItems] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [titleError, setTitleError] = useState("");

  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const { editTodoTitle, addItem, deleteItem, toggleItem, editItem, deleteTodo } = useTodoStore();

  const handleEditTitleUpdate = () => {
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setTitleError("Title cannot be empty.");
      return;
    }

    const isDuplicate = useTodoStore
      .getState()
      .todos.some((t) => t.id !== todo.id && t.title.toLowerCase() === trimmed.toLowerCase());

    if (isDuplicate) {
      setTitleError("Todo with this title already exists.");
      return;
    }

    setTitleError("");
    if (trimmed !== todo.title) {
      editTodoTitle(todo.id, trimmed);
    }
    setEditing(false);
  };

  useEffect(() => {
  const items = todo.items ?? []; // fallback to []
  if (items.length > 0) {
    const allComplete = items.every((item) => item.checked);
    if (allComplete) {
      toast.success(`Yay! All items in "${todo.title}" are marked as complete.`);
    }
  }
}, [(todo.items ?? []).map((i) => i.checked).join(",")]);




  const handleAddItem = async (e) => {
    if (e.key === "Enter" && itemInput.trim() !== "") {
      const items = todo.items ?? [];
      const isDuplicate = items.some(
        (i) => i.name.toLowerCase() === itemInput.trim().toLowerCase()
      );

      if (isDuplicate) {
        setItemError("Item with this name already exists.");
        return;
      }

      const ok = await addItem(todo.id, itemInput.trim());
      if (!ok) {
        setItemError("Item exists or server error.");
        return;
      }
      setItemInput("");
    }
  };

  const handleDeleteTodo = () => {
    const items = todo.items ?? [];
    const allComplete = items.every((item) => item.checked);
    if (allComplete) {
      deleteTodo(todo.id);
    } else {
      setShowConfirmDelete(true);
    }
  };

  const confirmDelete = () => {
    deleteTodo(todo.id);
  };

  const itemsArray = todo.items ?? [];

  return (
    <>
      <div className="bg-white shadow p-4 rounded-xl w-72 max-w-[300px] max-h-[420px] overflow-hidden border">
        {/* Title Section */}
        <div className="flex flex-col w-full">
          <div className="flex justify-between items-center">
            {editing ? (
              <div className="flex flex-col w-full">
                <Input
                  value={editTitle}
                  onChange={(e) => {
                    setEditTitle(e.target.value);
                    if (titleError) setTitleError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleEditTitleUpdate();
                    if (e.key === "Escape") {
                      setEditing(false);
                      setTitleError("");
                    }
                  }}
                  className="text-md font-bold truncate"
                  autoFocus
                />
                {titleError && <p className="text-red-500 text-xs mt-1">{titleError}</p>}
              </div>
            ) : (
              <h2 className="font-bold text-md truncate">{todo.title}</h2>
            )}

            {!isStandalone && (
              <div className="flex items-center gap-2">
                <Pencil
                  onClick={() => {
                    setEditTitle(todo.title);
                    setEditing(true);
                  }}
                  className="w-4 h-4 text-blue-600 cursor-pointer"
                  title="Edit title"
                />
                <button
                  onClick={() => window.open(`/todo/${todo.id}`, "_blank")}
                  title="Open in new tab"
                >
                  <ExternalLink className="w-4 h-4 text-blue-500" />
                </button>
                <button onClick={handleDeleteTodo} title="Delete this todo">
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Add Item Input */}
        <Input
          placeholder={isStandalone ? "Adding items is disabled in new tab" : "Add item..."}
          value={itemInput}
          onChange={(e) => {
            setItemInput(e.target.value);
            if (itemError) setItemError("");
          }}
          onKeyDown={handleAddItem}
          className="mt-2"
          disabled={isStandalone} // ✅ disable input in new tab
        />
        {itemError && <p className="text-red-500 text-xs mt-1">{itemError}</p>}


        {/* Items List */}
        <div className="mt-2 max-h-40 overflow-y-auto space-y-2 border rounded p-2 bg-gray-50">
          {itemsArray.length === 0 ? (
            <p className="text-gray-400 text-sm text-center">No items</p>
          ) : (
            itemsArray.map((item, index) => (
              <TodoItem
                key={item.id ?? `fallback-${index}`}
                item={item}
                allItems={itemsArray}
                onEdit={isStandalone ? undefined : (newName) => editItem(todo.id, item.id, newName)}
                onDelete={isStandalone ? undefined : () => {
                  if (!item.checked) deleteItem(todo.id, item.id);
                  else alert("Can't delete a checked item.");
                }}
                onToggle={isStandalone ? undefined : () => toggleItem(todo.id, item.id)}
                hideControls={isStandalone} // optional prop to hide checkbox/edit/delete in TodoItem
              />
            ))
          )}
        </div>

      </div>

      <ConfirmDeleteDialog
        open={showConfirmDelete}
        onClose={() => setShowConfirmDelete(false)}
        onConfirm={confirmDelete}
        title={todo.title}
      />
    </>
  );
}
