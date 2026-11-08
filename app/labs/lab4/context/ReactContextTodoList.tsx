import { useState, type FormEvent } from "react";
import { useTodos } from "./todosContext";

export default function ReactContextTodoList() {
  const { todos, addTodo, updateTodo, deleteTodo } = useTodos();
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  function clearForm() {
    setTitle("");
    setEditingId(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;

    if (editingId === null) {
      addTodo(title);
    } else {
      updateTodo(editingId, title);
    }

    clearForm();
  }

  return (
    <div id="wd-context-todo-list" className="mt-4 max-w-lg">
      <h3>React Context Todo List</h3>

      <form onSubmit={handleSubmit} className="mb-3">
        <label htmlFor="wd-context-todo-title" className="block">
          {editingId === null ? "New todo" : "Edit title"}
        </label>

        <input
          id="wd-context-todo-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="me-2 rounded border border-neutral-300 px-3 py-1.5"
        />

        <button
          type="submit"
          disabled={!title.trim()}
          className="rounded bg-blue-600 px-3 py-1.5 text-white disabled:opacity-50"
        >
          {editingId === null ? "Add" : "Save"}
        </button>

        {editingId !== null && (
          <button type="button" onClick={clearForm} className="ms-2">
            Cancel
          </button>
        )}
      </form>

      <ul className="m-0 list-none p-0">
        {todos.map((todo) => (
          <li
            key={todo.id}
            className="mb-2 flex items-center gap-2 rounded border p-2"
          >
            <span className="flex-1">{todo.title}</span>

            <button
              type="button"
              onClick={() => {
                setEditingId(todo.id);
                setTitle(todo.title);
              }}
              className="rounded bg-blue-600 px-2 py-1 text-white"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => {
                deleteTodo(todo.id);
                if (editingId === todo.id) clearForm();
              }}
              className="rounded bg-red-600 px-2 py-1 text-white"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}