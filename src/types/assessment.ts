export type Role = "employer" | "candidate";

export type QuestionType = "radio" | "checkbox" | "text";

export interface EmployerUser {
  email: string;
  password: string;
  name: string;
}

export interface CandidateUser {
  email: string;
  password: string;
  name: string;
  assignedExamIds: string[];
}

export interface Question {
  id: string;
  setLabel: string;
  title: string;
  type: QuestionType;
  options: string[];
  correctAnswers: string[];
  answerGuide?: string;
  required: boolean;
  marks: number;
  negativeMarks: number;
}

export interface Exam {
  id: string;
  title: string;
  totalCandidates: number;
  totalSlots: number;
  questionSetCount: number;
  questionType: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  negativeMarking: boolean;
  createdAt: string;
  assignedCandidates: string[];
  questions: Question[];
}

export interface BehavioralIncident {
  id: string;
  type: "tab-switch" | "fullscreen-exit" | "offline";
  at: string;
  detail: string;
}

export interface Submission {
  id: string;
  examId: string;
  candidateEmail: string;
  submittedAt: string;
  autoSubmitted: boolean;
  answers: Record<string, string | string[]>;
  incidents: BehavioralIncident[];
}

export interface Database {
  employerUsers: EmployerUser[];
  candidateUsers: CandidateUser[];
  exams: Exam[];
  submissions: Submission[];
}

export interface UserSession {
  email: string;
  name: string;
}

export interface BasicInfoFormValues {
  title: string;
  totalCandidates: number;
  totalSlots: number;
  questionSetCount: number;
  questionType: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  negativeMarking: boolean;
}

export interface QuestionFormValues {
  setLabel: string;
  title: string;
  type: QuestionType;
  options: string[];
  correctAnswers: string[];
  answerGuide?: string;
  required: boolean;
  marks: number;
  negativeMarks: number;
}

export interface CreateExamInput extends BasicInfoFormValues {
  questions: Question[];
}

export interface EmployerExamCard extends Exam {
  submissionCount: number;
}

export interface CandidateExamCard extends Exam {
  submission?: Submission;
}

export interface EmployerCandidateSummary {
  email: string;
  name: string;
  submitted: boolean;
  submittedAt?: string;
  autoScore?: number;
  autoScoreTotal?: number;
  pendingManualReview?: number;
}

export interface EmployerCandidateAnswerDetail {
  questionId: string;
  title: string;
  type: QuestionType;
  submittedAnswer?: string | string[];
  correctAnswers: string[];
  earnedMarks: number;
  maxMarks: number;
  pendingManualReview: boolean;
  isCorrect?: boolean;
}

export interface EmployerCandidateSubmissionDetail {
  examId: string;
  examTitle: string;
  candidateEmail: string;
  candidateName: string;
  submittedAt: string;
  autoSubmitted: boolean;
  incidents: BehavioralIncident[];
  autoScore: number;
  autoScoreTotal: number;
  pendingManualReview: number;
  answers: EmployerCandidateAnswerDetail[];
}
