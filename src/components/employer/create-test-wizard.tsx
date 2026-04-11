"use client";

import { useMemo, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import {
  Check,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EditIcon, GreenCheckIcon } from "@/components/ui/figma-icon";
import { DateTimeInput } from "@/components/ui/date-time-input";
import { Input } from "@/components/ui/input";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Select } from "@/components/ui/select";
import type { SelectOption } from "@/components/ui/select";
import { basicInfoSchema } from "@/lib/schemas";
import { useCreateExamMutation } from "@/hooks/use-queries";
import { useSessionStore } from "@/store/session-store";
import type { BasicInfoFormValues, Question, QuestionType } from "@/types/assessment";
import { generateId } from "@/lib/utils";
import { richTextHasContent, stripHtml } from "@/lib/rich-text";

type BasicInfoInput = z.input<typeof basicInfoSchema>;
type BasicInfoValues = z.output<typeof basicInfoSchema>;
type OptionDraft = { id: string; text: string; isCorrect: boolean };
type QuestionEditor = {
  id?: string;
  title: string;
  type: QuestionType;
  marks: number;
  setLabel: string;
  answerGuide: string;
  options: OptionDraft[];
};

const purpleButton =
  "rounded-[12px] bg-[linear-gradient(90deg,#5f34f4_0%,#6d35f9_100%)] text-white hover:opacity-95 shadow-none";
const outlineButton =
  "rounded-[12px] border border-[#dfe4ee] bg-white text-[#41506a] ring-0 hover:bg-[#f7f8fc]";
const totalSlotOptions: SelectOption[] = [1, 2, 3, 4, 5, 6].map((item) => ({
  label: String(item),
  value: String(item),
}));
const questionSetOptions: SelectOption[] = [1, 2, 3, 4, 5].map((item) => ({
  label: String(item),
  value: String(item),
}));
const questionTypeOptions: SelectOption[] = [
  { label: "MCQ", value: "MCQ" },
  { label: "Mixed", value: "Mixed" },
  { label: "Text", value: "Text" },
];
const modalQuestionTypeOptions: SelectOption[] = [
  { label: "Checkbox", value: "checkbox" },
  { label: "Radio", value: "radio" },
  { label: "Text", value: "text" },
];

function StepMarker({
  index,
  label,
  active,
  complete,
  onClick,
}: {
  index: number;
  label: string;
  active: boolean;
  complete: boolean;
  onClick?: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-3 text-left">
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${
          active || complete ? "bg-[#694af7] text-white" : "bg-[#dfe4ec] text-[#8d95a8]"
        }`}
      >
        {complete ? <Check className="h-3.5 w-3.5" /> : index}
      </span>
      <span
        className={`text-[14px] font-medium ${
          active || complete ? "text-[#394861]" : "text-[#6f7d95]"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function RichTextFrame({
  value,
  onChange,
  placeholder,
  minHeight = 92,
  showUnderline = true,
  compact = false,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  showUnderline?: boolean;
  compact?: boolean;
}) {
  return (
    <RichTextEditor
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      minHeight={minHeight}
      showUnderline={showUnderline}
      compact={compact}
    />
  );
}

function CorrectAnswerControl({
  checked,
  type,
  onChange,
}: {
  checked: boolean;
  type: "radio" | "checkbox";
  onChange: (checked: boolean) => void;
}) {
  return (
      <label className="inline-flex cursor-pointer items-center gap-3.5">
      <input
        type={type}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
          className={`flex h-[18px] w-[18px] items-center justify-center border border-[#a5b0c2] bg-white transition ${
            type === "radio" ? "rounded-full" : "rounded-[4px]"
          } ${checked ? "border-[#3f8dc6]" : ""}`}
        >
        {checked ? (
          type === "radio" ? (
            <span className="h-2.5 w-2.5 rounded-full bg-[#3f8dc6]" />
          ) : (
            <Check className="h-3.5 w-3.5 text-[#3f8dc6]" />
          )
        ) : null}
      </span>
      <span className="text-[14px] leading-[140%] text-[#44526a]">Set as correct answer</span>
    </label>
  );
}

function buildDefaultOptions(type: QuestionType) {
  if (type === "text") return [];
  return ["A", "B", "C"].map((label, index) => ({
    id: generateId(`option-${label.toLowerCase()}`),
    text: "",
    isCorrect: index === 0,
  }));
}

function toEditor(question?: Question, defaultSetLabel = "Set 1"): QuestionEditor {
  if (!question) {
    return {
      title: "",
      type: "radio",
      marks: 1,
      setLabel: defaultSetLabel,
      answerGuide: "",
      options: buildDefaultOptions("radio"),
    };
  }

  return {
    id: question.id,
    title: question.title,
    type: question.type,
    marks: question.marks,
    setLabel: question.setLabel,
    answerGuide: question.answerGuide ?? "",
    options: question.options.map((option) => ({
      id: generateId("option"),
      text: option,
      isCorrect: question.correctAnswers.includes(option),
    })),
  };
}

function validateQuestion(editor: QuestionEditor) {
  if (stripHtml(editor.title).length < 5) return "Question title must be at least 5 characters.";
  if (editor.type === "text") {
    return richTextHasContent(editor.answerGuide) ? "" : "Provide the text answer field or guidance.";
  }
  const validOptions = editor.options.filter((option) => richTextHasContent(option.text));
  if (validOptions.length < 2) return "Provide at least two answer options.";
  if (!validOptions.some((option) => option.isCorrect)) return "Mark at least one correct answer.";
  return "";
}

function mapEditorToQuestion(editor: QuestionEditor, negativeMarking: boolean): Question {
  const options = editor.options.map((option) => option.text).filter(richTextHasContent);
  const correctAnswers = editor.options
    .filter((option) => option.isCorrect && richTextHasContent(option.text))
    .map((option) => option.text);

  return {
    id: editor.id ?? generateId("question"),
    setLabel: editor.setLabel,
    title: editor.title,
    type: editor.type,
    options: editor.type === "text" ? [] : options,
    correctAnswers: editor.type === "text" ? [] : correctAnswers,
    answerGuide: editor.type === "text" ? editor.answerGuide : undefined,
    required: true,
    marks: editor.marks,
    negativeMarks: negativeMarking ? 0.5 : 0,
  };
}

export function CreateTestWizard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const draft = useSessionStore((state) => state.draft);
  const setDraftBasicInfo = useSessionStore((state) => state.setDraftBasicInfo);
  const upsertDraftQuestion = useSessionStore((state) => state.upsertDraftQuestion);
  const removeDraftQuestion = useSessionStore((state) => state.removeDraftQuestion);
  const resetDraft = useSessionStore((state) => state.resetDraft);
  const mutation = useCreateExamMutation();
  const [step, setStep] = useState<1 | 2>(1);
  const [basicInfoMode, setBasicInfoMode] = useState<"edit" | "view">(draft.basicInfo.title ? "view" : "edit");
  const [modalOpen, setModalOpen] = useState(false);
  const [questionEditor, setQuestionEditor] = useState<QuestionEditor>(() => toEditor());
  const [questionError, setQuestionError] = useState("");

  const basicForm = useForm<BasicInfoInput, unknown, BasicInfoValues>({
    resolver: zodResolver(basicInfoSchema),
    defaultValues: draft.basicInfo,
  });

  const summary = basicForm.getValues() as BasicInfoFormValues;
  const questionSetLabels = useMemo(
    () => Array.from({ length: Number(summary.questionSetCount || 1) }, (_, index) => `Set ${index + 1}`),
    [summary.questionSetCount],
  );

  const openNewQuestion = () => {
    setQuestionError("");
    setQuestionEditor(toEditor(undefined, questionSetLabels[0] ?? "Set 1"));
    setModalOpen(true);
  };

  const openExistingQuestion = (question: Question) => {
    setQuestionError("");
    setQuestionEditor(toEditor(question, questionSetLabels[0] ?? "Set 1"));
    setModalOpen(true);
  };

  const saveBasicInfo = (values: BasicInfoValues) => {
    setDraftBasicInfo(values as BasicInfoFormValues);
    setBasicInfoMode("view");
    setStep(1);
  };

  const persistExam = async () => {
    const parsed = basicInfoSchema.safeParse(basicForm.getValues());
    if (!parsed.success) {
      setStep(1);
      setBasicInfoMode("edit");
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (typeof key === "string") {
          basicForm.setError(key as keyof BasicInfoValues, { message: issue.message });
        }
      });
      return;
    }

    if (!draft.questions.length) {
      router.push("/employer/dashboard");
      return;
    }

    await mutation.mutateAsync({ ...parsed.data, questions: draft.questions });
    await queryClient.invalidateQueries({ queryKey: ["employer-exams"] });
    await queryClient.invalidateQueries({ queryKey: ["candidate-exams"] });
    resetDraft();
    router.push("/employer/dashboard");
  };

  const handleBackToDashboard = () => {
    router.push("/employer/dashboard");
  };

  const persistQuestion = (keepOpen: boolean) => {
    const error = validateQuestion(questionEditor);
    if (error) {
      setQuestionError(error);
      return;
    }

    upsertDraftQuestion(mapEditorToQuestion(questionEditor, summary.negativeMarking));
    if (keepOpen) {
      setQuestionError("");
      setQuestionEditor(toEditor(undefined, questionEditor.setLabel));
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <Card className="rounded-[18px] border border-[#dfe4ee] px-8 py-7 shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
            <h1 className="text-[20px] font-semibold text-[#384862]">Manage Online Test</h1>
            <div className="mt-7 flex items-center gap-4">
              <StepMarker
                index={1}
                label="Basic Info"
                active={step === 1}
                complete={step === 2}
                onClick={() => setStep(1)}
              />
              <div className="h-px w-[70px] bg-[#7e8898]" />
              <StepMarker
                index={2}
                label="Questions Sets"
                active={step === 2}
                complete={step === 2}
                onClick={() => basicInfoMode === "view" && setStep(2)}
              />
            </div>
          </div>
          <Button
            variant="neutral"
            onClick={handleBackToDashboard}
            disabled={mutation.isPending}
            className={`${outlineButton} h-[36px] px-6 text-[13px] font-semibold`}
          >
            Back to Dashboard
          </Button>
        </div>
      </Card>

      {step === 1 ? (
        <BasicInfoSection
          mode={basicInfoMode}
          setMode={setBasicInfoMode}
          form={basicForm}
          summary={summary}
          onSave={saveBasicInfo}
          onContinue={() => setStep(2)}
          onCancel={() => router.push("/employer/dashboard")}
        />
      ) : (
        <QuestionSection
          questions={draft.questions}
          onAdd={openNewQuestion}
          onEdit={openExistingQuestion}
          onRemove={removeDraftQuestion}
          onSaveTest={() => void persistExam()}
          isSaving={mutation.isPending}
        />
      )}

      <QuestionModal
        open={modalOpen}
        editor={questionEditor}
        error={questionError}
        onClose={() => setModalOpen(false)}
        onChange={setQuestionEditor}
        onSave={() => persistQuestion(false)}
        onSaveAndAddMore={() => persistQuestion(true)}
      />
    </div>
  );
}

function BasicInfoSection({
  mode,
  setMode,
  form,
  summary,
  onSave,
  onContinue,
  onCancel,
}: {
  mode: "edit" | "view";
  setMode: (mode: "edit" | "view") => void;
  form: ReturnType<typeof useForm<BasicInfoInput, unknown, BasicInfoValues>>;
  summary: BasicInfoFormValues;
  onSave: (values: BasicInfoValues) => void;
  onContinue: () => void;
  onCancel: () => void;
}) {
  if (mode === "view") {
    return (
      <Card className="mx-auto max-w-[840px] rounded-[18px] border border-[#f0f2f7] p-6 shadow-none">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-[18px] font-semibold text-[#384862]">Basic Information</h2>
          <button
            type="button"
            onClick={() => setMode("edit")}
            className="inline-flex items-center gap-2 text-[14px] font-medium text-[#6847f8]"
          >
            <EditIcon className="h-6 w-6" />
            Edit
          </button>
        </div>

        <div className="mt-8 grid gap-x-9 gap-y-7 md:grid-cols-4">
          <InfoItem label="Online Test Title" value={summary.title} wide />
          <InfoItem label="Total Candidates" value={summary.totalCandidates} />
          <InfoItem label="Total Slots" value={summary.totalSlots} />
          <InfoItem label="Total Question Set" value={summary.questionSetCount} />
          <InfoItem label="Duration Per Slots (Minutes)" value={summary.durationMinutes} />
          <InfoItem label="Question Type" value={summary.questionType} />
        </div>

        <div className="mt-8 flex items-center justify-between rounded-[16px] bg-white px-2 py-5">
          <Button
            variant="neutral"
            onClick={onCancel}
            className={`${outlineButton} h-[42px] px-10 text-[14px] font-semibold`}
          >
            Cancel
          </Button>
          <Button
            onClick={onContinue}
            className={`${purpleButton} h-[42px] px-10 text-[14px] font-semibold`}
          >
            Save & Continue
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-[840px] rounded-[18px] border border-[#f0f2f7] p-6 shadow-none">
      <h2 className="text-[18px] font-semibold text-[#384862]">Basic Information</h2>

      <form className="mt-6 space-y-6" onSubmit={form.handleSubmit(onSave)}>
        <FieldBlock label="Online Test Title" error={form.formState.errors.title?.message} required>
          <Input className="h-[36px] rounded-[9px] border-[#dfe4ee] bg-white text-[14px] focus:border-[#6a44f8]" placeholder="Enter online test title" {...form.register("title")} />
        </FieldBlock>

        <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
          <FieldBlock label="Total Candidates" error={form.formState.errors.totalCandidates?.message} required>
            <Input type="number" min={1} className="h-[36px] rounded-[9px] border-[#dfe4ee] bg-white text-[14px] focus:border-[#6a44f8]" placeholder="Enter total candidates" {...form.register("totalCandidates")} />
          </FieldBlock>
          <FieldBlock label="Total Slots" error={form.formState.errors.totalSlots?.message} required>
            <Controller
              control={form.control}
              name="totalSlots"
              render={({ field }) => (
                <Select
                  value={String(field.value ?? "")}
                  onValueChange={(value) => field.onChange(Number(value))}
                  options={totalSlotOptions}
                  className="h-[36px] rounded-[9px] border-[#dfe4ee] bg-white text-[14px]"
                />
              )}
            />
          </FieldBlock>
          <FieldBlock label="Total Question Set" error={form.formState.errors.questionSetCount?.message} required>
            <Controller
              control={form.control}
              name="questionSetCount"
              render={({ field }) => (
                <Select
                  value={String(field.value ?? "")}
                  onValueChange={(value) => field.onChange(Number(value))}
                  options={questionSetOptions}
                  className="h-[36px] rounded-[9px] border-[#dfe4ee] bg-white text-[14px]"
                />
              )}
            />
          </FieldBlock>
          <FieldBlock label="Question Type" required>
            <Controller
              control={form.control}
              name="questionType"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  options={questionTypeOptions}
                  className="h-[36px] rounded-[9px] border-[#dfe4ee] bg-white text-[14px]"
                />
              )}
            />
          </FieldBlock>
          <FieldBlock label="Start Time" error={form.formState.errors.startTime?.message} required>
            <Controller
              control={form.control}
              name="startTime"
              render={({ field }) => (
                <DateTimeInput
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </FieldBlock>
          <FieldBlock label="End Time" error={form.formState.errors.endTime?.message} required>
            <Controller
              control={form.control}
              name="endTime"
              render={({ field }) => (
                <DateTimeInput
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </FieldBlock>
          <FieldBlock label="Duration" error={form.formState.errors.durationMinutes?.message}>
            <Input type="number" min={1} className="h-[36px] rounded-[9px] border-[#dfe4ee] bg-white text-[14px] focus:border-[#6a44f8]" placeholder="Duration Time" {...form.register("durationMinutes")} />
          </FieldBlock>
        </div>

        <div className="flex items-center justify-between rounded-[16px] bg-white px-2 py-5">
          <Button type="button" variant="neutral" onClick={onCancel} className={`${outlineButton} h-[42px] px-10 text-[14px] font-semibold`}>
            Cancel
          </Button>
          <Button type="submit" className={`${purpleButton} h-[42px] px-10 text-[14px] font-semibold`}>
            Save & Continue
          </Button>
        </div>
      </form>
    </Card>
  );
}

function QuestionSection({
  questions,
  onAdd,
  onEdit,
  onRemove,
  onSaveTest,
  isSaving,
}: {
  questions: Question[];
  onAdd: () => void;
  onEdit: (question: Question) => void;
  onRemove: (questionId: string) => void;
  onSaveTest: () => void;
  isSaving: boolean;
}) {
  if (!questions.length) {
    return (
      <Card className="mx-auto max-w-[980px] rounded-[18px] border border-[#f0f2f7] p-8 shadow-none">
        <div className="mx-auto max-w-[840px] rounded-[18px] bg-[#fbfbfe] p-7">
          <Button onClick={onAdd} className={`${purpleButton} h-[70px] w-full text-[18px] font-semibold`}>
            Add Question
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-[980px] space-y-5">
      {questions.map((question, index) => (
        <Card key={question.id} className="rounded-[16px] border border-[#f0f2f7] p-6 shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <p className="text-[14px] font-semibold text-[#475067]">Question {index + 1}</p>
            <div className="flex items-center gap-2 text-[12px]">
              <span className="rounded-full border border-[#ececf5] px-3 py-1 text-[#8189a0]">
                {question.type === "radio" ? "MCQ" : question.type === "checkbox" ? "Checkbox" : "Text"}
              </span>
              <span className="rounded-full border border-[#ececf5] px-3 py-1 text-[#8189a0]">
                {question.marks} {question.marks === 1 ? "pt" : "pts"}
              </span>
            </div>
          </div>
          <h3 className="mt-5 text-[14px] font-semibold text-[#1f2940]">{question.title}</h3>
          <div className="mt-4 space-y-3">
            {question.type === "text" ? (
              <div className="rounded-[10px] bg-white px-0 py-2 text-[12px] leading-6 text-[#687189]">
                {stripHtml(question.answerGuide ?? "")}
              </div>
            ) : (
              question.options.map((option, optionIndex) => (
                <div key={`${question.id}-${option}`} className="flex items-center justify-between gap-4 rounded-[6px] bg-[#f4f6fa] px-4 py-2.5 text-[12px] text-[#4b5569]">
                  <span>{String.fromCharCode(65 + optionIndex)}. {stripHtml(option)}</span>
                  {question.correctAnswers.includes(option) ? (
                    <GreenCheckIcon />
                  ) : null}
                </div>
              ))
            )}
          </div>
          <div className="mt-5 flex items-center justify-between gap-4">
            <button type="button" onClick={() => onEdit(question)} className="text-[12px] font-medium text-[#6a44f8]">
              Edit
            </button>
            <button type="button" onClick={() => onRemove(question.id)} className="text-[12px] font-medium text-[#ef4444]">
              Remove From Exam
            </button>
          </div>
        </Card>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          onClick={onAdd}
          className="h-[42px] min-w-[150px] rounded-[12px] border border-[#7a5df8] bg-white px-6 text-[14px] font-semibold text-[#694af7] hover:bg-[#f7f4ff]"
        >
          Add Question
        </Button>
        <Button
          onClick={onSaveTest}
          disabled={isSaving}
          className={`${purpleButton} h-[42px] min-w-[160px] px-6 text-[14px] font-semibold`}
        >
          {isSaving ? "Saving..." : "Save Test"}
        </Button>
      </div>
    </div>
  );
}

function InfoItem({ label, value, wide = false }: { label: string; value: string | number; wide?: boolean }) {
  return (
    <div className={wide ? "md:col-span-4" : undefined}>
      <p className="text-[13px] text-[#7d89a0]">{label}</p>
      <p className="mt-1 text-[16px] font-medium text-[#2d3752]">
        {typeof value === "number" ? value.toLocaleString("en-US") : value}
      </p>
    </div>
  );
}

function FieldBlock({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-[14px] font-medium text-[#35435d]">
        {label} {required ? <span className="text-[#ef4444]">*</span> : null}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-xs text-[#ef4444]">{error}</p> : null}
    </div>
  );
}

function QuestionModal({
  open,
  editor,
  error,
  onClose,
  onChange,
  onSave,
  onSaveAndAddMore,
}: {
  open: boolean;
  editor: QuestionEditor;
  error: string;
  onClose: () => void;
  onChange: Dispatch<SetStateAction<QuestionEditor>>;
  onSave: () => void;
  onSaveAndAddMore: () => void;
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1f1f]/45 p-5">
      <Card className="flex max-h-[96vh] w-full max-w-[1260px] flex-col overflow-hidden rounded-[18px] border border-[#e6e9f2] px-9 py-7 shadow-none">
        <div className="shrink-0 border-b border-[#eef1f5] pb-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#c7d0de] text-[14px] font-medium text-[#697289]">
                1
              </span>
              <p className="text-[16px] font-semibold text-[#2d3752]">Question 1</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-[14px] text-[#36445e]">
                <span className="font-semibold">Score:</span>
                <Input
                  type="number"
                  min={1}
                  value={editor.marks}
                  onChange={(event) =>
                    onChange((current) => ({ ...current, marks: Number(event.target.value) || 1 }))
                  }
                  className="h-[40px] w-[60px]! rounded-[10px] border-[#dfe4ee] text-center text-[14px]"
                />
              </div>
              <Select
                value={editor.type}
                onValueChange={(value) =>
                  onChange((current) => ({
                    ...current,
                    type: value as QuestionType,
                    options:
                      value === "text"
                        ? []
                        : current.type === "text"
                          ? buildDefaultOptions(value as QuestionType)
                          : current.options,
                  }))
                }
                options={modalQuestionTypeOptions}
                className="h-[40px] w-[126px] rounded-[10px] border-[#dfe4ee] px-3 text-[14px]"
                contentClassName="min-w-[148px]"
              />
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer text-[#6c778b] transition hover:text-[#ef4444]"
              >
                <Trash2 className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        <div className="thin-scrollbar mt-6 flex-1 overflow-y-auto pr-1">
          <div className="space-y-6">
              <RichTextFrame
                value={editor.title}
                onChange={(value) => onChange((current) => ({ ...current, title: value }))}
                placeholder=""
                minHeight={132}
                showUnderline={false}
                compact
              />

            {editor.type === "text" ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between px-2 text-[13px] text-[#5f6b84]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#c7d0de] text-[12px] font-medium">
                    A
                  </span>
                  <button type="button" className="cursor-pointer text-[#6c778b]">
                    <Trash2 className="h-6 w-6" />
                  </button>
                </div>
                <RichTextFrame
                  value={editor.answerGuide}
                  onChange={(value) =>
                    onChange((current) => ({ ...current, answerGuide: value }))
                  }
                  placeholder=""
                  minHeight={132}
                  showUnderline={false}
                  compact
                />
              </div>
            ) : (
              <>
                {editor.options.map((option, index) => (
                  <div key={option.id} className="space-y-4">
                    <div className="flex items-center justify-between gap-3 px-2 text-[13px] text-[#5f6b84]">
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#c7d0de] text-[12px] font-medium">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <CorrectAnswerControl
                          checked={option.isCorrect}
                          type={editor.type === "checkbox" ? "checkbox" : "radio"}
                          onChange={(checked) =>
                            onChange((current) => ({
                              ...current,
                              options: current.options.map((item) => {
                                if (item.id !== option.id) {
                                  return editor.type === "radio"
                                    ? { ...item, isCorrect: false }
                                    : item;
                                }
                                return { ...item, isCorrect: checked };
                              }),
                            }))
                          }
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onChange((current) => ({
                            ...current,
                            options:
                              current.options.length > 2
                                ? current.options.filter((item) => item.id !== option.id)
                                : current.options,
                          }))
                        }
                        className="cursor-pointer text-[#6c778b] transition hover:text-[#ef4444]"
                      >
                        <Trash2 className="h-6 w-6" />
                      </button>
                    </div>
                    <RichTextFrame
                      value={option.text}
                      onChange={(value) =>
                        onChange((current) => ({
                          ...current,
                          options: current.options.map((item) =>
                            item.id === option.id ? { ...item, text: value } : item,
                          ),
                        }))
                      }
                      placeholder=""
                      minHeight={132}
                      showUnderline={false}
                      compact
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    onChange((current) => ({
                      ...current,
                      options: [
                        ...current.options,
                        { id: generateId("option"), text: "", isCorrect: false },
                      ],
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-2 px-2 text-[14px] font-medium text-[#6a44f8]"
                >
                  <Plus className="h-4 w-4" />
                  Another options
                </button>
              </>
            )}

            {error ? <p className="text-xs text-[#ef4444]">{error}</p> : null}
          </div>
        </div>

        <div className="mt-5 flex shrink-0 flex-wrap items-center justify-end gap-4 border-t border-[#eef1f5] pt-5">
          <Button
            type="button"
            variant="outline"
            onClick={onSave}
            className="min-w-[132px] rounded-[12px] border border-[#7a5df8] bg-white px-8 py-2.5 text-[14px] font-semibold text-[#694af7] ring-0 hover:bg-[#f7f4ff]"
          >
            Save
          </Button>
          <Button
            type="button"
            onClick={onSaveAndAddMore}
            className={`${purpleButton} min-w-[172px] px-8 py-2.5 text-[14px] font-semibold`}
          >
            Save & Add More
          </Button>
        </div>
      </Card>
    </div>
  );
}
