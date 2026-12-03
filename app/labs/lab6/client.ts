import axios from "axios";

const api = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_HTTP_SERVER}/lab6`,
});

export type Todo = {
  _id: string;
  title: string;
  completed: boolean;
};

type ConnectionStatus = {
  connected: boolean;
  database: string | null;
};

export async function readStatus() {
  const { data } = await api.get<ConnectionStatus>("/status");
  return data;
}

export async function findTodos(completedOnly: boolean) {
  const { data } = await api.get<Todo[]>("/todos", {
    params: completedOnly ? { completed: true } : {},
  });

  return data;
}

export const todoUrl = (id: string) => {
  return api.getUri({
    url: `/todos/${encodeURIComponent(id)}`,
  });
};

export const createTodo = (title: string) => {
  return api.post("/todos", { title });
};

export const setCompleted = (id: string, completed: boolean) => {
  return api.put(`/todos/${encodeURIComponent(id)}`, {
    completed,
  });
};

export const deleteTodo = (id: string) => {
  return api.delete(`/todos/${encodeURIComponent(id)}`);
};