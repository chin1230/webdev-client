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
  username: string;
  password: string;
}) => {
  const response = await axiosWithCredentials.post<User>(
    `${USERS_API}/signup`,
    user,
  );

  return response.data;
};

export const updateUser = async (user: ProfileUser) => {
  const response = await axiosWithCredentials.put<ProfileUser>(
    `${USERS_API}/${encodeURIComponent(user._id)}`,
    user,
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
  const response = await axiosWithCredentials.post(
    `${USERS_API}/signout`,
  );

  return response.data;
};