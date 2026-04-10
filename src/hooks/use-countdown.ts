"use client";

import { useEffect, useMemo, useState } from "react";
import { clamp } from "@/lib/utils";

function formatTime(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => value.toString().padStart(2, "0"))
    .join(":");
}

export function useCountdown(durationMinutes: number, onExpire: () => void) {
  const durationMs = durationMinutes * 60 * 1000;
  const [remainingMs, setRemainingMs] = useState(durationMs);

  useEffect(() => {
    setRemainingMs(durationMs);
  }, [durationMs]);

  useEffect(() => {
    if (remainingMs === 0) {
      onExpire();
      return;
    }

    const timeout = window.setTimeout(() => {
      setRemainingMs((current) => Math.max(0, current - 1000));
    }, 1000);

    return () => window.clearTimeout(timeout);
  }, [onExpire, remainingMs]);

  return useMemo(
    () => ({
      remainingMs,
      label: formatTime(remainingMs),
      progress: clamp(
        ((durationMs - remainingMs) / (durationMs || 1)) * 100,
        0,
        100,
      ),
    }),
    [durationMs, remainingMs],
  );
}
