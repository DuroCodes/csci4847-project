import { Search, SearchX, SlidersHorizontal, Sparkle, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { orgById } from "../../../data/organizations";
import { recordCategoryLabels } from "../../../data/records";
import { cx, daysFromToday, monthYear, shortDate } from "../../../lib/format";
import { allRecords } from "../../../lib/selectors";
import { useAppState } from "../../../lib/store";
import { useQueryParam } from "../../../lib/use-query-param";
import type { HealthRecord, RecordCategory } from "../../../lib/types";
import { Button } from "../../ui/button";
import { FilterGroup, SelectField } from "../../ui/fields";
import { List, ListRow, Section } from "../../ui/card";
import { EmptyState, Page, PageHeader } from "../../ui/misc";
import { toneIcons } from "../../ui/status";
import { RecordDetail } from "./record-detail";
import { recordStatus } from "./record-parts";

type CategoryFilter = "all" | RecordCategory;
type DateFilter = "any" | "30" | "180" | "365" | "older";
type GroupBy = "category" | "date";

const PREVIEW = 3;
const categoryOrder: RecordCategory[] = [
  "lab",
  "condition",
  "allergy",
  "procedure",
  "note",
  "visit",
  "immunization",
];

export function RecordsScreen() {
  const s = useAppState();
  const [selected, setSelected] = useQueryParam("id");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [provider, setProvider] = useState("all");
  const [date, setDate] = useState<DateFilter>("any");
  const [groupBy, setGroupBy] = useState<GroupBy>("category");
  const [showFilters, setShowFilters] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const records = allRecords(s);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get(
      "category",
    ) as RecordCategory | null;
    if (p && p in recordCategoryLabels) {
      setCategory(p);
      setShowFilters(true);
    }
  }, []);

  const providers = useMemo(
    () => [...new Set(records.map((r) => r.orgId))],
    [records],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      if (category !== "all" && r.category !== category) return false;
      if (provider !== "all" && r.orgId !== provider) return false;
      if (date !== "any") {
        const age = -daysFromToday(r.date);
        if (date === "older" ? age <= 365 : age > Number(date)) return false;
      }
      if (q) {
        const hay = [
          r.title,
          r.plainTitle,
          r.summary,
          r.clinician,
          orgById(r.orgId)?.name,
          recordCategoryLabels[r.category].label,
          ...(r.results?.map((x) => x.name) ?? []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
  }, [records, query, category, provider, date]);

  const record = selected ? records.find((r) => r.id === selected) : undefined;
  if (record)
    return <RecordDetail record={record} onBack={() => setSelected(null)} />;

  const groups: { key: string; title: string; items: HealthRecord[] }[] =
    groupBy === "category"
      ? categoryOrder
          .map((c) => ({
            key: c,
            title: recordCategoryLabels[c].plural,
            items: filtered.filter((r) => r.category === c),
          }))
          .filter((g) => g.items.length)
      : Object.values(
          filtered.reduce<
            Record<
              string,
              { key: string; title: string; items: HealthRecord[] }
            >
          >((acc, r) => {
            const k = monthYear(r.date);
            (acc[k] ??= { key: k, title: k, items: [] }).items.push(r);
            return acc;
          }, {}),
        );

  const activeFilters =
    (query ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (provider !== "all" ? 1 : 0) +
    (date !== "any" ? 1 : 0);
  const clear = () => {
    setQuery("");
    setCategory("all");
    setProvider("all");
    setDate("any");
  };

  const counts = Object.fromEntries(
    categoryOrder.map((c) => [
      c,
      records.filter((r) => r.category === c).length,
    ]),
  );

  return (
    <Page>
      <PageHeader title="Records" />

      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="record-search" className="sr-only">
              Search records
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3"
              aria-hidden
            />
            <input
              id="record-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="block min-h-11 w-full rounded-lg border border-line-strong bg-surface pl-10 pr-11 text-base shadow-card placeholder:text-ink-3"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-0.5 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-ink-3 hover:text-ink"
                aria-label="Clear search"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </div>
          <button
            type="button"
            aria-expanded={showFilters}
            aria-controls="record-filters"
            onClick={() => setShowFilters((v) => !v)}
            className={cx(
              "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium shadow-card transition-colors",
              showFilters || activeFilters > (query ? 1 : 0)
                ? "border-line-strong bg-sunken text-ink"
                : "border-line-strong bg-surface text-ink hover:bg-sunken",
            )}
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            Filters
          </button>
        </div>
        {showFilters && (
          <div id="record-filters" className="space-y-3">
            <FilterGroup<CategoryFilter>
              label="Record type"
              value={category}
              onChange={setCategory}
              options={[
                { value: "all", label: "All", count: records.length },
                ...categoryOrder.map((c) => ({
                  value: c,
                  label: recordCategoryLabels[c].plural,
                  count: counts[c],
                })),
              ]}
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <SelectField
                label="Provider"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              >
                <option value="all">All providers</option>
                {providers.map((p) => (
                  <option key={p} value={p}>
                    {orgById(p)?.name}
                  </option>
                ))}
              </SelectField>
              <SelectField
                label="Date"
                value={date}
                onChange={(e) => setDate(e.target.value as DateFilter)}
              >
                <option value="any">Any time</option>
                <option value="30">Last 30 days</option>
                <option value="180">Last 6 months</option>
                <option value="365">Last 12 months</option>
                <option value="older">More than a year ago</option>
              </SelectField>
              <SelectField
                label="Group by"
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value as GroupBy)}
              >
                <option value="category">Type</option>
                <option value="date">Month</option>
              </SelectField>
            </div>
          </div>
        )}
      </div>

      <div
        className={cx(
          "flex items-center justify-between gap-3",
          activeFilters > 0 ? "mt-3 min-h-11" : "sr-only",
        )}
      >
        <p className="text-sm text-ink-2" role="status">
          {activeFilters > 0
            ? `${filtered.length} of ${records.length} records`
            : `${records.length} records`}
        </p>
        {activeFilters > 0 && (
          <Button variant="ghost" size="sm" onClick={clear}>
            Clear {activeFilters === 1 ? "filter" : "filters"}
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<SearchX className="size-7" />}
          title="No records match"
          action={
            <Button variant="secondary" onClick={clear}>
              Clear search and filters
            </Button>
          }
        >
          Try a different word, or widen the date range. Records only appear
          here once a provider shares them.
        </EmptyState>
      ) : (
        <div className="mt-8 space-y-12">
          {groups.map((g) => {
            const collapsed =
              activeFilters === 0 &&
              !expanded[g.key] &&
              g.items.length > PREVIEW + 1;
            const shown = collapsed ? g.items.slice(0, PREVIEW) : g.items;
            return (
              <Section key={g.key} id={`grp-${g.key}`} title={g.title}>
                <List>
                  {shown.map((r) => (
                    <RecordRow
                      key={r.id}
                      record={r}
                      showCategory={groupBy === "date"}
                      onOpen={() => setSelected(r.id)}
                    />
                  ))}
                </List>
                {collapsed && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((e) => ({ ...e, [g.key]: true }))
                    }
                    className="-ml-2 mt-1 inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-accent hover:bg-sunken"
                  >
                    Show {g.items.length - PREVIEW} more
                  </button>
                )}
              </Section>
            );
          })}
        </div>
      )}
    </Page>
  );
}

function RecordRow({
  record: r,
  showCategory,
  onOpen,
}: {
  record: HealthRecord;
  showCategory: boolean;
  onOpen: () => void;
}) {
  const raw = recordStatus(r);
  const st =
    raw && raw.label !== "Active"
      ? { ...raw, label: raw.label.split(" · ")[0] }
      : null;
  const sub = [
    showCategory && recordCategoryLabels[r.category].label,
    shortDate(r.date),
    orgById(r.orgId)?.shortName,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <ListRow
      href={`/records?id=${r.id}`}
      onOpen={onOpen}
      title={r.title}
      sub={sub}
      note={r.imported ? "New" : st?.label}
      tone={r.imported ? "accent" : st?.tone}
      icon={
        r.imported ? Sparkle : st ? (st.icon ?? toneIcons[st.tone]) : undefined
      }
    />
  );
}
