"use client";

import { useEffect, useState, type FormEvent } from "react";
import * as client from "./client";

export default function Todos() {
  const [todos, setTodos] = useState<client.Todo[]>([]);
  const [title, setTitle] = useState("");
  const [query, setQuery] = useState({ completedOnly: false });
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    client.findTodos(query.completedOnly)
      .then((rows) => {
        if (active) {
          setTodos(rows);
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not load todos. Click Find all to retry.");
        }
      })
      .finally(() => {
        if (active) {
          setBusy(false);
        }
      });

    return () => {
      active = false;
    };
  }, [query]);

  function refresh(completedOnly: boolean) {
    setBusy(true);
    setError("");
    setQuery({ completedOnly });
  }

  async function saveChange(
    action: () => Promise<unknown>,
    completedOnly = query.completedOnly,
  ) {
    setBusy(true);
    setError("");

    try {
      await action();
      refresh(completedOnly);
    } catch {
      setError("Could not save this change. Click Find all to reload.");
      setBusy(false);
    }
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim() || busy) return;

    void saveChange(async () => {
      await client.createTodo(title.trim());
      setTitle("");
    }, false);
  }

  const buttonClass = "rounded border px-3 py-1 disabled:opacity-50";

  return (
    <section id="wd-lab6-todos" className="my-4">
      <h2 className="text-xl font-semibold">
        Lab 6 todos (Mongoose CRUD)
      </h2>

      <fieldset disabled={busy} className="mt-2 space-y-3">
        <div className="flex gap-2">
          <button
            type="button"
            className={buttonClass}
            aria-pressed={!query.completedOnly}
            onClick={() => refresh(false)}
          >
            Find all
          </button>

          <button
            type="button"
            className={buttonClass}
            aria-pressed={query.completedOnly}
            onClick={() => refresh(true)}
          >
            Find completed
          </button>
        </div>

        <form onSubmit={create} className="flex gap-2">
          <input
            aria-label="Todo title"
            placeholder="Todo title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="rounded border px-2 py-1"
          />

          <button
            type="submit"
            className={buttonClass}
            disabled={!title.trim()}
          >
            Create
          </button>
        </form>

        {!busy && !error && todos.length === 0 && (
          <p>
            {query.completedOnly
              ? "No completed todos."
              : "No todos yet."}
          </p>
        )}

        <ul className="space-y-2">
          {todos.map((todo) => (
            <li
              key={todo._id}
              className="flex flex-wrap items-center gap-3"
            >
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => {
                    void saveChange(() =>
                      client.setCompleted(todo._id, !todo.completed),
                    );
                  }}
                />

                <span className={todo.completed ? "line-through" : ""}>
                  {todo.title}
                </span>
              </label>

              <a
                href={client.todoUrl(todo._id)}
                target="_blank"
                rel="noreferrer"
                className="text-blue-700 underline"
              >
                Find by ID
              </a>

              <button
                type="button"
                className={buttonClass}
                onClick={() => {
                  void saveChange(() => client.deleteTodo(todo._id));
                }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      {busy && <p role="status">Loading...</p>}

      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}