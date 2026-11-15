import {
  CircleCheck,
  Clock,
  FileText,
  Flag,
  Hourglass,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { CaseStatus } from "../../../lib/selectors";
import type { Tone } from "../../../lib/types";

export const caseStatusMeta: Record<
  CaseStatus,
  { tone: Tone; label: string; icon: LucideIcon; explain: string }
> = {
  due: {
    tone: "accent",
    label: "Ready to pay",
    icon: Clock,
    explain:
      "Insurance has processed this claim. The amount is your confirmed share.",
  },
  "needs-review": {
    tone: "warn",
    label: "Needs your review",
    icon: TriangleAlert,
    explain:
      "Something about this bill or claim may not be right. Review it before paying.",
  },
  disputed: {
    tone: "info",
    label: "Disputed",
    icon: Flag,
    explain:
      "You’ve asked for a review. You don’t need to pay while it’s open.",
  },
  "awaiting-insurance": {
    tone: "neutral",
    label: "Waiting on insurance",
    icon: Hourglass,
    explain:
      "Your insurer hasn’t decided yet. Your share isn’t known, so nothing is owed yet.",
  },
  "eob-only": {
    tone: "neutral",
    label: "No bill yet",
    icon: FileText,
    explain:
      "Your insurer sent an explanation of benefits. That isn’t a bill. The provider may send one later.",
  },
  paid: {
    tone: "success",
    label: "Paid",
    icon: CircleCheck,
    explain: "Paid in full.",
  },
};
