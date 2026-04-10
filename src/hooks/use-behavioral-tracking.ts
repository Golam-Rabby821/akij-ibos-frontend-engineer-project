"use client";

import { useCallback, useEffect, useState } from "react";
import type { BehavioralIncident } from "@/types/assessment";
import { generateId } from "@/lib/utils";

function buildIncident(
  type: BehavioralIncident["type"],
  detail: string,
): BehavioralIncident {
  return {
    id: generateId("incident"),
    type,
    detail,
    at: new Date().toISOString(),
  };
}

export function useBehavioralTracking() {
  const [incidents, setIncidents] = useState<BehavioralIncident[]>([]);

  const addIncident = useCallback(
    (type: BehavioralIncident["type"], detail: string) => {
      setIncidents((current) => [...current, buildIncident(type, detail)]);
    },
    [],
  );

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        addIncident("tab-switch", "Candidate switched away from the exam tab.");
      }
    };

    const handleFullscreen = () => {
      if (!document.fullscreenElement) {
        addIncident("fullscreen-exit", "Candidate exited fullscreen mode.");
      }
    };

    const handleOffline = () => {
      addIncident("offline", "Candidate temporarily lost network access.");
    };

    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("fullscreenchange", handleFullscreen);
    window.addEventListener("offline", handleOffline);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("fullscreenchange", handleFullscreen);
      window.removeEventListener("offline", handleOffline);
    };
  }, [addIncident]);

  return { incidents, addIncident };
}
