import { Lock } from "lucide-react";
import { useState } from "react";
import { actions, useAppState } from "../../lib/store";
import { Button } from "../ui/button";
import { Logo } from "./logo";

export function SignedOut() {
  const { profile } = useAppState();
  const [loading, setLoading] = useState(false);
  return (
    <main
      id="main"
      className="flex min-h-dvh items-center justify-center px-4 py-10"
    >
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 text-center shadow-card">
        <Logo className="mx-auto size-10" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">
          You’re signed out
        </h1>
        <p className="mt-2 text-ink-2">
          Your data is still saved in this browser. Sign back in to continue as{" "}
          {profile.preferredName} {profile.lastName}.
        </p>
        <Button
          variant="primary"
          block
          className="mt-6"
          loading={loading}
          icon={<Lock className="size-4" aria-hidden />}
          onClick={() => {
            setLoading(true);
            window.setTimeout(() => actions.signIn(), 700);
          }}
        >
          {loading ? "Signing in…" : "Sign in again"}
        </Button>
      </div>
    </main>
  );
}
