"use client";

import { create } from "zustand";
import assignmentsData from "../database/assignments.json";

export type Assignment = {
  _id: string;
  title: string;
  course: string;
  description: string;
  points: number;
  due: string;
  available: string;
  assignmentGroup?: string;
  displayGradeAs?: string;
  submissionType?: string;
  entryOptions?: string[];
  assignTo?: string;
  availableUntil?: string;
  notes?: string;
};

export const emptyAssignment: Assignment = {
  _id: "",
  title: "New Assignment",
  course: "",
  description: "",
  points: 100,
  due: "",
  available: "",
  assignmentGroup: "ASSIGNMENTS",
  displayGradeAs: "Points",
  submissionType: "PDF",
  entryOptions: [],
  assignTo: "everyone",
  availableUntil: "",
  notes: "",
};

type AssignmentsStore = {
  assignments: Assignment[];
  addAssignment: (assignment: Assignment) => void;
  updateAssignment: (assignment: Assignment) => void;
  deleteAssignment: (assignmentId: string) => void;
};

export const useAssignmentsStore = create<AssignmentsStore>((set) => ({
  assignments: assignmentsData.map((assignment) => ({
    ...emptyAssignment,
    ...assignment,
    entryOptions: [],
  })),

  addAssignment: (assignment) =>
    set((state) => ({
      assignments: [
        ...state.assignments,
        { ...emptyAssignment, ...assignment, _id: crypto.randomUUID() },
      ],
    })),

  updateAssignment: (assignment) =>
    set((state) => ({
      assignments: state.assignments.map((item) =>
        item._id === assignment._id ? assignment : item,
      ),
    })),

  deleteAssignment: (assignmentId) =>
    set((state) => ({
      assignments: state.assignments.filter(
        (item) => item._id !== assignmentId,
      ),
    })),
}));