import { Input, Select } from "./ui";
import { WebsiteSelect } from "./DataUI";
import type { useFilters } from "../hooks/useFilters";
export function Filters({
  filters: f,
  statuses,
  dates = false,
}: {
  filters: ReturnType<typeof useFilters>;
  statuses: string[];
  dates?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3 border-b border-line p-4 dark:border-slate-800">
      <div className="min-w-48 flex-1">
        <Input
          aria-label="Search records"
          placeholder="Search records…"
          maxLength={100}
          value={f.search}
          onChange={(e) => f.setSearch(e.target.value)}
        />
      </div>
      <WebsiteSelect />
      <Select
        aria-label="Status"
        value={f.status}
        onChange={(e) => f.setStatus(e.target.value)}
      >
        <option value="">All statuses</option>
        {statuses.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </Select>
      {dates && (
        <>
          <label className="grid gap-1 text-sm text-muted">
            From
            <Input
              type="date"
              value={f.from}
              max={f.to || undefined}
              onChange={(e) => f.setFrom(e.target.value)}
            />
          </label>
          <label className="grid gap-1 text-sm text-muted">
            To
            <Input
              type="date"
              value={f.to}
              min={f.from || undefined}
              onChange={(e) => f.setTo(e.target.value)}
            />
          </label>
        </>
      )}
    </div>
  );
}
