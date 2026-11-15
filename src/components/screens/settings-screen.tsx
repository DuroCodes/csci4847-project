import { Download, LogOut, RotateCcw } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { orgById } from "../../data/organizations";
import { fullDate } from "../../lib/format";
import { actions, getState, resetState, useAppState } from "../../lib/store";
import type { Preferences, Profile } from "../../lib/types";
import { Button } from "../ui/button";
import { HeaderLink, List, ListRow, Section } from "../ui/card";
import { Dialog } from "../ui/dialog";
import { FilterGroup, Switch, TextField } from "../ui/fields";
import { DataList, OrgMark, Page, PageHeader } from "../ui/misc";
import { useToast } from "../ui/toast";
import { connStatusMeta } from "./connections/conn-status";

const notifyLabels: {
  key: keyof Preferences["notify"];
  label: string;
  description: string;
}[] = [
  {
    key: "medication",
    label: "Medication safety",
    description:
      "When instructions from different sources don’t match. Recommended.",
  },
  {
    key: "lab",
    label: "New results",
    description: "Lab, imaging, and test results.",
  },
  {
    key: "appointment",
    label: "Appointments",
    description: "Reminders, check-in, and changes.",
  },
  {
    key: "claim",
    label: "Insurance decisions",
    description: "Claims processed, denied, or needing information.",
  },
  {
    key: "bill",
    label: "Bills",
    description: "New bills and upcoming due dates.",
  },
  {
    key: "connection",
    label: "Connections",
    description: "When a portal needs you to sign in again.",
  },
];

export function SettingsScreen() {
  const s = useAppState();
  const toast = useToast();
  const [resetOpen, setResetOpen] = useState(false);
  const setPrefs = (patch: Partial<Preferences>) =>
    actions.updatePrefs((p) => ({ ...p, ...patch }));

  const download = () => {
    const blob = new Blob([JSON.stringify(getState(), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tessera-demo-data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast({ message: "Downloaded a copy of your data." });
  };

  return (
    <Page>
      <PageHeader title="Settings" />
      <div className="space-y-12">
        <ProfileSection profile={s.profile} />

        <Section id="accessibility" title="Display">
          <div className="space-y-5 pt-4">
            <div>
              <p className="mb-2 text-sm font-medium text-ink">Theme</p>
              <FilterGroup
                label="Theme"
                value={s.prefs.theme}
                onChange={(theme) => setPrefs({ theme })}
                options={[
                  { value: "system", label: "Device" },
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                ]}
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-ink">Text size</p>
              <FilterGroup
                label="Text size"
                value={s.prefs.textSize}
                onChange={(textSize) => setPrefs({ textSize })}
                options={[
                  { value: "default", label: "Default" },
                  { value: "large", label: "Large" },
                  { value: "larger", label: "Larger" },
                ]}
              />
            </div>
          </div>
          <div className="mt-2 divide-y divide-line">
            <Switch
              checked={s.prefs.reduceMotion}
              onChange={(v) => setPrefs({ reduceMotion: v })}
              label="Reduce motion"
              description="Turns off animations and sliding panels."
            />
            <Switch
              checked={s.prefs.highContrast}
              onChange={(v) => setPrefs({ highContrast: v })}
              label="Higher contrast"
              description="Darker text and stronger borders."
            />
          </div>
        </Section>

        <Section id="notifications" title="Notifications">
          <div className="divide-y divide-line">
            {notifyLabels.map((n) => (
              <Switch
                key={n.key}
                checked={s.prefs.notify[n.key]}
                onChange={(v) => {
                  actions.updatePrefs((p) => ({
                    ...p,
                    notify: { ...p.notify, [n.key]: v },
                  }));
                  if (!v && n.key === "medication")
                    toast({
                      message:
                        "Medication safety alerts are off. Mismatches will still be flagged on the Medications page.",
                      tone: "info",
                    });
                }}
                label={n.label}
                description={n.description}
              />
            ))}
          </div>
          <h3 className="mt-8 border-b border-line pb-2 text-sm font-medium text-ink-3">
            How to reach me
          </h3>
          <div className="divide-y divide-line">
            <Switch
              checked={s.prefs.channels.push}
              onChange={(v) =>
                actions.updatePrefs((p) => ({
                  ...p,
                  channels: { ...p.channels, push: v },
                }))
              }
              label="In the app"
            />
            <Switch
              checked={s.prefs.channels.email}
              onChange={(v) =>
                actions.updatePrefs((p) => ({
                  ...p,
                  channels: { ...p.channels, email: v },
                }))
              }
              label="Email"
              description={s.profile.email}
            />
            <Switch
              checked={s.prefs.channels.sms}
              onChange={(v) =>
                actions.updatePrefs((p) => ({
                  ...p,
                  channels: { ...p.channels, sms: v },
                }))
              }
              label="Text message"
              description={s.profile.phone}
            />
          </div>
          <p className="mt-2 text-sm text-ink-3">
            Emails and texts never include test results or diagnoses, only a
            prompt to sign in.
          </p>
        </Section>

        <Section
          id="accounts"
          title="Connected accounts"
          action={<HeaderLink href="/connections">Manage</HeaderLink>}
        >
          <List>
            {s.connections.map((c) => {
              const meta = connStatusMeta[c.status];
              const flagged = c.status !== "connected";
              return (
                <ListRow
                  key={c.orgId}
                  href={`/connections?id=${c.orgId}`}
                  leading={<OrgMark orgId={c.orgId} size="sm" />}
                  title={orgById(c.orgId)?.name}
                  note={meta.label}
                  tone={meta.tone}
                  icon={flagged ? meta.icon : undefined}
                />
              );
            })}
          </List>
        </Section>

        <Section id="privacy" title="Privacy & data">
          <ul className="mt-4 space-y-1.5 text-sm text-ink-2">
            <li>
              Tessera only reads from the portals you connect. It can’t change
              records, prescriptions, or bills.
            </li>
            <li>
              Nothing is shared with employers, advertisers, or other
              organizations.
            </li>
            <li>Your data stays in this browser.</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              icon={<Download className="size-4" aria-hidden />}
              onClick={download}
            >
              Download my data
            </Button>
            <Button
              variant="secondary"
              icon={<RotateCcw className="size-4" aria-hidden />}
              onClick={() => setResetOpen(true)}
            >
              Reset data
            </Button>
          </div>
        </Section>

        <Section id="sign-out" title="Sign out">
          <p className="mt-4 text-sm text-ink-3">
            Your changes stay saved on this device.
          </p>
          <Button
            variant="danger"
            className="mt-4"
            icon={<LogOut className="size-4" aria-hidden />}
            onClick={() => actions.signOut()}
          >
            Sign out
          </Button>
        </Section>
      </div>

      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        size="sm"
        title="Reset all data?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                resetState();
                setResetOpen(false);
                toast({ message: "Data reset to the starting scenario." });
              }}
            >
              Reset
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-2">
          This puts every screen back to its starting state: the medication
          mismatch, the denied claim, and Horizon’s expired access all return.
          Your accessibility settings are reset too.
        </p>
      </Dialog>
    </Page>
  );
}

function ProfileSection({ profile }: { profile: Profile }) {
  const toast = useToast();
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState<Partial<Record<keyof Profile, string>>>(
    {},
  );
  useEffect(() => setDraft(profile), [profile]);

  const dirty = (["preferredName", "email", "phone", "pronouns"] as const).some(
    (k) => draft[k] !== profile[k],
  );
  const set = (k: keyof Profile) => (e: { target: { value: string } }) =>
    setDraft((d) => ({ ...d, [k]: e.target.value }));

  const save = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(draft.email.trim()))
      next.email = "Enter an email address like name@example.com.";
    if (draft.phone.replace(/\D/g, "").length < 10)
      next.phone = "Enter a 10-digit phone number.";
    setErrors(next);
    if (Object.keys(next).length) return;
    actions.updateProfile({
      preferredName: draft.preferredName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
      pronouns: draft.pronouns.trim(),
    });
    toast({ message: "Profile saved." });
  };

  return (
    <Section id="profile" title="Profile">
      <DataList
        items={[
          {
            label: "Legal name",
            value: `${profile.firstName} ${profile.lastName}`,
          },
          { label: "Date of birth", value: fullDate(profile.dob) },
        ]}
      />
      <p className="mb-6 mt-1 text-sm text-ink-3">
        These come from your providers’ records. To correct them, contact the
        provider.
      </p>
      <form onSubmit={save} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Preferred name"
            optional
            value={draft.preferredName}
            onChange={set("preferredName")}
            autoComplete="nickname"
          />
          <TextField
            label="Pronouns"
            optional
            value={draft.pronouns}
            onChange={set("pronouns")}
          />
          <TextField
            label="Email"
            type="email"
            value={draft.email}
            onChange={set("email")}
            error={errors.email}
            autoComplete="email"
          />
          <TextField
            label="Mobile phone"
            type="tel"
            value={draft.phone}
            onChange={set("phone")}
            error={errors.phone}
            autoComplete="tel"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="primary" disabled={!dirty}>
            Save changes
          </Button>
          {dirty && (
            <Button
              variant="ghost"
              onClick={() => {
                setDraft(profile);
                setErrors({});
              }}
            >
              Discard
            </Button>
          )}
        </div>
      </form>
    </Section>
  );
}
