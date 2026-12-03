import axios from "axios";
import type { User } from "./AccountContext";

type ProfileUser = User & {
  dob?: string;
};

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const USERS_API = `${HTTP_SERVER}/api/users`;

const axiosWithCredentials = axios.create({
  withCredentials: true,
});

export const signin = async (credentials: {
  username: string;
  password: string;
}) => {
  const response = await axiosWithCredentials.post<User>(
    `${USERS_API}/signin`,
    credentials,
  );
  return response.data;
};

export const signup = async (user: {
  role?: string;
  username: string;
  password: string;
}) => {
  const response = await axiosWithCredentials.post<User>(
    `${USERS_API}/signup`,
    user,
  );
  return response.data;
};

export const updateUser = async (
  user: Pick<ProfileUser, "_id"> & Partial<ProfileUser>,
) => {
  const { _id, ...changes } = user;

  const response = await axiosWithCredentials.put<ProfileUser>(
    `${USERS_API}/${encodeURIComponent(_id)}`,
    changes,
  );

  return response.data;
};

export const profile = async () => {
  const response = await axiosWithCredentials.get<ProfileUser>(
    `${USERS_API}/profile`,
  );
  return response.data;
};

export const signout = async () => {
  const response = await axiosWithCredentials.post(`${USERS_API}/signout`);
  return response.data;
};

export const findAllUsers = async () => {
  const response = await axiosWithCredentials.get<User[]>(USERS_API);
  return response.data;
};

export const findUsersByRole = async (role: string) => {
  const response = await axiosWithCredentials.get<User[]>(USERS_API, {
    params: { role },
  });
  return response.data;
};

export const findUsersByPartialName = async (name: string) => {
  const response = await axiosWithCredentials.get<User[]>(USERS_API, {
    params: { name },
  });
  return response.data;
};

export const findUserById = async (id: string) => {
  const response = await axiosWithCredentials.get<User>(
    `${USERS_API}/${encodeURIComponent(id)}`,
  );
  return response.data;
};

export const deleteUser = async (id: string) => {
  const response = await axiosWithCredentials.delete<User>(
    `${USERS_API}/${encodeURIComponent(id)}`,
  );
  return response.data;
};

export const createUser = async (
  user: Pick<
    User,
    "username" | "password" | "firstName" | "lastName" | "section" | "role"
  >,
) => {
  const response = await axiosWithCredentials.post<User>(USERS_API, user);
  return response.data;
};