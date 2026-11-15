import { medications } from "../../../data/medications";
import { medDisplayState } from "../../../lib/selectors";
import { useAppState } from "../../../lib/store";
import { useQueryParam } from "../../../lib/use-query-param";
import type { Medication } from "../../../lib/types";
import { ButtonLink } from "../../ui/button";
import { List, ListRow, Section } from "../../ui/card";
import { Page, PageHeader } from "../../ui/misc";
import { Callout } from "../../ui/status";
import { MedicationDetail } from "./medication-detail";
import { medStatusMeta } from "./med-status";

export function MedicationsScreen() {
  const s = useAppState();
  const [selected, setSelected] = useQueryParam("id");

  const med = selected ? medications.find((m) => m.id === selected) : undefined;
  if (med)
    return <MedicationDetail med={med} onBack={() => setSelected(null)} />;

  const active = medications.filter((m) => m.status === "active");
  const stopped = medications.filter((m) => m.status === "discontinued");
  const conflict = active.find((m) => medDisplayState(m, s) === "conflict");

  return (
    <Page>
      <PageHeader title="Medications" />

      {conflict && (
        <Callout
          tone="warn"
          headingLevel={2}
          className="mb-10"
          title="Your medication instructions don't match."
          actions={
            <ButtonLink
              href={`/medications?id=${conflict.id}`}
              variant="primary"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                setSelected(conflict.id);
              }}
            >
              Review discrepancy
            </ButtonLink>
          }
        >
          Your records list two different doses of{" "}
          {conflict.name.split(" ")[0].toLowerCase()}. Only your care team can
          say which is right.
        </Callout>
      )}

      <Section id="active-meds" title="Taking now">
        <List>
          {active.map((m) => (
            <MedRow key={m.id} med={m} onOpen={() => setSelected(m.id)} />
          ))}
        </List>
      </Section>

      {stopped.length > 0 && (
        <Section id="stopped-meds" title="Stopped" className="mt-12">
          <List>
            {stopped.map((m) => (
              <MedRow key={m.id} med={m} onOpen={() => setSelected(m.id)} />
            ))}
          </List>
        </Section>
      )}
    </Page>
  );
}

function MedRow({ med, onOpen }: { med: Medication; onOpen: () => void }) {
  const s = useAppState();
  const state = medDisplayState(med, s);
  const meta = medStatusMeta[state];
  const showStatus = state !== "reconciled";
  const [dose, schedule] = (med.dosage ?? "").split(" · ");
  const showDose =
    state === "reconciled" || state === "confirmed" || state === "discontinued";

  return (
    <ListRow
      href={`/medications?id=${med.id}`}
      onOpen={onOpen}
      title={med.name}
      sub={med.brand ?? med.purpose}
      value={showDose ? dose : undefined}
      note={showStatus ? meta.label : schedule}
      tone={showStatus ? meta.tone : "neutral"}
      icon={showStatus ? meta.icon : undefined}
    />
  );
}
