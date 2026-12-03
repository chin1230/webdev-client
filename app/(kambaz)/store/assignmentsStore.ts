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