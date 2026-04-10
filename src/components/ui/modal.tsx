import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./button";
import { Card } from "./card";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  cardClassName?: string;
  overlayClassName?: string;
  hideCloseButton?: boolean;
}

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  cardClassName,
  overlayClassName,
  hideCloseButton = false,
}: ModalProps) {
  if (!open) {
    return null;
  }

  const hasHeader = Boolean(title || description);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-4 py-8",
        overlayClassName,
      )}
    >
      <Card padding="md" className={cn("w-full max-w-4xl", cardClassName)}>
        {hasHeader ? (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                {title ? <h2 className="text-xl font-semibold text-slate-950">{title}</h2> : null}
                {description ? (
                  <p className="mt-1 text-sm text-slate-500">{description}</p>
                ) : null}
              </div>
              {!hideCloseButton ? (
                <Button
                  variant="neutral"
                  className="shrink-0 rounded-[8px] p-2 text-[#435168] transition hover:bg-[#f5f7fb]"
                  onClick={onClose}
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
            <div className="mt-6">{children}</div>
          </>
        ) : (
          <div>{children}</div>
        )}
      </Card>
    </div>
  );
}
