import {
  BellRing,
  CalendarCheck,
  CircleCheck,
  Hourglass,
  type LucideIcon,
} from "lucide-react";
import { time, toDate } from "../../../lib/format";
import type { Appointment, AppointmentState, Tone } from "../../../lib/types";

export interface ApptStatus {
  label: string;
  tone: Tone;
  icon: LucideIcon;
  /** Plain confirmed, upcoming visits need no badge in lists. */
  quiet?: boolean;
}

export const apptStatus = (appt: Appointment, state?: AppointmentState) => {
  if (appt.past)
    return {
      label: "Completed",
      tone: "neutral",
      icon: CircleCheck,
      quiet: true,
    } satisfies ApptStatus;
  if (state?.changeRequested === "cancel")
    return {
      label: "Cancel requested",
      tone: "neutral",
      icon: Hourglass,
    } satisfies ApptStatus;
  if (state?.changeRequested === "reschedule")
    return {
      label: "Reschedule requested",
      tone: "info",
      icon: Hourglass,
    } satisfies ApptStatus;
  if (appt.kind === "requested")
    return {
      label: "Not booked",
      tone: "info",
      icon: Hourglass,
    } satisfies ApptStatus;
  if (appt.kind === "reminder")
    return {
      label: "Reminder",
      tone: "neutral",
      icon: BellRing,
    } satisfies ApptStatus;
  if (state?.checkedIn)
    return {
      label: "Checked in",
      tone: "success",
      icon: CircleCheck,
    } satisfies ApptStatus;
  return {
    label: "Confirmed",
    tone: "success",
    icon: CalendarCheck,
    quiet: true,
  } satisfies ApptStatus;
};

export const timeRange = (appt: Appointment) => {
  if (!appt.start) return "";
  const end = new Date(
    toDate(appt.start).getTime() + (appt.durationMin ?? 30) * 60_000,
  ).toISOString();
  return `${time(appt.start)} – ${time(end)}`;
};
