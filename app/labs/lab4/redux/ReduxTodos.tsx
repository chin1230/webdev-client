import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addTodo,
  deleteTodo,
  updateTodo,
  type ReduxTodo,
} from "./todosReducer";
import type { RootState } from "./store";
import ReduxTodoForm from "./ReduxTodoForm";
import ReduxTodoItem from "./ReduxTodoItem";

export default function ReduxTodos() {
  const todos = useSelector((state: RootState) => state.todosReducer.todos);
  const dispatch = useDispatch();

  const [title, setTitle] = useState("Learn Mongo");
  const [editingId, setEditingId] = useState<string | null>(null);

  function resetForm() {
    setTitle("Learn Mongo");
    setEditingId(null);
  }

  function saveTodo() {
    if (editingId === null) {
      dispatch(addTodo(title));
    } else {
      dispatch(updateTodo({ id: editingId, title }));
    }

    resetForm();
  }

  function editTodo(todo: ReduxTodo) {
    setTitle(todo.title);
    setEditingId(todo.id);
  }

  function removeTodo(id: string) {
    dispatch(deleteTodo(id));

    if (editingId === id) {
      resetForm();
    }
  }

  return (
    <div id="wd-redux-todos">
      <h3>Redux Todo List</h3>

      <ReduxTodoForm
        title={title}
        isEditing={editingId !== null}
        onTitleChange={setTitle}
        onSave={saveTodo}
      />

      <ul className="m-0 max-w-lg list-none p-0">
        {todos.map((todo) => (
          <ReduxTodoItem
            key={todo.id}
            todo={todo}
            onEdit={editTodo}
            onDelete={removeTodo}
          />
        ))}
      </ul>
    </div>
  );
}