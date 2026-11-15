import {
  BadgeCheck,
  Ban,
  CircleCheck,
  Clock,
  Hourglass,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { MedDisplayState } from "../../../lib/selectors";
import type { Tone } from "../../../lib/types";

export const medStatusMeta: Record<
  MedDisplayState,
  { tone: Tone; label: string; icon: LucideIcon; description: string }
> = {
  conflict: {
    tone: "warn",
    label: "Doses don’t match",
    icon: TriangleAlert,
    description:
      "Your sources disagree. A clinician or pharmacist needs to confirm the right instructions.",
  },
  contacted: {
    tone: "info",
    label: "Waiting to hear back",
    icon: Hourglass,
    description:
      "You’ve reached out. The instructions still need professional confirmation.",
  },
  confirmed: {
    tone: "success",
    label: "Confirmed",
    icon: BadgeCheck,
    description: "You recorded what your clinician or pharmacist told you.",
  },
  reconciled: {
    tone: "success",
    label: "Sources agree",
    icon: CircleCheck,
    description: "Every connected source lists the same dose and schedule.",
  },
  incomplete: {
    tone: "neutral",
    label: "May be outdated",
    icon: Clock,
    description:
      "The information is incomplete or hasn’t been updated recently.",
  },
  discontinued: {
    tone: "neutral",
    label: "Stopped",
    icon: Ban,
    description: "A clinician recorded that this medication was stopped.",
  },
};
