"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { FaPencilAlt, FaPlusCircle, FaTrash } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";
import * as client from "./client";

type EditableTodo = client.Todo & {
  editing?: boolean;
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    const message = error.response?.data?.message;

    if (typeof message === "string" && message.length > 0) {
      return message;
    }
  }

  return fallback;
}

export default function WorkingWithRemoteArraysAsynchronously() {
  const [todos, setTodos] = useState<EditableTodo[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    const loadTodos = async () => {
      try {
        const data = await client.fetchTodos();
        setTodos(data);
      } catch (error) {
        setError(getErrorMessage(error, "Could not load todos."));
      } finally {
        setBusy(false);
      }
    };

    loadTodos();
  }, []);

  const createNewTodo = async () => {
    setBusy(true);
    setError("");

    try {
      const updatedTodos = await client.createNewTodo();
      setTodos(updatedTodos);
    } catch (error) {
      setError(getErrorMessage(error, "Could not create a new todo."));
    } finally {
      setBusy(false);
    }
  };

  const postNewTodo = async () => {
    setBusy(true);
    setError("");

    try {
      const newTodo = await client.postNewTodo({
        title: "New Posted Todo",
        completed: false,
      });

      setTodos((current) => [...current, newTodo]);
    } catch (error) {
      setError(getErrorMessage(error, "Could not post a new todo."));
    } finally {
      setBusy(false);
    }
  };

  const removeTodo = async (todo: client.Todo) => {
    setBusy(true);
    setError("");

    try {
      const remainingTodos = await client.removeTodo(todo);
      setTodos(remainingTodos);
    } catch (error) {
      setError(getErrorMessage(error, `Could not remove "${todo.title}".`));
    } finally {
      setBusy(false);
    }
  };

  const deleteTodo = async (todo: client.Todo) => {
    setBusy(true);
    setError("");

    try {
      await client.deleteTodo(todo);
      setTodos((current) => current.filter((t) => t.id !== todo.id));
    } catch (error) {
      setError(getErrorMessage(error, `Could not delete "${todo.title}".`));
    } finally {
      setBusy(false);
    }
  };

  const editTodo = (id: number) => {
    setTodos((current) =>
      current.map((t) => (t.id === id ? { ...t, editing: true } : t))
    );
  };

  const updateTodo = async (todo: EditableTodo) => {
    setBusy(true);
    setError("");

    try {
      await client.updateTodo(todo);
      setTodos((current) =>
        current.map((t) => (t.id === todo.id ? todo : t))
      );
    } catch (error) {
      setError(getErrorMessage(error, `Could not update "${todo.title}".`));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-2">
      <div className="flex items-center gap-3">
        <h3>Working with Arrays Asynchronously</h3>

        <button
          type="button"
          id="wd-create-todo-async"
          aria-label="Create todo"
          title="Create todo"
          className="cursor-pointer text-green-600 disabled:opacity-50"
          disabled={busy}
          onClick={createNewTodo}
        >
          <FaPlusCircle />
        </button>

        <button
          type="button"
          id="wd-post-todo"
          aria-label="Post a new todo"
          title="Post a new todo"
          className="cursor-pointer text-blue-600 disabled:opacity-50"
          disabled={busy}
          onClick={postNewTodo}
        >
          <FaPlusCircle />
        </button>
      </div>

      {error && (
        <p
          id="wd-todo-error-message"
          role="alert"
          className="rounded bg-red-100 px-3 py-2 text-red-800"
        >
          {error}
        </p>
      )}

      <ul className="space-y-1">
        {todos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-3">
            <input
              type="checkbox"
              aria-label={`Mark ${todo.title} completed`}
              checked={todo.completed}
              disabled={busy}
              onChange={(e) =>
                updateTodo({ ...todo, completed: e.target.checked })
              }
            />

            {todo.editing ? (
              <input
                autoFocus
                aria-label="Edit todo title"
                className="rounded border px-2 py-1"
                defaultValue={todo.title}
                disabled={busy}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    updateTodo({
                      ...todo,
                      title: e.currentTarget.value,
                      editing: false,
                    });
                  }
                }}
              />
            ) : (
              <>
                <span className={todo.completed ? "line-through" : ""}>
                  {todo.title}
                </span>

                <button
                  type="button"
                  aria-label={`Edit ${todo.title}`}
                  title={`Edit ${todo.title}`}
                  className="cursor-pointer text-blue-600 disabled:opacity-50"
                  disabled={busy}
                  onClick={() => editTodo(todo.id)}
                >
                  <FaPencilAlt />
                </button>
              </>
            )}

            <button
              type="button"
              id={`wd-remove-todo-${todo.id}`}
              aria-label={`Remove ${todo.title}`}
              title={`Remove ${todo.title}`}
              className="cursor-pointer text-red-600 disabled:opacity-50"
              disabled={busy}
              onClick={() => removeTodo(todo)}
            >
              <FaTrash />
            </button>

            <button
              type="button"
              id={`wd-delete-todo-${todo.id}`}
              aria-label={`Delete ${todo.title}`}
              title={`Delete ${todo.title}`}
              className="cursor-pointer text-2xl text-red-600 disabled:opacity-50"
              disabled={busy}
              onClick={() => deleteTodo(todo)}
            >
              <TiDelete />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}