import { useSyncExternalStore } from "react";
import { seedNotifications } from "../data/appointments";
import { seedConnections } from "../data/organizations";
import { DEMO_NOW, seedPreferences, seedProfile } from "../data/patient";
import type {
  Appointment,
  AppNotification,
  AppointmentState,
  BillingCase,
  CaseOverride,
  Connection,
  DiscrepancyState,
  Preferences,
  Profile,
} from "./types";

export const STORAGE_KEY = "tessera-demo-state";
const VERSION = 3;

export interface AppState {
  version: number;
  signedIn: boolean;
  profile: Profile;
  prefs: Preferences;
  connections: Connection[];
  discrepancies: Record<string, DiscrepancyState>;
  appointments: Record<string, AppointmentState>;
  requestedAppointments: Appointment[];
  cases: Record<string, CaseOverride>;
  manualCases: BillingCase[];
  notifications: AppNotification[];
}

export const createInitialState = () => {
  return {
    version: VERSION,
    signedIn: true,
    profile: { ...seedProfile },
    prefs: structuredClone(seedPreferences),
    connections: structuredClone(seedConnections),
    discrepancies: { metoprolol: { status: "needs-review" } },
    appointments: {},
    requestedAppointments: [],
    cases: {},
    manualCases: [],
    notifications: structuredClone(seedNotifications),
  } satisfies AppState;
};

const initialState = createInitialState();
let state: AppState = initialState;
const listeners = new Set<() => void>();
const isBrowser = typeof window !== "undefined";

const load = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppState;
    if (parsed.version !== VERSION) return null;
    const initial = createInitialState();
    return {
      ...initial,
      ...parsed,
      prefs: { ...initial.prefs, ...parsed.prefs },
    };
  } catch {
    return null;
  }
};

const persist = () => {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage can be unavailable in private modes; the demo still works in memory */
  }
};

if (isBrowser) {
  state = load() ?? initialState;
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    state = load() ?? createInitialState();
    listeners.forEach((l) => l());
  });
}

export const getState = () => {
  return state;
};

export const setState = (updater: (s: AppState) => AppState) => {
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
};

export const resetState = () => {
  state = createInitialState();
  persist();
  listeners.forEach((l) => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useAppState = () => {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initialState,
  );
};

/* ── Actions ─────────────────────────────────────────────────── */

export const actions = {
  updateDiscrepancy(medId: string, patch: Partial<DiscrepancyState>) {
    setState((s) => ({
      ...s,
      discrepancies: {
        ...s.discrepancies,
        [medId]: {
          ...(s.discrepancies[medId] ?? { status: "needs-review" }),
          ...patch,
        },
      },
    }));
  },

  updateAppointment(
    id: string,
    patch: (a: AppointmentState) => AppointmentState,
  ) {
    setState((s) => {
      const current = s.appointments[id] ?? { prepDone: [], questions: [] };
      return {
        ...s,
        appointments: { ...s.appointments, [id]: patch(current) },
      };
    });
  },

  addAppointmentRequest(appt: Appointment) {
    setState((s) => ({
      ...s,
      requestedAppointments: [appt, ...s.requestedAppointments],
    }));
  },

  updateCase(id: string, patch: (o: CaseOverride) => CaseOverride) {
    setState((s) => ({
      ...s,
      cases: { ...s.cases, [id]: patch(s.cases[id] ?? {}) },
    }));
  },

  addManualCase(c: BillingCase) {
    setState((s) => ({ ...s, manualCases: [c, ...s.manualCases] }));
  },

  setConnection(orgId: string, patch: Partial<Connection>) {
    setState((s) => {
      const exists = s.connections.some((c) => c.orgId === orgId);
      const connections = exists
        ? s.connections.map((c) => (c.orgId === orgId ? { ...c, ...patch } : c))
        : [
            ...s.connections,
            {
              orgId,
              status: "connected",
              connectedOn: DEMO_NOW,
              lastSynced: DEMO_NOW,
              recordCount: 0,
              ...patch,
            } as Connection,
          ];
      return { ...s, connections };
    });
  },

  markNotification(id: string, read: boolean) {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read } : n,
      ),
    }));
  },

  markAllNotificationsRead() {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  updateProfile(patch: Partial<Profile>) {
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  },

  updatePrefs(patch: (p: Preferences) => Preferences) {
    setState((s) => ({ ...s, prefs: patch(s.prefs) }));
  },

  signOut() {
    setState((s) => ({ ...s, signedIn: false }));
  },

  signIn() {
    setState((s) => ({ ...s, signedIn: true }));
  },
};
