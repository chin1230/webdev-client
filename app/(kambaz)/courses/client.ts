import axios from "axios";
import type { Course } from "../store/coursesStore";
import type { CourseModule } from "../store/modulesStore";

const axiosWithCredentials = axios.create({
  withCredentials: true,
});

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const USERS_API = `${HTTP_SERVER}/api/users`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;

export const fetchAllCourses = async () => {
  const { data } = await axios.get<Course[]>(COURSES_API);
  return data;
};

export const findMyCourses = async () => {
  const { data } = await axiosWithCredentials.get<Course[]>(
    `${USERS_API}/current/courses`,
  );
  return data;
};

export const createCourse = async (course: Course) => {
  const { data } = await axiosWithCredentials.post<Course>(
    `${USERS_API}/current/courses`,
    course,
  );
  return data;
};

export const deleteCourse = async (courseId: string) => {
  const { data } = await axios.delete(`${COURSES_API}/${courseId}`);
  return data;
};

export const updateCourse = async (course: Course) => {
  const { data } = await axios.put<Course>(
    `${COURSES_API}/${course._id}`,
    course,
  );
  return data;
};

export const findModulesForCourse = async (courseId: string) => {
  const { data } = await axios.get<CourseModule[]>(
    `${COURSES_API}/${courseId}/modules`,
  );
  return data;
};

export const createModuleForCourse = async (
  courseId: string,
  module: { name: string; description?: string },
) => {
  const { data } = await axios.post<CourseModule>(
    `${COURSES_API}/${courseId}/modules`,
    module,
  );
  return data;
};

export const deleteModule = async (moduleId: string) => {
  const response = await axios.delete(`${MODULES_API}/${moduleId}`);
  return response.data;
};

export const updateModule = async (module: CourseModule) => {
  const { data } = await axios.put<CourseModule>(
    `${MODULES_API}/${module._id}`,
    {
      name: module.name,
      description: module.description,
      lessons: module.lessons,
    },
  );
  return data;
};