import { useParams } from "react-router-dom";
import { useEffect } from "react";
import useTodoStore from "../store/todoStore";
import TodoCard from "../components/TodoCard";

export default function TodoDetail() {
  const { id } = useParams();
  const { todos, loadTodos } = useTodoStore();

  useEffect(() => {
    if (todos.length === 0) loadTodos();
  }, [todos, loadTodos]);

  const todo = todos.find((t) => t.id === Number(id));

  if (!todo) return <p className="text-center text-gray-500">Todo not found.</p>;

  return (
    <div className="flex justify-center items-center h-screen">
      <TodoCard todo={todo} isStandalone />
    </div>
  );
}
