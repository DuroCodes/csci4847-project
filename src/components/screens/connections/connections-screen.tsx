import { KeyRound, Plus, RefreshCw, ShieldCheck, Unplug } from "lucide-react";
import { useEffect, useState } from "react";
import { categoryLabels, orgById } from "../../../data/organizations";
import { demoNow, fullDate, plural, syncTime } from "../../../lib/format";
import { allRecords, isConnected } from "../../../lib/selectors";
import { actions, useAppState } from "../../../lib/store";
import { useQueryParam } from "../../../lib/use-query-param";
import type { Connection, OrgCategory } from "../../../lib/types";
import { Button } from "../../ui/button";
import { List, ListRow, Section } from "../../ui/card";
import { Dialog } from "../../ui/dialog";
import {
  BackLink,
  DataList,
  Disclosure,
  OrgMark,
  Page,
  PageHeader,
} from "../../ui/misc";
import { Callout, StatusText } from "../../ui/status";
import { useToast } from "../../ui/toast";
import { AddConnectionFlow, type FlowStart } from "./add-connection-flow";
import { connStatusMeta } from "./conn-status";

const unlinked = [
  { orgId: "clearview", reason: "You entered a paper bill from them" },
  { orgId: "metro-path", reason: "Mentioned on a Horizon statement" },
  { orgId: "cedar", reason: "You entered a prescription label" },
];

export function ConnectionsScreen() {
  const s = useAppState();
  const toast = useToast();
  const [selected, setSelected] = useQueryParam("id");
  const [flowOpen, setFlowOpen] = useState(false);
  const [flowStart, setFlowStart] = useState<FlowStart>({});

  const openFlow = (start: FlowStart) => {
    setFlowStart(start);
    setFlowOpen(true);
  };

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const add = p.get("add");
    const connect = p.get("connect");
    if (connect && orgById(connect)) openFlow({ orgId: connect });
    else if (add !== null)
      openFlow(add in categoryLabels ? { category: add as OrgCategory } : {});
  }, []);

  const refresh = (c: Connection) => {
    actions.setConnection(c.orgId, { status: "syncing" });
    window.setTimeout(() => {
      actions.setConnection(c.orgId, {
        status: "connected",
        lastSynced: demoNow().toISOString(),
      });
      toast({
        message: `${orgById(c.orgId)?.shortName} is up to date. No new records.`,
      });
    }, 1600);
  };

  const conn = selected
    ? s.connections.find((c) => c.orgId === selected)
    : undefined;

  const active = s.connections.filter((c) => c.status !== "disconnected");
  const issues = active.filter(
    (c) => c.status === "needs-reauth" || c.status === "error",
  );
  const disconnected = s.connections.filter((c) => c.status === "disconnected");
  const groups = (Object.keys(categoryLabels) as OrgCategory[])
    .map((cat) => ({
      cat,
      items: active.filter((c) => orgById(c.orgId)?.category === cat),
    }))
    .filter((g) => g.items.length);
  const suggestions = unlinked.filter((u) => !isConnected(s, u.orgId));

  return (
    <Page>
      {conn ? (
        <ConnectionDetail
          conn={conn}
          onBack={() => setSelected(null)}
          onRefresh={() => refresh(conn)}
          onReconnect={() =>
            openFlow({
              orgId: conn.orgId,
              reauth: conn.status === "needs-reauth",
            })
          }
        />
      ) : (
        <>
          <PageHeader
            title="Connections"
            description={`${plural(active.length, "account")} connected`}
            actions={
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="size-4" aria-hidden />}
                onClick={() => openFlow({})}
              >
                Add
              </Button>
            }
          />

          {issues.length > 0 && (
            <div className="mb-10 space-y-3">
              {issues.map((c) => (
                <Callout
                  key={c.orgId}
                  tone="warn"
                  icon={KeyRound}
                  title={`Reconnect ${orgById(c.orgId)?.name}`}
                  actions={
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => openFlow({ orgId: c.orgId, reauth: true })}
                    >
                      Reconnect
                    </Button>
                  }
                >
                  {c.message}
                </Callout>
              ))}
            </div>
          )}

          <div className="space-y-12">
            {groups.map((g) => (
              <Section
                key={g.cat}
                id={`cat-${g.cat}`}
                title={categoryLabels[g.cat].plural}
              >
                <List>
                  {g.items.map((c) => (
                    <ConnectionRow
                      key={c.orgId}
                      conn={c}
                      onOpen={() => setSelected(c.orgId)}
                    />
                  ))}
                </List>
              </Section>
            ))}

            {disconnected.length > 0 && (
              <Section id="cat-disconnected" title="Disconnected">
                <List>
                  {disconnected.map((c) => (
                    <ConnectionRow
                      key={c.orgId}
                      conn={c}
                      onOpen={() => setSelected(c.orgId)}
                    />
                  ))}
                </List>
              </Section>
            )}

            {suggestions.length > 0 && (
              <Section id="suggested" title="Found in your records">
                <List>
                  {suggestions.map((u) => (
                    <ListRow
                      key={u.orgId}
                      href={`/connections?connect=${u.orgId}`}
                      onOpen={() => openFlow({ orgId: u.orgId })}
                      leading={<OrgMark orgId={u.orgId} />}
                      title={orgById(u.orgId)!.name}
                      sub={u.reason}
                      note="Connect"
                      tone="accent"
                      icon={Plus}
                    />
                  ))}
                </List>
              </Section>
            )}

            <div className="divide-y divide-line border-y border-line">
              <Disclosure title="How connections work">
                <ul className="space-y-2 text-sm text-ink-2">
                  <li>
                    You sign in on each organization’s own portal. Tessera never
                    stores those passwords.
                  </li>
                  <li>
                    Access is read-only. Tessera can’t change your records,
                    prescriptions, or bills.
                  </li>
                  <li>Most portals ask you to sign in again once a year.</li>
                </ul>
              </Disclosure>
            </div>
          </div>
        </>
      )}

      <AddConnectionFlow
        open={flowOpen}
        onClose={() => setFlowOpen(false)}
        start={flowStart}
      />
    </Page>
  );
}

function ConnectionRow({
  conn,
  onOpen,
}: {
  conn: Connection;
  onOpen: () => void;
}) {
  const org = orgById(conn.orgId)!;
  const meta = connStatusMeta[conn.status];
  const flagged = conn.status !== "connected";
  return (
    <ListRow
      href={`/connections?id=${conn.orgId}`}
      onOpen={onOpen}
      leading={<OrgMark orgId={conn.orgId} />}
      title={org.name}
      sub={`${conn.status === "disconnected" ? "Not syncing" : `Synced ${syncTime(conn.lastSynced)}`} · ${plural(conn.recordCount, "record")}`}
      note={flagged ? meta.label : undefined}
      tone={meta.tone}
      icon={flagged ? meta.icon : undefined}
    />
  );
}

function ConnectionDetail({
  conn,
  onBack,
  onRefresh,
  onReconnect,
}: {
  conn: Connection;
  onBack: () => void;
  onRefresh: () => void;
  onReconnect: () => void;
}) {
  const s = useAppState();
  const toast = useToast();
  const org = orgById(conn.orgId)!;
  const meta = connStatusMeta[conn.status];
  const [confirmOpen, setConfirmOpen] = useState(false);
  const records = allRecords(s)
    .filter((r) => r.orgId === conn.orgId)
    .slice(0, 5);
  const syncing = conn.status === "syncing";

  return (
    <>
      <BackLink onClick={onBack}>Connections</BackLink>
      <header className="mb-8">
        <OrgMark orgId={org.id} size="lg" />
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-ink">
          {org.name}
        </h1>
        <p className="mt-1 text-sm text-ink-3">
          {org.kindLabel} · {org.city}
        </p>
        <div className="mt-3">
          <StatusText
            tone={meta.tone}
            icon={meta.icon}
            className={syncing ? "[&_svg]:animate-spin" : undefined}
          >
            {meta.label}
          </StatusText>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {conn.status === "connected" || syncing ? (
            <Button
              variant="secondary"
              disabled={syncing}
              loading={syncing}
              icon={<RefreshCw className="size-4" aria-hidden />}
              onClick={onRefresh}
            >
              Refresh now
            </Button>
          ) : (
            <Button variant="primary" onClick={onReconnect}>
              Reconnect
            </Button>
          )}
          {conn.status !== "disconnected" && (
            <Button
              variant="danger"
              icon={<Unplug className="size-4" aria-hidden />}
              onClick={() => setConfirmOpen(true)}
            >
              Disconnect
            </Button>
          )}
        </div>
      </header>

      <div className="space-y-12">
        {conn.status === "needs-reauth" && (
          <Callout tone="warn" icon={KeyRound} title="Sign-in expired">
            {conn.message} Everything imported before then is still here.
          </Callout>
        )}
        {conn.status === "disconnected" && (
          <Callout tone="neutral" icon={Unplug} title="Not syncing">
            Records imported before you disconnected are still shown, labeled
            with this source.
          </Callout>
        )}

        <Section id="conn-details" title="Connection">
          <DataList
            items={[
              { label: "Portal", value: org.portalName },
              { label: "Connected since", value: fullDate(conn.connectedOn) },
              { label: "Last synced", value: syncTime(conn.lastSynced) },
              { label: "Records imported", value: conn.recordCount },
            ]}
          />
        </Section>

        {records.length > 0 && (
          <Section id="conn-records" title="Recent records">
            <List>
              {records.map((r) => (
                <ListRow
                  key={r.id}
                  href={`/records?id=${r.id}`}
                  title={r.title}
                  sub={r.summary}
                />
              ))}
            </List>
          </Section>
        )}

        <div className="divide-y divide-line border-y border-line">
          <Disclosure title="What Tessera can read">
            <ul className="space-y-1.5">
              {org.shares.map((x) => (
                <li key={x} className="flex gap-2 text-sm text-ink-2">
                  <ShieldCheck
                    className="mt-0.5 size-4 shrink-0 text-ink-3"
                    aria-hidden
                  />{" "}
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-3">
              Read-only. Tessera can’t change anything in {org.shortName}’s
              systems.
            </p>
          </Disclosure>
        </div>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        size="sm"
        title={`Disconnect ${org.shortName}?`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Keep connected
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const prev = conn.status;
                actions.setConnection(conn.orgId, { status: "disconnected" });
                setConfirmOpen(false);
                toast({
                  message: `${org.shortName} disconnected.`,
                  action: {
                    label: "Undo",
                    onClick: () =>
                      actions.setConnection(conn.orgId, { status: prev }),
                  },
                });
              }}
            >
              Disconnect
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-2">
          Tessera will stop syncing with {org.portalName}. New results, bills,
          and appointments from {org.shortName} won’t appear until you
          reconnect.
        </p>
        <p className="mt-2 text-sm text-ink-2">
          Records already imported stay visible and labeled with their source.
        </p>
      </Dialog>
    </>
  );
}
