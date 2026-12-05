import axios from "axios";
import type { User } from "../account/AccountContext";
import { enrollIntoCourse, unenrollFromCourse } from "../enrollments/client";
export { enrollIntoCourse, unenrollFromCourse };
import type { Assignment } from "../store/assignmentsStore";
import type { Course } from "../store/coursesStore";
import type { CourseModule } from "../store/modulesStore";

const axiosWithCredentials = axios.create({
  withCredentials: true,
});

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const USERS_API = `${HTTP_SERVER}/api/users`;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;

export const fetchAllCourses = async () => {
  const { data } = await axios.get<Course[]>(COURSES_API);
  return data;
};

export const findCourseById = async (courseId: string) => {
  const { data } = await axios.get<Course | null>(`${COURSES_API}/${courseId}`);
  return data;
};

export const findMyCourses = async () => {
  const { data } = await axiosWithCredentials.get<Course[]>(`${USERS_API}/current/courses`);
  return data;
};

export const findUsersForCourse = async (courseId: string) => {
  const response = await axios.get<User[]>(`${COURSES_API}/${courseId}/users`);
  return response.data;
};

export const createCourse = async (course: unknown) => {
  const { data } = await axiosWithCredentials.post<Course>(COURSES_API, course);
  return data;
};

export const deleteCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.delete(`${COURSES_API}/${courseId}`);
  return data;
};

export const updateCourse = async (course: Course) => {
  const { data } = await axiosWithCredentials.put<{ matchedCount: number }>(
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

export const findAssignmentsForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get<Assignment[]>(
    `${COURSES_API}/${courseId}/assignments`,
  );
  return data;
};

export const createAssignment = async (
  courseId: string,
  assignment: Assignment,
) => {
  const { data } = await axiosWithCredentials.post<Assignment>(
    `${COURSES_API}/${courseId}/assignments`,
    assignment,
  );
  return data;
};

export const updateAssignment = async (assignment: Assignment) => {
  const { data } = await axiosWithCredentials.put<Assignment>(
    `${ASSIGNMENTS_API}/${assignment._id}`,
    assignment,
  );
  return data;
};

export const deleteAssignment = async (id: string) => {
  await axiosWithCredentials.delete(`${ASSIGNMENTS_API}/${id}`);
};

export type QuizDates = {
  availableFrom: string | null;
  dueDate: string | null;
  availableUntil: string | null;
};

export type AttemptSettings = {
  multipleAttempts: boolean;
  maxAttempts: number;
};

export const quizTypes = [
  "Graded Quiz",
  "Practice Quiz",
  "Graded Survey",
  "Ungraded Survey",
] as const;
export const assignmentGroups = ["Quizzes", "Exams", "Assignments", "Project"] as const;
export const answerPolicies = ["Never", "After submission", "After closing"] as const;
export type QuizOptions = {
  description: string;
  quizType: (typeof quizTypes)[number];
  assignmentGroup: (typeof assignmentGroups)[number];
  shuffleAnswers: boolean;
  timeLimit: number | null;
  showAnswers: (typeof answerPolicies)[number];
  accessCode: string;
  oneAtATime: boolean;
  webcamRequired: boolean;
  lockQuestions: boolean;
};

export type Quiz = QuizDates &
  AttemptSettings &
  Omit<QuizOptions, "accessCode"> & {
    accessCode?: string;
    requiresCode?: boolean;
    _id: string;
    course: string;
    title: string;
    published: boolean;
  };

export type QuizListItem = Quiz & {
  questionCount: number;
  totalPoints: number;
  latestScore?: QuizResult | null;
};

export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get<QuizListItem[]>(
    `${COURSES_API}/${courseId}/quizzes`,
  );
  return data;
};

export const createQuizForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.post<Quiz>(
    `${COURSES_API}/${courseId}/quizzes`,
  );
  return data;
};

export const updateQuizDetails = async (
  courseId: string,
  quizId: string,
  details: {
    title: string;
    dates: QuizDates;
    publish: boolean;
    attemptSettings?: AttemptSettings;
    options?: QuizOptions;
  },
) => {
  const { data } = await axiosWithCredentials.put<Quiz>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}`,
    details,
  );
  return data;
};

export const updateQuizTitle = async (courseId: string, quizId: string, title: string) => {
  const { data } = await axiosWithCredentials.put<Quiz>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}`,
    { title },
  );
  return data;
};

export const setQuizPublished = async (
  courseId: string,
  quizId: string,
  published: boolean,
) => {
  const { data } = await axiosWithCredentials.put<Quiz>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}/published`,
    { published },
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
  const { data } = await axios.put<{ matchedCount: number }>(
    `${MODULES_API}/${module._id}`,
    {
      name: module.name,
      description: module.description,
      lessons: module.lessons,
    },
  );
  return data;
};

export type TrueFalseQuestionInput = {
  title: string;
  prompt: string;
  points: number;
  correctAnswer: boolean;
};

export type TrueFalseQuestion = TrueFalseQuestionInput & {
  _id: string;
  quiz: string;
  type: "TRUE_FALSE";
};

export const createTrueFalseQuestion = async (
  courseId: string,
  quizId: string,
  question: TrueFalseQuestionInput,
) => {
  const { data } = await axiosWithCredentials.post<TrueFalseQuestion>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}/questions/true-false`,
    question,
  );
  return data;
};

export type MultipleChoiceQuestionInput = {
  title: string;
  prompt: string;
  points: number;
  choices: string[];
  correctIndex: number;
};

export type MultipleChoiceQuestion = {
  _id: string;
  quiz: string;
  type: "MULTIPLE_CHOICE";
  title: string;
  prompt: string;
  points: number;
  choices: { _id: string; text: string }[];
  correctAnswer: string;
};

export type FillInBlankQuestionInput = {
  title: string;
  prompt: string;
  points: number;
  acceptedAnswers: string[];
};

export type FillInBlankQuestion = FillInBlankQuestionInput & {
  _id: string;
  quiz: string;
  type: "FILL_IN_BLANK";
};

export type QuizQuestion = TrueFalseQuestion | MultipleChoiceQuestion | FillInBlankQuestion;

export const createMultipleChoiceQuestion = async (
  courseId: string,
  quizId: string,
  question: MultipleChoiceQuestionInput,
) => {
  const { data } = await axiosWithCredentials.post<MultipleChoiceQuestion>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}/questions/multiple-choice`,
    question,
  );
  return data;
};

export const createFillInBlankQuestion = async (
  courseId: string,
  quizId: string,
  question: FillInBlankQuestionInput,
) => {
  const { data } = await axiosWithCredentials.post<FillInBlankQuestion>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}/questions/fill-in-blank`,
    question,
  );
  return data;
};

export const findQuestionsForQuiz = async (courseId: string, quizId: string) => {
  const { data } = await axiosWithCredentials.get<QuizQuestion[]>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}/questions`,
  );
  return data;
};

type StudentQuestionField = "_id" | "type" | "title" | "prompt" | "points";

export type StudentQuizQuestion =
  | Pick<TrueFalseQuestion, StudentQuestionField>
  | Pick<FillInBlankQuestion, StudentQuestionField>
  | Pick<MultipleChoiceQuestion, StudentQuestionField | "choices">;

export type QuizAnswers = Record<string, boolean | string>;

export type QuizResult = {
  score: number;
  totalPoints: number;
};

export type StudentQuizResult = QuizResult & {
  correctByQuestion: Record<string, boolean> | null;
  submittedAt: string;
  answerKey?: Record<string, string> | null;
};

export type AttemptCounts = {
  attemptsUsed: number;
  attemptsAllowed: number;
};

export type QuizAvailabilityDates = Pick<
  Quiz,
  "published" | "availableFrom" | "availableUntil"
>;

export type StudentQuiz = AttemptCounts &
  QuizAvailabilityDates & {
    _id: string;
    title: string;
    questions: StudentQuizQuestion[];
    description: string;
    requiresCode: boolean;
    showAnswers: QuizOptions["showAnswers"];
    webcamRequired: boolean;
    timeLimit: number | null;
    oneAtATime: boolean;
    lockQuestions: boolean;
    draft: {
      id: string;
      cursor: number;
      revision: number;
      answers: QuizAnswers;
      expiresAt: number | null;
    } | null;
    latestAttempt: (StudentQuizResult & { answers: QuizAnswers }) | null;
  };

export const findQuizForStudent = async (
  courseId: string,
  quizId: string,
  retake = false,
  review = false,
) => {
  const { data } = await axiosWithCredentials.get<StudentQuiz>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}/take`,
    { params: { mode: retake ? "retake" : review ? "review" : undefined } },
  );
  return data;
};

type DraftUpdate = {
  draftId: string;
  revision: number;
  answers: QuizAnswers;
  cursor?: number;
};

export async function startAttempt(course: string, quiz: string, accessCode: string) {
  const { data } = await axiosWithCredentials.post<StudentQuiz>(
    `${COURSES_API}/${course}/quizzes/${quiz}/start`,
    { accessCode },
  );
  return data;
}

export async function saveProgress(course: string, quiz: string, changes: DraftUpdate) {
  const { data } = await axiosWithCredentials.post<{ revision: number; cursor: number }>(
    `${COURSES_API}/${course}/quizzes/${quiz}/progress`,
    changes,
  );
  return data;
}

export async function submitQuiz(course: string, quiz: string, changes: DraftUpdate) {
  const { data } = await axiosWithCredentials.post<StudentQuiz>(
    `${COURSES_API}/${course}/quizzes/${quiz}/submit`,
    changes,
  );
  return data;
}

export async function updateQuestion(
  course: string,
  quiz: string,
  id: string,
  input:
    | (TrueFalseQuestionInput & { type: "TRUE_FALSE" })
    | (MultipleChoiceQuestionInput & { type: "MULTIPLE_CHOICE" })
    | (FillInBlankQuestionInput & { type: "FILL_IN_BLANK" }),
) {
  const { data } = await axiosWithCredentials.put<QuizQuestion>(
    `${COURSES_API}/${course}/quizzes/${quiz}/questions/${id}`,
    input,
  );
  return data;
}

export async function changeEnrollment(courseId: string, enroll: boolean) {
  if (enroll) await enrollIntoCourse("current", courseId);
  else await unenrollFromCourse("current", courseId);
}

export const deleteQuizForCourse = async (courseId: string, quizId: string) => {
  await axiosWithCredentials.delete(`${COURSES_API}/${courseId}/quizzes/${quizId}`);
};

export type QuizPreviewResult = QuizResult & {
  answerKey?: Record<string, string> | null;
  correctByQuestion: Record<string, boolean>;
};

export const findQuizForPreview = async (courseId: string, quizId: string) => {
  const { data } = await axiosWithCredentials.get<StudentQuiz>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}/preview`,
  );
  return data;
};

export const submitQuizPreview = async (
  courseId: string,
  quizId: string,
  answers: QuizAnswers,
) => {
  const { data } = await axiosWithCredentials.post<QuizPreviewResult>(
    `${COURSES_API}/${courseId}/quizzes/${quizId}/preview`,
    { answers },
  );
  return data;
};