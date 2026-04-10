import { z } from "zod";

const today = new Date();

export const loginSchema = z.object({
  email: z.email("Enter a valid email."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const forgotPasswordSchema = z.object({
  role: z.enum(["employer", "candidate"]),
  email: z.email("Enter a valid email."),
});

export const behavioralIncidentSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["tab-switch", "fullscreen-exit", "offline"]),
  at: z.string().min(1),
  detail: z.string().min(1),
});

export const questionPayloadSchema = z.object({
  id: z.string().min(1),
  setLabel: z.string().min(1),
  title: z.string().min(1),
  type: z.enum(["radio", "checkbox", "text"]),
  options: z.array(z.string()),
  correctAnswers: z.array(z.string()),
  answerGuide: z.string().optional(),
  required: z.boolean(),
  marks: z.number().min(1).max(20),
  negativeMarks: z.number().min(0).max(10),
});

export const candidateExamQuerySchema = z.object({
  candidateEmail: z.email("Enter a valid candidate email."),
});

export const submissionRequestSchema = z.object({
  candidateEmail: z.email("Enter a valid candidate email."),
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
  incidents: z.array(behavioralIncidentSchema),
  autoSubmitted: z.boolean(),
});

export const basicInfoSchema = z
  .object({
    title: z.string().min(3, "Exam title must be at least 3 characters."),
    totalCandidates: z.coerce.number().min(1).max(200),
    totalSlots: z.coerce.number().min(1).max(50),
    questionSetCount: z.coerce.number().min(1).max(10),
    questionType: z.string().min(3),
    startTime: z.string().min(1, "Start time is required."),
    endTime: z.string().min(1, "End time is required."),
    durationMinutes: z.coerce.number().min(10).max(240),
    negativeMarking: z.boolean(),
  })
  .superRefine((value, ctx) => {
    const start = new Date(value.startTime);
    const end = new Date(value.endTime);

    if (Number.isNaN(start.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["startTime"],
        message: "Enter a valid start time.",
      });
    }

    if (Number.isNaN(end.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endTime"],
        message: "Enter a valid end time.",
      });
    }

    if (start < today) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["startTime"],
        message: "Start time must be in the future.",
      });
    }

    if (end <= start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endTime"],
        message: "End time must be after the start time.",
      });
    }
  });

export const createExamRequestSchema = basicInfoSchema.extend({
  questions: z.array(questionPayloadSchema),
});

export const questionSchema = z
  .object({
    setLabel: z.string().min(1, "Choose a question set."),
    title: z.string().min(5, "Question title must be at least 5 characters."),
    type: z.enum(["radio", "checkbox", "text"]),
    optionsText: z.string(),
    required: z.boolean(),
    marks: z.coerce.number().min(1).max(20),
    negativeMarks: z.coerce.number().min(0).max(10),
  })
  .superRefine((value, ctx) => {
    if (value.type !== "text") {
      const options = value.optionsText
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);

      if (options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["optionsText"],
          message: "Provide at least two answer options.",
        });
      }
    }
  });
