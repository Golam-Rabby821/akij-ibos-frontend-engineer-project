"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileIcon, TimelineIcon, UserGroupIcon } from "@/components/ui/figma-icon";
import type { EmployerExamCard } from "@/types/assessment";

function formatMetaValue(value: number) {
  return value > 0 ? value.toLocaleString("en-US") : "Not Set";
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 text-[13px] text-[#7e8ca3]">
      <span className="text-[#a5aec0]">{icon}</span>
      <span>{label}:</span>
      <span className="font-medium text-[#435168]">{value}</span>
    </div>
  );
}

export function EmployerExamCardItem({
  exam,
  onViewCandidates,
}: {
  exam: EmployerExamCard;
  onViewCandidates?: (examId: string) => void;
}) {
  return (
    <Card className="rounded-[16px] border border-[#dfe4ee] px-6 py-6 shadow-none">
      <h3 className="text-[20px] font-semibold leading-[1.4] text-[#394861]">
        {exam.title}
      </h3>

      <div className="mt-6 flex flex-wrap items-center gap-x-9 gap-y-3">
        <MetaItem
          icon={<UserGroupIcon size={16} className="h-4 w-4" />}
          label="Candidates"
          value={formatMetaValue(exam.totalCandidates)}
        />
        <MetaItem
          icon={<FileIcon size={16} className="h-4 w-4" />}
          label="Question Set"
          value={formatMetaValue(exam.questionSetCount)}
        />
        <MetaItem
          icon={<TimelineIcon size={16} className="h-4 w-4" />}
          label="Exam Slots"
          value={formatMetaValue(exam.totalSlots)}
        />
      </div>

      <div className="mt-7 flex items-center gap-3">
        <Button
          variant="outline"
          onClick={() => onViewCandidates?.(exam.id)}
          className="h-[34px] rounded-[11px] border border-[#7252f7] bg-white px-5 text-[14px] font-semibold text-[#6c46f8] hover:bg-[#f8f5ff]"
        >
          View Candidates
        </Button>
      </div>
    </Card>
  );
}
