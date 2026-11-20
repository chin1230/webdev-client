"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const API = `${HTTP_SERVER}/lab5/todos`;

export default function WorkingWithRemoteArrays() {
  const [todo, setTodo] = useState({
    id: "1",
    title: "NodeJS Assignment",
    completed: false,
    description: "Create a NodeJS server with ExpressJS",
  });

  const linkClass = "rounded bg-blue-600 px-3 py-1.5 text-sm text-white";
  const inputClass = "rounded border px-2 py-1";

  return (
    <section className="space-y-4">
      <h3>Working with Arrays</h3>

      <div>
        <h4>Retrieving Arrays</h4>
        <a id="wd-retrieve-todos" className={linkClass} href={API}>
          Get Todos
        </a>
      </div>

      <div>
        <h4>Retrieving an Item from an Array by ID</h4>
        <div className="flex items-center gap-2">
          <label htmlFor="wd-todo-id">Todo ID</label>
          <input
            id="wd-todo-id"
            type="number"
            className={`${inputClass} w-24`}
            value={todo.id}
            onChange={(e) => setTodo({ ...todo, id: e.target.value })}
          />
          <a
            id="wd-retrieve-todo-by-id"
            className={linkClass}
            href={todo.id ? `${API}/${todo.id}` : undefined}
          >
            Get Todo by ID
          </a>
        </div>
      </div>

      <div>
        <h4>Filtering Array Items</h4>
        <a
          id="wd-retrieve-completed-todos"
          className={linkClass}
          href={`${API}?completed=true`}
        >
          Get Completed Todos
        </a>
      </div>

      <div>
        <h4>Creating New Items in an Array</h4>
        <a id="wd-create-todo" className={linkClass} href={`${API}/create`}>
          Create Todo
        </a>
      </div>

      <div>
        <h4>Removing from an Array</h4>
        <a
          id="wd-remove-todo"
          className={linkClass}
          href={todo.id ? `${API}/${todo.id}/delete` : undefined}
        >
          Remove Todo with ID = {todo.id}
        </a>
      </div>

      <div className="space-y-3">
        <h4>Updating an Item in an Array</h4>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="wd-todo-title">Title</label>
          <input
            id="wd-todo-title"
            className={inputClass}
            value={todo.title}
            onChange={(e) => setTodo({ ...todo, title: e.target.value })}
          />
          <a
            id="wd-update-todo-title"
            className={linkClass}
            href={
              todo.id && todo.title
                ? `${API}/${todo.id}/title/${encodeURIComponent(todo.title)}`
                : undefined
            }
          >
            Update Todo
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="wd-todo-completed">Completed</label>
          <input
            id="wd-todo-completed"
            type="checkbox"
            checked={todo.completed}
            onChange={(e) => setTodo({ ...todo, completed: e.target.checked })}
          />
          <a
            id="wd-complete-todo"
            className={linkClass}
            href={
              todo.id
                ? `${API}/${todo.id}/completed/${todo.completed}`
                : undefined
            }
          >
            Complete Todo ID = {todo.id}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="wd-todo-description">Description</label>
          <input
            id="wd-todo-description"
            type="text"
            className={inputClass}
            value={todo.description}
            onChange={(e) => setTodo({ ...todo, description: e.target.value })}
          />
          <a
            id="wd-describe-todo"
            className={linkClass}
            href={
              todo.id && todo.description
                ? `${API}/${todo.id}/description/${encodeURIComponent(todo.description)}`
                : undefined
            }
          >
            Describe Todo ID = {todo.id}
          </a>
        </div>
      </div>
    </section>
  );
}