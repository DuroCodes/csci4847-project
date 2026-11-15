import {
  ArrowLeft,
  Check,
  ChevronRight,
  CircleCheck,
  CloudOff,
  EyeOff,
  Hospital,
  Landmark,
  LoaderCircle,
  Lock,
  Microscope,
  PencilOff,
  Pill,
  Receipt,
  Search,
  ShieldCheck,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  categoryLabels,
  orgById,
  organizations,
} from "../../../data/organizations";
import { cx, demoNow, shortDate } from "../../../lib/format";
import { isConnected } from "../../../lib/selectors";
import { actions, useAppState } from "../../../lib/store";
import type { OrgCategory, Organization } from "../../../lib/types";
import { Logo } from "../../shell/logo";
import { Button } from "../../ui/button";
import { Dialog } from "../../ui/dialog";
import { TextField } from "../../ui/fields";
import { OrgMark, Spinner } from "../../ui/misc";
import { Callout, StatusBadge } from "../../ui/status";
import { useToast } from "../../ui/toast";

type Step =
  | "category"
  | "search"
  | "checking"
  | "unavailable"
  | "consent"
  | "auth"
  | "verifying"
  | "connected"
  | "syncing"
  | "done";

const categoryIcons: Record<OrgCategory, LucideIcon> = {
  hospital: Hospital,
  clinic: Stethoscope,
  pharmacy: Pill,
  insurance: Landmark,
  "lab-imaging": Microscope,
  billing: Receipt,
};

const syncPhases = [
  "Confirming your identity",
  "Importing records",
  "Checking medications",
  "Matching bills and claims",
];

export interface FlowStart {
  category?: OrgCategory;
  orgId?: string;
  reauth?: boolean;
}

export function AddConnectionFlow({
  open,
  onClose,
  start,
}: {
  open: boolean;
  onClose: () => void;
  start: FlowStart;
}) {
  const s = useAppState();
  const toast = useToast();
  const [step, setStep] = useState<Step>("category");
  const [category, setCategory] = useState<OrgCategory | null>(null);
  const [query, setQuery] = useState("");
  const [org, setOrg] = useState<Organization | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<{ u?: string; p?: string }>(
    {},
  );
  const [attempts, setAttempts] = useState(0);
  const [phase, setPhase] = useState(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) =>
    timers.current.push(window.setTimeout(fn, ms));

  useEffect(() => {
    if (!open) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const o = start.orgId ? (orgById(start.orgId) ?? null) : null;
    setOrg(o);
    setCategory(start.category ?? o?.category ?? null);
    setQuery("");
    setUsername("");
    setPassword("");
    setAuthError(undefined);
    setFieldErrors({});
    setAttempts(0);
    setPhase(0);
    setStep(
      start.reauth && o
        ? "auth"
        : o
          ? "consent"
          : start.category
            ? "search"
            : "category",
    );
    return () => timers.current.forEach(clearTimeout);
  }, [open, start]);

  const choose = (o: Organization) => {
    setOrg(o);
    if (o.outcome === "unavailable") {
      setStep("checking");
      later(() => setStep("unavailable"), 1100);
    } else setStep("consent");
  };

  const signIn = (e: React.FormEvent) => {
    e.preventDefault();
    const fe: typeof fieldErrors = {};
    if (!username.trim()) fe.u = "Enter your username.";
    if (!password) fe.p = "Enter your password.";
    setFieldErrors(fe);
    if (fe.u || fe.p) return;
    setAuthError(undefined);
    setStep("verifying");
    later(() => {
      if (org!.outcome === "credentials" && attempts === 0) {
        setAttempts(1);
        setPassword("");
        setAuthError(
          "That username and password didn’t match this portal. Check them and try again.",
        );
        setStep("auth");
        return;
      }
      setStep("connected");
      later(() => {
        setStep("syncing");
        syncPhases.forEach((_, i) =>
          later(() => setPhase(i + 1), 700 * (i + 1)),
        );
        later(
          () => {
            const now = demoNow().toISOString();
            actions.setConnection(org!.id, {
              status: "connected",
              lastSynced: now,
              message: undefined,
              ...(start.reauth
                ? {}
                : {
                    connectedOn: now,
                    recordCount: Math.max(org!.sampleRecords.length, 1),
                  }),
            });
            if (start.reauth) {
              const n = s.notifications.find(
                (x) => x.kind === "connection" && x.href.includes(org!.id),
              );
              if (n) actions.markNotification(n.id, true);
            }
            setStep("done");
          },
          700 * syncPhases.length + 400,
        );
      }, 1100);
    }, 1200);
  };

  const finish = () => {
    if (step === "done")
      toast({
        message: start.reauth
          ? `${org?.shortName} reconnected.`
          : `${org?.name} is connected.`,
      });
    onClose();
  };

  const results = organizations
    .filter(
      (o) =>
        (!category || o.category === category) &&
        o.name.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const titles: Record<Step, string> = {
    category: "Add a connection",
    search: category
      ? `Find your ${categoryLabels[category].label.toLowerCase()}`
      : "Find your provider",
    checking: "Contacting provider",
    unavailable: "Provider unavailable",
    consent: "Review what you’ll share",
    auth: org ? `Sign in to ${org.portalName}` : "Sign in",
    verifying: "Signing in",
    connected: "Connected",
    syncing: "Importing your records",
    done: start.reauth ? "Reconnected" : "Connection added",
  };

  const canGoBack =
    ["search", "consent", "auth", "unavailable"].includes(step) &&
    !(start.reauth && step === "auth");
  const back = () => {
    if (step === "search") setStep("category");
    else if (step === "consent" || step === "unavailable")
      setStep(start.orgId ? "consent" : "search");
    else if (step === "auth") setStep("consent");
  };

  return (
    <Dialog open={open} onClose={finish} title={titles[step]}>
      {canGoBack && !(step === "consent" && start.orgId) && (
        <button
          type="button"
          onClick={back}
          className="-ml-2 -mt-1 mb-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-ink-3 hover:bg-sunken hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden /> Back
        </button>
      )}

      {step === "category" && (
        <div>
          <p className="text-sm text-ink-2">
            What kind of organization do you want to connect?
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {(Object.keys(categoryLabels) as OrgCategory[]).map((c) => {
              const Icon = categoryIcons[c];
              return (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory(c);
                      setStep("search");
                    }}
                    className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-line bg-surface p-3 text-left shadow-card transition-colors hover:bg-sunken"
                  >
                    <Icon className="size-5 shrink-0 text-ink-2" aria-hidden />
                    <span className="min-w-0">
                      <span className="block font-medium text-ink">
                        {categoryLabels[c].plural}
                      </span>
                      <span className="block text-sm text-ink-3">
                        {categoryLabels[c].hint}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {step === "search" && (
        <div>
          <div className="relative">
            <label htmlFor="org-search" className="sr-only">
              Search by name
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3"
              aria-hidden
            />
            <input
              id="org-search"
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name"
              className="block min-h-11 w-full rounded-lg border border-line-strong bg-surface pl-10 pr-3 text-base shadow-card placeholder:text-ink-3"
            />
          </div>
          <p className="mt-2 text-sm text-ink-3" role="status">
            {results.length
              ? `${results.length} ${results.length === 1 ? "organization" : "organizations"}`
              : "No matches"}
            {category && (
              <>
                {" "}
                in {categoryLabels[category].plural.toLowerCase()} ·{" "}
                <button
                  type="button"
                  className="font-medium text-accent hover:underline underline-offset-4"
                  onClick={() => setCategory(null)}
                >
                  search all types
                </button>
              </>
            )}
          </p>
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
            {results.map((o) => {
              const connected = isConnected(s, o.id);
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    disabled={connected}
                    onClick={() => choose(o)}
                    className="flex min-h-16 w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-sunken disabled:cursor-default disabled:hover:bg-transparent"
                  >
                    <OrgMark orgId={o.id} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-ink">
                        {o.name}
                      </span>
                      <span className="block text-sm text-ink-3">
                        {o.kindLabel} · {o.city}
                      </span>
                    </span>
                    {connected ? (
                      <StatusBadge tone="success">Connected</StatusBadge>
                    ) : o.outcome === "unavailable" ? (
                      <StatusBadge tone="warn" icon={CloudOff}>
                        Connection issues
                      </StatusBadge>
                    ) : (
                      <ChevronRight className="size-4 text-ink-3" aria-hidden />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {results.length === 0 && (
            <p className="mt-3 text-sm text-ink-2">
              Can’t find it? You can still add their bills by hand from Billing
              & insurance.
            </p>
          )}
        </div>
      )}

      {step === "checking" && org && (
        <div
          className="flex flex-col items-center py-8 text-center"
          role="status"
        >
          <OrgMark orgId={org.id} size="lg" />
          <Spinner className="mt-5" label={`Contacting ${org.portalName}…`} />
        </div>
      )}

      {step === "unavailable" && org && (
        <div>
          <Callout
            tone="warn"
            icon={CloudOff}
            title={`${org.name} isn’t responding right now`}
          >
            Their patient portal is temporarily unavailable. This is a problem
            on their side, not with your account. Most outages clear within a
            few hours.
          </Callout>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button
              variant="primary"
              onClick={() => {
                setStep("checking");
                later(() => setStep("unavailable"), 1100);
              }}
            >
              Try again
            </Button>
            <Button variant="secondary" onClick={() => setStep("search")}>
              Choose a different provider
            </Button>
          </div>
        </div>
      )}

      {step === "consent" && org && (
        <div>
          <div
            className="flex items-center justify-center gap-3 py-2"
            aria-hidden
          >
            <span className="inline-flex size-14 items-center justify-center rounded-full border border-line bg-surface">
              <Logo className="size-8" />
            </span>
            <span className="flex gap-1">
              <span className="size-1.5 rounded-full bg-line-strong" />
              <span className="size-1.5 rounded-full bg-line-strong" />
              <span className="size-1.5 rounded-full bg-line-strong" />
            </span>
            <OrgMark orgId={org.id} size="lg" />
          </div>
          <p className="mt-3 text-center text-xl font-semibold text-ink">
            {start.reauth ? "Reconnect" : "Connect"} {org.name}
          </p>
          <p className="text-center text-sm text-ink-3">
            You’ll sign in on {org.portalName}. Tessera never sees your
            password.
          </p>

          <div className="mt-5 rounded-xl border border-line p-4">
            <h3 className="flex items-center gap-2 font-medium text-ink">
              <ShieldCheck className="size-4 text-ink-3" aria-hidden /> Tessera
              will be able to read
            </h3>
            <ul className="mt-2 space-y-1.5">
              {org.shares.map((x) => (
                <li key={x} className="flex gap-2 text-sm text-ink-2">
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-accent"
                    aria-hidden
                  />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <ul className="mt-3 space-y-2 px-1 text-sm text-ink-2">
            <li className="flex gap-2">
              <PencilOff
                className="mt-0.5 size-4 shrink-0 text-ink-3"
                aria-hidden
              />
              Tessera can’t change your records, prescriptions, or appointments.
            </li>
            <li className="flex gap-2">
              <EyeOff
                className="mt-0.5 size-4 shrink-0 text-ink-3"
                aria-hidden
              />
              Your information isn’t sold or shared with advertisers.
            </li>
            <li className="flex gap-2">
              <Lock className="mt-0.5 size-4 shrink-0 text-ink-3" aria-hidden />
              You can disconnect at any time from Connections.
            </li>
          </ul>
          <Button
            variant="primary"
            block
            className="mt-5"
            onClick={() => setStep("auth")}
          >
            Continue to {org.portalName}
          </Button>
        </div>
      )}

      {(step === "auth" || step === "verifying") && org && (
        <form onSubmit={signIn} noValidate>
          {start.reauth && (
            <Callout tone="warn" className="mb-4" title="Your access expired">
              Sign in again to keep it syncing for another 12 months.
            </Callout>
          )}
          <div className="overflow-hidden rounded-xl border border-line">
            <div className="flex items-center gap-3 border-b border-line bg-sunken px-4 py-3">
              <OrgMark orgId={org.id} />
              <div>
                <p className="font-medium text-ink">{org.portalName}</p>
                <p className="text-sm text-ink-2">Secure sign-in</p>
              </div>
            </div>
            <div className="space-y-4 p-4">
              {authError && (
                <p
                  role="alert"
                  className="rounded-lg border border-danger-line bg-danger-soft px-3 py-2.5 text-sm font-medium text-danger"
                >
                  {authError}
                </p>
              )}
              <TextField
                label="Username"
                autoComplete="off"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                error={fieldErrors.u}
                disabled={step === "verifying"}
              />
              <TextField
                label="Password"
                type="password"
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.p}
                disabled={step === "verifying"}
              />
              <Button
                type="submit"
                variant="primary"
                block
                disabled={step === "verifying"}
                aria-busy={step === "verifying" || undefined}
                className="relative"
              >
                {step === "verifying" && (
                  <LoaderCircle
                    className="absolute left-4 size-4 animate-spin"
                    aria-hidden
                  />
                )}
                Sign in and allow access
              </Button>
            </div>
          </div>
        </form>
      )}

      {step === "connected" && org && (
        <div
          className="flex flex-col items-center py-6 text-center"
          role="status"
        >
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-success-soft text-success ring-1 ring-success-line">
            <CircleCheck className="size-8" aria-hidden />
          </span>
          <p className="mt-4 text-xl font-semibold">
            {start.reauth ? "Reconnected" : `Connected to ${org.name}`}
          </p>
          <p className="text-ink-3">Getting your records ready…</p>
        </div>
      )}

      {step === "syncing" && org && (
        <div className="py-2">
          <div className="flex items-center gap-3">
            <OrgMark orgId={org.id} size="lg" />
            <div>
              <p className="font-medium text-ink">{org.name}</p>
              <p className="text-sm text-ink-3">
                This usually takes less than a minute.
              </p>
            </div>
          </div>
          <ol className="mt-5 space-y-3" aria-live="polite">
            {syncPhases.map((p, i) => {
              const done = phase > i;
              const current = phase === i;
              return (
                <li key={p} className="flex items-center gap-3">
                  <span className="inline-flex size-6 shrink-0 items-center justify-center">
                    {done ? (
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-ink text-canvas">
                        <Check className="size-3.5" aria-hidden />
                      </span>
                    ) : current ? (
                      <Spinner className="[&_svg]:size-6" />
                    ) : (
                      <span
                        className="size-6 rounded-full border-2 border-line-strong"
                        aria-hidden
                      />
                    )}
                  </span>
                  <span
                    className={cx(
                      "text-sm",
                      done || current ? "text-ink" : "text-ink-3",
                    )}
                  >
                    {p}
                    <span className="sr-only">
                      {done ? " — done" : current ? " — in progress" : ""}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {step === "done" && org && (
        <div>
          <div className="flex items-center gap-3 rounded-xl border border-success-line bg-success-soft p-3.5">
            <OrgMark orgId={org.id} />
            <div className="min-w-0">
              <p className="font-medium text-ink">{org.name}</p>
              <p className="flex items-center gap-1.5 text-sm font-medium text-success">
                <CircleCheck className="size-4" aria-hidden /> Connected ·
                synced just now
              </p>
            </div>
          </div>
          {start.reauth ? (
            <p className="mt-4 text-sm text-ink-2">
              No new claim decisions since Oct 21. Your Holter monitor claim is
              still processing. We’ll notify you when Horizon decides.
            </p>
          ) : (
            <>
              <h3 className="mt-5 font-medium text-ink">
                Sample of what we imported
              </h3>
              {org.sampleRecords.length ? (
                <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
                  {org.sampleRecords.map((r) => (
                    <li key={r.title} className="px-3.5 py-3">
                      <p className="flex flex-wrap justify-between gap-x-3 font-medium text-ink">
                        {r.title}
                        <span className="text-sm font-normal text-ink-3">
                          {shortDate(r.date)}
                        </span>
                      </p>
                      <p className="text-sm text-ink-3">{r.detail}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-ink-3">
                  No records yet. New information will appear as {org.shortName}{" "}
                  shares it.
                </p>
              )}
              <p className="mt-3 text-sm text-ink-3">
                Records from this connection now appear in your health records.
              </p>
            </>
          )}
          <Button variant="primary" block className="mt-5" onClick={finish}>
            Done
          </Button>
        </div>
      )}
    </Dialog>
  );
}
