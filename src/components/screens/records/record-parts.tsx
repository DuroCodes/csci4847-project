import {
  FlaskConical,
  HeartPulse,
  Hourglass,
  NotebookPen,
  ScanLine,
  ShieldAlert,
  Stethoscope,
  Syringe,
  type LucideIcon,
} from "lucide-react";
import type { HealthRecord, RecordCategory, Tone } from "../../../lib/types";
import { StatusText } from "../../ui/status";

export const categoryIcons: Record<RecordCategory, LucideIcon> = {
  lab: FlaskConical,
  condition: HeartPulse,
  note: NotebookPen,
  immunization: Syringe,
  procedure: ScanLine,
  allergy: ShieldAlert,
  visit: Stethoscope,
};

type RecordStatusInfo = { tone: Tone; label: string; icon?: LucideIcon };

export const recordStatus = (r: HealthRecord) => {
  if (r.pending)
    return {
      tone: "neutral",
      label: "Results pending",
      icon: Hourglass,
    } satisfies RecordStatusInfo;
  if (r.results) {
    const out = r.results.filter((x) => x.flag !== "normal");
    if (!out.length)
      return {
        tone: "success",
        label: r.results.length > 1 ? "All in range" : "In range",
      } satisfies RecordStatusInfo;
    const high = out.filter((x) => x.flag === "high").length;
    const low = out.length - high;
    const label =
      r.results.length === 1
        ? out[0].flag === "high"
          ? "Above range"
          : "Below range"
        : [high && `${high} above range`, low && `${low} below range`]
            .filter(Boolean)
            .join(", ");
    return { tone: "warn", label } satisfies RecordStatusInfo;
  }
  if (r.category === "condition" && r.status)
    return {
      tone: r.status === "Active" ? "info" : "neutral",
      label: r.status,
    } satisfies RecordStatusInfo;
  if (r.category === "allergy" && r.status)
    return {
      tone: "danger",
      label: r.status,
      icon: ShieldAlert,
    } satisfies RecordStatusInfo;
  return null;
};

export function RecordStatus({ record }: { record: HealthRecord }) {
  const st = recordStatus(record);
  if (!st) return null;
  return (
    <StatusText tone={st.tone} icon={st.icon}>
      {st.label}
    </StatusText>
  );
}
