import {
  createContext,
  createElement,
  useContext,
  useState,
  type ReactNode,
} from "react";

type Todo = {
  id: string;
  title: string;
};

type TodosContextValue = {
  todos: Todo[];
  addTodo: (title: string) => void;
  updateTodo: (id: string, title: string) => void;
  deleteTodo: (id: string) => void;
};

const TodosContext = createContext<TodosContextValue | null>(null);

export function TodosProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);

  function addTodo(title: string) {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const todo = { id: crypto.randomUUID(), title: cleanTitle };
    setTodos((current) => [...current, todo]);
  }

  function updateTodo(id: string, title: string) {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, title: cleanTitle } : todo
      )
    );
  }

  function deleteTodo(id: string) {
    setTodos((current) => current.filter((todo) => todo.id !== id));
  }

  return createElement(
    TodosContext.Provider,
    { value: { todos, addTodo, updateTodo, deleteTodo } },
    children
  );
}

export function useTodos() {
  const context = useContext(TodosContext);

  if (!context) {
    throw new Error("useTodos must be used inside TodosProvider");
  }

  return context;
}