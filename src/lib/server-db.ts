import type {
  BasicInfoFormValues,
  CandidateExamCard,
  CandidateUser,
  CreateExamInput,
  EmployerCandidateSubmissionDetail,
  EmployerCandidateSummary,
  EmployerExamCard,
  EmployerUser,
  Exam,
  Question,
  Submission,
  UserSession,
} from "@/types/assessment";
import { generateId } from "./utils";
import {
  buildInFilter,
  deleteRows,
  insertRows,
  selectRows,
  updateRows,
} from "./supabase-rest";

type EmployerUserRow = EmployerUser;
type CandidateUserRow = Omit<CandidateUser, "assignedExamIds">;

type ExamRow = {
  id: string;
  title: string;
  total_candidates: number;
  total_slots: number;
  question_set_count: number;
  question_type: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  negative_marking: boolean;
  created_at: string;
};

type QuestionRow = {
  id: string;
  exam_id: string;
  set_label: string;
  title: string;
  type: Question["type"];
  options: string[];
  correct_answers: string[];
  answer_guide: string | null;
  required: boolean;
  marks: number;
  negative_marks: number;
  sort_order: number;
};

type ExamAssignmentRow = {
  exam_id: string;
  candidate_email: string;
  assigned_at?: string;
};

type SubmissionRow = {
  id: string;
  exam_id: string;
  candidate_email: string;
  submitted_at: string;
  auto_submitted: boolean;
};

type SubmissionAnswerRow = {
  submission_id: string;
  question_id: string;
  answer: string | string[];
};

type BehavioralIncidentRow = {
  id: string;
  submission_id: string;
  type: Submission["incidents"][number]["type"];
  at: string;
  detail: string;
};

const employerUserSeeds: EmployerUserRow[] = [
  {
    email: "hr@akij.com",
    password: "demo123",
    name: "Arif Hossain",
  },
];

const candidateUserSeeds: CandidateUserRow[] = [
  {
    email: "sarah@candidate.com",
    password: "demo123",
    name: "Sarah Ahmed",
  },
  {
    email: "rahat@candidate.com",
    password: "demo123",
    name: "Rahat Karim",
  },
  {
    email: "mehedi@candidate.com",
    password: "demo123",
    name: "Mehedi Hasan",
  },
];

let seedPromise: Promise<void> | null = null;

function mapQuestionRow(row: QuestionRow): Question {
  return {
    id: row.id,
    setLabel: row.set_label,
    title: row.title,
    type: row.type,
    options: row.options ?? [],
    correctAnswers: row.correct_answers ?? [],
    answerGuide: row.answer_guide ?? undefined,
    required: row.required,
    marks: row.marks,
    negativeMarks: row.negative_marks,
  };
}

function mapExamRow(
  row: ExamRow,
  questions: QuestionRow[],
  assignments: ExamAssignmentRow[],
): Exam {
  return {
    id: row.id,
    title: row.title,
    totalCandidates: row.total_candidates,
    totalSlots: row.total_slots,
    questionSetCount: row.question_set_count,
    questionType: row.question_type,
    startTime: row.start_time,
    endTime: row.end_time,
    durationMinutes: row.duration_minutes,
    negativeMarking: row.negative_marking,
    createdAt: row.created_at,
    assignedCandidates: assignments
      .filter((assignment) => assignment.exam_id === row.id)
      .map((assignment) => assignment.candidate_email),
    questions: questions
      .filter((question) => question.exam_id === row.id)
      .sort((left, right) => left.sort_order - right.sort_order)
      .map(mapQuestionRow),
  };
}

function mapSubmissionRow(
  row: SubmissionRow,
  answers: SubmissionAnswerRow[],
  incidents: BehavioralIncidentRow[],
): Submission {
  return {
    id: row.id,
    examId: row.exam_id,
    candidateEmail: row.candidate_email,
    submittedAt: row.submitted_at,
    autoSubmitted: row.auto_submitted,
    answers: Object.fromEntries(
      answers
        .filter((answer) => answer.submission_id === row.id)
        .map((answer) => [answer.question_id, answer.answer]),
    ),
    incidents: incidents
      .filter((incident) => incident.submission_id === row.id)
      .map((incident) => ({
        id: incident.id,
        type: incident.type,
        at: incident.at,
        detail: incident.detail,
      }))
      .sort((left, right) => left.at.localeCompare(right.at)),
  };
}

async function ensureSeedUsers() {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    const existingEmployer = await selectRows<Pick<EmployerUserRow, "email">>("employer_users", {
      select: "email",
      limit: 1,
    });

    if (existingEmployer.length === 0) {
      await insertRows("employer_users", employerUserSeeds, {
        onConflict: "email",
        upsert: true,
      });
    }

    const existingCandidates = await selectRows<Pick<CandidateUserRow, "email">>(
      "candidate_users",
      {
        select: "email",
        limit: 1,
      },
    );

    if (existingCandidates.length === 0) {
      await insertRows("candidate_users", candidateUserSeeds, {
        onConflict: "email",
        upsert: true,
      });
    }
  })().catch((error) => {
    seedPromise = null;
    throw error;
  });

  return seedPromise;
}

async function fetchExamRows(examIds?: string[]) {
  if (examIds && examIds.length === 0) {
    return [];
  }

  return selectRows<ExamRow>("exams", {
    select:
      "id,title,total_candidates,total_slots,question_set_count,question_type,start_time,end_time,duration_minutes,negative_marking,created_at",
    order: "created_at.desc",
    id: examIds ? buildInFilter(examIds) : undefined,
  });
}

async function fetchQuestionRows(examIds?: string[]) {
  if (examIds && examIds.length === 0) {
    return [];
  }

  return selectRows<QuestionRow>("questions", {
    select:
      "id,exam_id,set_label,title,type,options,correct_answers,answer_guide,required,marks,negative_marks,sort_order",
    order: "sort_order.asc",
    exam_id: examIds ? buildInFilter(examIds) : undefined,
  });
}

async function fetchAssignmentRows(input: { examIds?: string[]; candidateEmail?: string }) {
  if (input.examIds && input.examIds.length === 0) {
    return [];
  }

  return selectRows<ExamAssignmentRow>("exam_assignments", {
    select: "exam_id,candidate_email,assigned_at",
    exam_id: input.examIds ? buildInFilter(input.examIds) : undefined,
    candidate_email: input.candidateEmail ? `eq.${input.candidateEmail}` : undefined,
  });
}

async function fetchSubmissionRows(input: { examIds?: string[]; candidateEmail?: string }) {
  if (input.examIds && input.examIds.length === 0) {
    return [];
  }

  return selectRows<SubmissionRow>("submissions", {
    select: "id,exam_id,candidate_email,submitted_at,auto_submitted",
    exam_id: input.examIds ? buildInFilter(input.examIds) : undefined,
    candidate_email: input.candidateEmail ? `eq.${input.candidateEmail}` : undefined,
    order: "submitted_at.desc",
  });
}

async function fetchSubmissionAnswerRows(submissionIds?: string[]) {
  if (submissionIds && submissionIds.length === 0) {
    return [];
  }

  return selectRows<SubmissionAnswerRow>("submission_answers", {
    select: "submission_id,question_id,answer",
    submission_id: submissionIds ? buildInFilter(submissionIds) : undefined,
  });
}

async function fetchIncidentRows(submissionIds?: string[]) {
  if (submissionIds && submissionIds.length === 0) {
    return [];
  }

  return selectRows<BehavioralIncidentRow>("behavioral_incidents", {
    select: "id,submission_id,type,at,detail",
    submission_id: submissionIds ? buildInFilter(submissionIds) : undefined,
    order: "at.asc",
  });
}

async function fetchCandidateUser(email: string) {
  await ensureSeedUsers();
  const rows = await selectRows<CandidateUserRow>("candidate_users", {
    select: "email,password,name",
    email: `eq.${email}`,
    limit: 1,
  });

  return rows[0];
}

async function fetchCandidateUsers(emails?: string[]) {
  await ensureSeedUsers();

  if (emails && emails.length === 0) {
    return [];
  }

  return selectRows<CandidateUserRow>("candidate_users", {
    select: "email,password,name",
    order: "email.asc",
    email: emails ? buildInFilter(emails) : undefined,
  });
}

async function fetchEmployerUser(email: string) {
  await ensureSeedUsers();
  const rows = await selectRows<EmployerUserRow>("employer_users", {
    select: "email,password,name",
    email: `eq.${email}`,
    limit: 1,
  });

  return rows[0];
}

function calculateQuestionScore(question: Question, submittedAnswer?: string | string[]) {
  if (question.type === "text") {
    return {
      earnedMarks: 0,
      pendingManualReview: true,
      isCorrect: undefined,
    };
  }

  if (!submittedAnswer || (Array.isArray(submittedAnswer) && submittedAnswer.length === 0)) {
    return {
      earnedMarks: 0,
      pendingManualReview: false,
      isCorrect: false,
    };
  }

  const submittedValues = Array.isArray(submittedAnswer)
    ? [...submittedAnswer].sort()
    : [submittedAnswer];
  const correctValues = [...question.correctAnswers].sort();
  const isCorrect =
    submittedValues.length === correctValues.length &&
    submittedValues.every((value, index) => value === correctValues[index]);

  if (isCorrect) {
    return {
      earnedMarks: question.marks,
      pendingManualReview: false,
      isCorrect: true,
    };
  }

  return {
    earnedMarks: question.negativeMarks ? -question.negativeMarks : 0,
    pendingManualReview: false,
    isCorrect: false,
  };
}

function calculateSubmissionScore(exam: Exam, submission: Submission) {
  const details = exam.questions.map((question) => {
    const submittedAnswer = submission.answers[question.id];
    const score = calculateQuestionScore(question, submittedAnswer);

    return {
      questionId: question.id,
      title: question.title,
      type: question.type,
      submittedAnswer,
      correctAnswers: question.correctAnswers,
      earnedMarks: score.earnedMarks,
      maxMarks: question.marks,
      pendingManualReview: score.pendingManualReview,
      isCorrect: score.isCorrect,
    };
  });

  return {
    autoScore: details.reduce(
      (total, item) => total + (item.pendingManualReview ? 0 : item.earnedMarks),
      0,
    ),
    autoScoreTotal: details.reduce(
      (total, item) => total + (item.pendingManualReview ? 0 : item.maxMarks),
      0,
    ),
    pendingManualReview: details.filter((item) => item.pendingManualReview).length,
    details,
  };
}

export async function loginEmployer(
  email: string,
  password: string,
): Promise<UserSession> {
  const user = await fetchEmployerUser(email);

  if (!user || user.password !== password) {
    throw new Error("Invalid employer credentials.");
  }

  return { email: user.email, name: user.name };
}

export async function loginCandidate(
  email: string,
  password: string,
): Promise<UserSession> {
  const user = await fetchCandidateUser(email);

  if (!user || user.password !== password) {
    throw new Error("Invalid candidate credentials.");
  }

  return { email: user.email, name: user.name };
}

export async function requestPasswordReset(role: "employer" | "candidate", email: string) {
  await ensureSeedUsers();

  const rows =
    role === "employer"
      ? await selectRows<Pick<EmployerUserRow, "email">>("employer_users", {
          select: "email",
          email: `eq.${email}`,
          limit: 1,
        })
      : await selectRows<Pick<CandidateUserRow, "email">>("candidate_users", {
          select: "email",
          email: `eq.${email}`,
          limit: 1,
        });

  if (rows.length === 0) {
    throw new Error("No account was found with that email address.");
  }

  return {
    message:
      "Password reset is not automated in this demo. Please contact support@akij.work or the exam administrator.",
  };
}

export async function getEmployerExams(): Promise<EmployerExamCard[]> {
  await ensureSeedUsers();
  const examRows = await fetchExamRows();
  const examIds = examRows.map((exam) => exam.id);
  const [questionRows, assignmentRows, submissionRows] = await Promise.all([
    fetchQuestionRows(examIds),
    fetchAssignmentRows({ examIds }),
    fetchSubmissionRows({ examIds }),
  ]);

  return examRows.map((row) => {
    const exam = mapExamRow(row, questionRows, assignmentRows);

    return {
      ...exam,
      submissionCount: submissionRows.filter((submission) => submission.exam_id === row.id).length,
    };
  });
}

export async function createExam(input: CreateExamInput): Promise<Exam> {
  await ensureSeedUsers();
  const candidates = await fetchCandidateUsers();
  const assignedCandidates = candidates
    .slice(0, input.totalCandidates)
    .map((candidate) => candidate.email);

  const exam: Exam = {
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

  await insertRows("exams", [
    {
      id: exam.id,
      title: exam.title,
      total_candidates: exam.totalCandidates,
      total_slots: exam.totalSlots,
      question_set_count: exam.questionSetCount,
      question_type: exam.questionType,
      start_time: exam.startTime,
      end_time: exam.endTime,
      duration_minutes: exam.durationMinutes,
      negative_marking: exam.negativeMarking,
      created_at: exam.createdAt,
    },
  ]);

  if (exam.questions.length > 0) {
    await insertRows(
      "questions",
      exam.questions.map((question, index) => ({
        id: question.id,
        exam_id: exam.id,
        set_label: question.setLabel,
        title: question.title,
        type: question.type,
        options: question.options,
        correct_answers: question.correctAnswers,
        answer_guide: question.answerGuide ?? null,
        required: question.required,
        marks: question.marks,
        negative_marks: question.negativeMarks,
        sort_order: index,
      })),
      { returning: "minimal" },
    );
  }

  if (assignedCandidates.length > 0) {
    await insertRows(
      "exam_assignments",
      assignedCandidates.map((candidateEmail) => ({
        exam_id: exam.id,
        candidate_email: candidateEmail,
      })),
      { onConflict: "exam_id,candidate_email", upsert: true, returning: "minimal" },
    );
  }

  return exam;
}

export async function deleteExam(examId: string) {
  const deleted = await deleteRows<Pick<ExamRow, "id">>(
    "exams",
    {
      id: `eq.${examId}`,
    },
    "representation",
  );

  if (deleted.length === 0) {
    throw new Error("Exam not found.");
  }

  return { success: true };
}

export async function getEmployerExamCandidates(
  examId: string,
): Promise<EmployerCandidateSummary[]> {
  const [examRows, questionRows, assignmentRows, candidateUsers, submissionRows] =
    await Promise.all([
      fetchExamRows([examId]),
      fetchQuestionRows([examId]),
      fetchAssignmentRows({ examIds: [examId] }),
      fetchCandidateUsers(),
      fetchSubmissionRows({ examIds: [examId] }),
    ]);

  const examRow = examRows[0];

  if (!examRow) {
    throw new Error("Exam not found.");
  }

  const exam = mapExamRow(examRow, questionRows, assignmentRows);
  const submissionIds = submissionRows.map((submission) => submission.id);
  const answerRows = await fetchSubmissionAnswerRows(submissionIds);
  const incidentRows = await fetchIncidentRows(submissionIds);

  return exam.assignedCandidates.map((email) => {
    const candidate = candidateUsers.find((item) => item.email === email);
    const submissionRow = submissionRows.find(
      (item) => item.exam_id === examId && item.candidate_email === email,
    );
    const submission = submissionRow
      ? mapSubmissionRow(submissionRow, answerRows, incidentRows)
      : null;
    const score = submission ? calculateSubmissionScore(exam, submission) : null;

    return {
      email,
      name: candidate?.name ?? email,
      submitted: Boolean(submission),
      submittedAt: submission?.submittedAt,
      autoScore: score?.autoScore,
      autoScoreTotal: score?.autoScoreTotal,
      pendingManualReview: score?.pendingManualReview,
    };
  });
}

export async function getEmployerCandidateSubmissionDetail(
  examId: string,
  candidateEmail: string,
): Promise<EmployerCandidateSubmissionDetail> {
  const [examRows, questionRows, assignmentRows, submissionRows, candidate] =
    await Promise.all([
      fetchExamRows([examId]),
      fetchQuestionRows([examId]),
      fetchAssignmentRows({ examIds: [examId] }),
      fetchSubmissionRows({ examIds: [examId], candidateEmail }),
      fetchCandidateUser(candidateEmail),
    ]);

  const examRow = examRows[0];

  if (!examRow) {
    throw new Error("Exam not found.");
  }

  const submissionRow = submissionRows[0];

  if (!submissionRow) {
    throw new Error("Candidate has not submitted this exam yet.");
  }

  const [answerRows, incidentRows] = await Promise.all([
    fetchSubmissionAnswerRows([submissionRow.id]),
    fetchIncidentRows([submissionRow.id]),
  ]);

  const exam = mapExamRow(examRow, questionRows, assignmentRows);
  const submission = mapSubmissionRow(submissionRow, answerRows, incidentRows);
  const score = calculateSubmissionScore(exam, submission);

  return {
    examId,
    examTitle: exam.title,
    candidateEmail,
    candidateName: candidate?.name ?? candidateEmail,
    submittedAt: submission.submittedAt,
    autoSubmitted: submission.autoSubmitted,
    incidents: submission.incidents,
    autoScore: score.autoScore,
    autoScoreTotal: score.autoScoreTotal,
    pendingManualReview: score.pendingManualReview,
    answers: score.details,
  };
}

export async function getCandidateExams(
  candidateEmail: string,
): Promise<CandidateExamCard[]> {
  const candidate = await fetchCandidateUser(candidateEmail);

  if (!candidate) {
    throw new Error("Candidate account was not found.");
  }

  const candidateAssignments = await fetchAssignmentRows({ candidateEmail });
  const examIds = candidateAssignments.map((assignment) => assignment.exam_id);

  if (examIds.length === 0) {
    return [];
  }

  const [examRows, questionRows, assignmentRows, submissionRows] = await Promise.all([
    fetchExamRows(examIds),
    fetchQuestionRows(examIds),
    fetchAssignmentRows({ examIds }),
    fetchSubmissionRows({ examIds, candidateEmail }),
  ]);

  const submissionIds = submissionRows.map((submission) => submission.id);
  const [answerRows, incidentRows] = await Promise.all([
    fetchSubmissionAnswerRows(submissionIds),
    fetchIncidentRows(submissionIds),
  ]);

  return examRows.map((row) => {
    const exam = mapExamRow(row, questionRows, assignmentRows);
    const submissionRow = submissionRows.find(
      (submission) =>
        submission.exam_id === row.id && submission.candidate_email === candidateEmail,
    );

    return {
      ...exam,
      submission: submissionRow
        ? mapSubmissionRow(submissionRow, answerRows, incidentRows)
        : undefined,
    };
  });
}

export async function getCandidateExam(
  examId: string,
  candidateEmail: string,
): Promise<CandidateExamCard> {
  const exams = await getCandidateExams(candidateEmail);
  const exam = exams.find((item) => item.id === examId);

  if (!exam) {
    throw new Error("Exam not found for this candidate.");
  }

  return exam;
}

export async function submitCandidateExam(input: {
  examId: string;
  candidateEmail: string;
  answers: Record<string, string | string[]>;
  incidents: Submission["incidents"];
  autoSubmitted: boolean;
}) {
  const [candidate, examRows, assignmentRows, existingRows] = await Promise.all([
    fetchCandidateUser(input.candidateEmail),
    fetchExamRows([input.examId]),
    fetchAssignmentRows({ examIds: [input.examId], candidateEmail: input.candidateEmail }),
    fetchSubmissionRows({ examIds: [input.examId], candidateEmail: input.candidateEmail }),
  ]);

  if (!candidate) {
    throw new Error("Candidate account was not found.");
  }

  if (examRows.length === 0 || assignmentRows.length === 0) {
    throw new Error("Exam not found for this candidate.");
  }

  const existing = existingRows[0];
  const submittedAt = new Date().toISOString();
  const submissionId = existing?.id ?? generateId("submission");

  if (existing) {
    await updateRows(
      "submissions",
      {
        submitted_at: submittedAt,
        auto_submitted: input.autoSubmitted,
      },
      {
        id: `eq.${existing.id}`,
      },
      "minimal",
    );

    await Promise.all([
      deleteRows(
        "submission_answers",
        { submission_id: `eq.${existing.id}` },
        "minimal",
      ),
      deleteRows(
        "behavioral_incidents",
        { submission_id: `eq.${existing.id}` },
        "minimal",
      ),
    ]);
  } else {
    await insertRows(
      "submissions",
      [
        {
          id: submissionId,
          exam_id: input.examId,
          candidate_email: input.candidateEmail,
          submitted_at: submittedAt,
          auto_submitted: input.autoSubmitted,
        },
      ],
      { returning: "minimal" },
    );
  }

  const answerEntries = Object.entries(input.answers);

  if (answerEntries.length > 0) {
    await insertRows(
      "submission_answers",
      answerEntries.map(([questionId, answer]) => ({
        submission_id: submissionId,
        question_id: questionId,
        answer,
      })),
      { returning: "minimal" },
    );
  }

  if (input.incidents.length > 0) {
    await insertRows(
      "behavioral_incidents",
      input.incidents.map((incident) => ({
        id: incident.id,
        submission_id: submissionId,
        type: incident.type,
        at: incident.at,
        detail: incident.detail,
      })),
      { returning: "minimal" },
    );
  }

  return {
    id: submissionId,
    examId: input.examId,
    candidateEmail: input.candidateEmail,
    submittedAt,
    autoSubmitted: input.autoSubmitted,
    answers: input.answers,
    incidents: input.incidents,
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
