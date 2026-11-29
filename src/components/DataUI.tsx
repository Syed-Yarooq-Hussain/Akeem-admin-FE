import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { useWebsiteFilter } from "../context/WebsiteContext";
import { useWebsites } from "../hooks/useData";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  LoadingRows,
  Select,
} from "./ui";
import { getErrorMessage } from "../utils/format";

export function QueryState<T>({
  query,
  children,
}: {
  query: UseQueryResult<T>;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <LoadingRows />;
  if (query.isError)
    return (
      <ErrorState
        message={getErrorMessage(query.error)}
        retry={() => void query.refetch()}
      />
    );
  return <>{children(query.data)}</>;
}
export function WebsiteSelect() {
  const { websiteId, setWebsiteId } = useWebsiteFilter();
  const sites = useWebsites();
  return (
    <Select
      aria-label="Website"
      value={websiteId}
      onChange={(e) => setWebsiteId(e.target.value)}
    >
      <option value="all">All websites</option>
      {sites.data?.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </Select>
  );
}
export function Status({ value }: { value: string }) {
  return (
    <Badge
      tone={
        ["Published", "Resolved", "Hired", "active"].includes(value)
          ? "green"
          : ["Rejected", "Closed", "Spam"].includes(value)
            ? "red"
            : ["New", "Shortlisted"].includes(value)
              ? "purple"
              : "gray"
      }
    >
      {value}
    </Badge>
  );
}
export function Pagination({
  page,
  total,
  limit = 10,
  onChange,
}: {
  page: number;
  total: number;
  limit?: number;
  onChange: (page: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-muted">
      <span>
        {total
          ? `${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total}`
          : "0 results"}
      </span>
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </Button>
        <span>Page {page}</span>
        <Button
          variant="secondary"
          disabled={page * limit >= total}
          onClick={() => onChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
export function NoResults() {
  return (
    <EmptyState
      title="No results found"
      description="Try another search or adjust your filters."
    />
  );
}
