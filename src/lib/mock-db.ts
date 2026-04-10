"use client";

import type {
  BasicInfoFormValues,
  CandidateUser,
  CreateExamInput,
  Database,
  EmployerUser,
  Exam,
  Question,
} from "@/types/assessment";
import { generateId } from "./utils";

const DB_KEY = "akij-assessment-platform-db-v2";

const employerUsers: EmployerUser[] = [
  {
    email: "hr@akij.com",
    password: "demo123",
    name: "Arif Hossain",
  },
];

const candidateUsers: CandidateUser[] = [
  {
    email: "sarah@candidate.com",
    password: "demo123",
    name: "Sarah Ahmed",
    assignedExamIds: ["exam-frontend-foundations", "exam-ui-systems"],
  },
  {
    email: "rahat@candidate.com",
    password: "demo123",
    name: "Rahat Karim",
    assignedExamIds: ["exam-frontend-foundations"],
  },
  {
    email: "mehedi@candidate.com",
    password: "demo123",
    name: "Mehedi Hasan",
    assignedExamIds: ["exam-ui-systems"],
  },
];

function buildSeedQuestions(): Record<string, Question[]> {
  return {
    "exam-frontend-foundations": [
      {
        id: "q-html",
        setLabel: "Set 1",
        title: "What is the Capital of Bangladesh?",
        type: "radio",
        options: ["Dhaka", "Chattogram", "Rajshahi", "Barishal"],
        correctAnswers: ["Dhaka"],
        required: true,
        marks: 1,
        negativeMarks: 0,
      },
      {
        id: "q-react",
        setLabel: "Set 1",
        title: "What is the Capital of Bangladesh?",
        type: "checkbox",
        options: ["Dhaka", "Chattogram", "Rajshahi", "Barishal"],
        correctAnswers: ["Dhaka", "Rajshahi"],
        answerGuide: undefined,
        required: true,
        marks: 1,
        negativeMarks: 0,
      },
      {
        id: "q-accessibility",
        setLabel: "Set 1",
        title: "Write a brief of your capital city",
        type: "text",
        options: [],
        correctAnswers: [],
        answerGuide:
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam eu turpis molestie, dictum est a, mattis tellus. Sed dignissim, metus nec fringilla accumsan, risus sem sollicitudin lacus, ut interdum tellus elit sed risus. Maecenas eget condimentum velit, sit amet feugiat lectus. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos.",
        required: true,
        marks: 5,
        negativeMarks: 0,
      },
    ],
    "exam-ui-systems": [
      {
        id: "q-design-systems",
        setLabel: "Set 1",
        title: "What is the strongest reason to build reusable UI primitives?",
        type: "radio",
        options: [
          "To reduce bundle size only",
          "To keep interaction and styling behavior consistent",
          "To avoid writing CSS entirely",
          "To replace product requirements",
        ],
        correctAnswers: ["To keep interaction and styling behavior consistent"],
        required: true,
        marks: 2,
        negativeMarks: 0.5,
      },
      {
        id: "q-tailwind",
        setLabel: "Set 1",
        title: "Write one rule you follow to keep Tailwind components readable.",
        type: "text",
        options: [],
        correctAnswers: [],
        answerGuide: "Grouping utilities by layout, spacing, typography, and state is a strong answer.",
        required: true,
        marks: 3,
        negativeMarks: 0,
      },
      {
        id: "q-state",
        setLabel: "Set 2",
        title: "Which concerns belong in a global store?",
        type: "checkbox",
        options: [
          "Authentication session",
          "Shared wizard draft state",
          "Every hover interaction",
          "Cross-route filters",
        ],
        correctAnswers: [
          "Authentication session",
          "Shared wizard draft state",
          "Cross-route filters",
        ],
        required: true,
        marks: 4,
        negativeMarks: 1,
      },
    ],
  };
}

function seedExams(): Exam[] {
  const questions = buildSeedQuestions();

  return [
    {
      id: "exam-frontend-foundations",
      title: "Psychometric Test for Management Trainee Officer",
      totalCandidates: 10000,
      totalSlots: 3,
      questionSetCount: 3,
      questionType: "MCQ",
      startTime: new Date(Date.now() + 1000 * 60 * 60 * 4).toISOString(),
      endTime: new Date(Date.now() + 1000 * 60 * 60 * 8).toISOString(),
      durationMinutes: 30,
      negativeMarking: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      assignedCandidates: ["sarah@candidate.com", "rahat@candidate.com"],
      questions: questions["exam-frontend-foundations"],
    },
    {
      id: "exam-ui-systems",
      title: "Psychometric Test for Management Trainee Officer",
      totalCandidates: 10000,
      totalSlots: 3,
      questionSetCount: 3,
      questionType: "MCQ",
      startTime: new Date(Date.now() + 1000 * 60 * 60 * 26).toISOString(),
      endTime: new Date(Date.now() + 1000 * 60 * 60 * 30).toISOString(),
      durationMinutes: 30,
      negativeMarking: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
      assignedCandidates: ["sarah@candidate.com", "mehedi@candidate.com"],
      questions: questions["exam-frontend-foundations"],
    },
    {
      id: "exam-psychometric-draft",
      title: "Psychometric Test for Management Trainee Officer",
      totalCandidates: 0,
      totalSlots: 0,
      questionSetCount: 0,
      questionType: "MCQ",
      startTime: new Date(Date.now() + 1000 * 60 * 60 * 36).toISOString(),
      endTime: new Date(Date.now() + 1000 * 60 * 60 * 38).toISOString(),
      durationMinutes: 30,
      negativeMarking: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
      assignedCandidates: [],
      questions: [],
    },
    {
      id: "exam-psychometric-4",
      title: "Psychometric Test for Management Trainee Officer",
      totalCandidates: 10000,
      totalSlots: 3,
      questionSetCount: 3,
      questionType: "MCQ",
      startTime: new Date(Date.now() + 1000 * 60 * 60 * 40).toISOString(),
      endTime: new Date(Date.now() + 1000 * 60 * 60 * 44).toISOString(),
      durationMinutes: 30,
      negativeMarking: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
      assignedCandidates: ["rahat@candidate.com", "mehedi@candidate.com"],
      questions: questions["exam-frontend-foundations"],
    },
  ];
}

function buildSeedDatabase(): Database {
  return {
    employerUsers,
    candidateUsers,
    exams: seedExams(),
    submissions: [],
  };
}

function requireBrowserStorage() {
  if (typeof window === "undefined") {
    throw new Error("Browser storage is not available during server rendering.");
  }

  return window.localStorage;
}

export function readDatabase(): Database {
  const storage = requireBrowserStorage();
  const existing = storage.getItem(DB_KEY);

  if (!existing) {
    const seeded = buildSeedDatabase();
    storage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }

  return JSON.parse(existing) as Database;
}

export function writeDatabase(data: Database) {
  const storage = requireBrowserStorage();
  storage.setItem(DB_KEY, JSON.stringify(data));
}

export function resetDatabase() {
  writeDatabase(buildSeedDatabase());
}

export function buildExamFromInput(input: CreateExamInput): Exam {
  const db = readDatabase();
  const assignedCandidates = db.candidateUsers
    .slice(0, input.totalCandidates)
    .map((candidate) => candidate.email);

  return {
    id: generateId("exam"),
    title: input.title,
    totalCandidates: input.totalCandidates,
    totalSlots: input.totalSlots,
    questionSetCount: input.questionSetCount,
    questionType: input.questionType,
    startTime: input.startTime,
    endTime: input.endTime,
    durationMinutes: input.durationMinutes,
    negativeMarking: input.negativeMarking,
    createdAt: new Date().toISOString(),
    assignedCandidates,
    questions: input.questions,
  };
}

export function buildBasicInfoDefaults(): BasicInfoFormValues {
  const start = new Date(Date.now() + 1000 * 60 * 60 * 12);
  const end = new Date(start.getTime() + 1000 * 60 * 60 * 2);

  return {
    title: "",
    totalCandidates: 10000,
    totalSlots: 3,
    questionSetCount: 2,
    questionType: "MCQ",
    startTime: start.toISOString().slice(0, 16),
    endTime: end.toISOString().slice(0, 16),
    durationMinutes: 30,
    negativeMarking: false,
  };
}
