import {
  CircleAlert,
  CircleCheck,
  KeyRound,
  LoaderCircle,
  Unplug,
  type LucideIcon,
} from "lucide-react";
import type { ConnectionStatus, Tone } from "../../../lib/types";

export const connStatusMeta: Record<
  ConnectionStatus,
  { tone: Tone; label: string; icon: LucideIcon }
> = {
  connected: { tone: "success", label: "Connected", icon: CircleCheck },
  "needs-reauth": { tone: "warn", label: "Sign-in expired", icon: KeyRound },
  syncing: { tone: "info", label: "Syncing…", icon: LoaderCircle },
  error: { tone: "danger", label: "Sync failed", icon: CircleAlert },
  disconnected: { tone: "neutral", label: "Disconnected", icon: Unplug },
};
