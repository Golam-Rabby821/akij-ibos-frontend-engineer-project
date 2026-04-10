import { AlertTriangle, EyeOff, WifiOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { BehavioralIncident } from "@/types/assessment";
import { formatDateTime } from "@/lib/utils";

const typeMeta = {
  "tab-switch": {
    icon: EyeOff,
    label: "Tab switch",
  },
  "fullscreen-exit": {
    icon: AlertTriangle,
    label: "Fullscreen exit",
  },
  offline: {
    icon: WifiOff,
    label: "Offline event",
  },
};

export function BehaviorLog({ incidents }: { incidents: BehavioralIncident[] }) {
  return (
    <Card className="p-5">
      <h3 className="text-lg font-semibold text-slate-950">Behavioral tracking</h3>
      <p className="mt-2 text-sm text-slate-500">
        This panel records tab switches, fullscreen exits, and temporary network loss.
      </p>

      <div className="mt-4 space-y-3">
        {incidents.length ? (
          incidents.map((incident) => {
            const meta = typeMeta[incident.type];
            const Icon = meta.icon;

            return (
              <div
                key={incident.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Icon className="h-4 w-4" />
                  {meta.label}
                </div>
                <p className="mt-1 text-sm text-slate-500">{incident.detail}</p>
                <p className="mt-2 text-xs text-slate-400">
                  {formatDateTime(incident.at)}
                </p>
              </div>
            );
          })
        ) : (
          <p className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-sm text-slate-500">
            No incidents recorded in this session.
          </p>
        )}
      </div>
    </Card>
  );
}
