import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useApplications,
  useJobs,
  useWebsites,
  useUpdateApplicationStatus,
} from "../hooks/useData";
import { useFilters } from "../hooks/useFilters";
import { Filters } from "../components/Filters";
import {
  QueryState,
  Status,
  Pagination,
  NoResults,
} from "../components/DataUI";
import {
  Card,
  PageHeader,
  Table,
  Th,
  Td,
  Button,
  Modal,
  Select,
} from "../components/ui";
import { RichText } from "../components/RichText";
import { useToast } from "../components/Toast";
import { formatDate, getErrorMessage } from "../utils/format";
import { resources } from "../services/resources";
import type { Application, ApplicationStatus } from "../types";
function CvActions({ row }: { row: Application }) {
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string>();
  const toast = useToast();
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  async function load(view: boolean) {
    setBusy(true);
    try {
      const url = await resources.applications.downloadCv(
        row.id,
        row.cvOriginalName || "cv",
        view,
      );
      if (mounted.current) setPreview(url);
      else if (url) URL.revokeObjectURL(url);
    } catch (e) {
      toast(getErrorMessage(e), "error");
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <>
      <Button
        variant="secondary"
        disabled={busy}
        onClick={() => void load(false)}
      >
        Download CV
      </Button>
      {row.cvMime === "application/pdf" && (
        <Button variant="ghost" disabled={busy} onClick={() => void load(true)}>
          Preview PDF
        </Button>
      )}
      <Modal
        open={!!preview}
        onClose={() => setPreview(undefined)}
        title="CV preview"
        wide
      >
        <iframe title="CV document" src={preview} className="h-[65vh] w-full" />
      </Modal>
    </>
  );
}
function JobInfo({ id }: { id: string }) {
  const job = useQuery({
    queryKey: ["jobs", "detail", id],
    queryFn: () => resources.jobs.detail(id),
  });
  return (
    <QueryState query={job}>
      {(data) => (
        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
          <h3 className="font-semibold">{data.title}</h3>
          <p className="mb-3 text-sm text-muted">
            {data.location} · {data.employmentType}
          </p>
          <RichText html={data.description} />
        </div>
      )}
    </QueryState>
  );
}
function JobName({ id }: { id: string }) {
  const job = useQuery({
    queryKey: ["jobs", "detail", id],
    queryFn: () => resources.jobs.detail(id),
    staleTime: 60000,
  });
  return (
    <span>
      {job.data?.title || (job.isError ? "Job unavailable" : "Loading…")}
    </span>
  );
}
export function Applications() {
  const f = useFilters();
  const list = useApplications(f.params);
  const sites = useWebsites();
  const jobs = useJobs({ websiteId: f.websiteId, limit: 100 });
  const update = useUpdateApplicationStatus();
  const toast = useToast();
  const id = f.url.get("detail");
  const detail = useQuery({
    queryKey: ["applications", "detail", id],
    queryFn: () => resources.applications.detail(id!),
    enabled: !!id,
  });
  const statuses = ["New", "Reviewing", "Shortlisted", "Rejected", "Hired"];
  return (
    <>
      <PageHeader
        title="Job applications"
        description="Every candidate. Every opportunity. One pipeline."
      />
      <Card>
        <Filters filters={f} statuses={statuses} />
        <div className="p-4">
          <Select
            aria-label="Filter by job"
            value={f.jobId}
            onChange={(e) => f.setJobId(e.target.value)}
          >
            <option value="">All jobs</option>
            {f.jobId && !jobs.data?.data.some((j) => j.id === f.jobId) && (
              <option value={f.jobId}>Selected job</option>
            )}
            {jobs.data?.data.map((job) => (
              <option value={job.id} key={job.id}>
                {job.title}
              </option>
            ))}
          </Select>
          {(jobs.data?.total || 0) > 100 && (
            <span className="ml-3 text-sm text-muted">
              Showing first 100 jobs. Open a job's application count for other
              jobs.
            </span>
          )}
        </div>
        <QueryState query={list}>
          {(data) => (
            <>
              {data.data.length ? (
                <Table>
                  <thead>
                    <tr>
                      {[
                        "Applicant",
                        "Phone",
                        "Job",
                        "Website",
                        "Applied",
                        "Status",
                        "Actions",
                      ].map((x) => (
                        <Th key={x}>{x}</Th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.data.map((row) => (
                      <tr key={row.id}>
                        <Td>
                          <p className="font-medium">{row.applicantName}</p>
                          <p className="text-muted">{row.email}</p>
                        </Td>
                        <Td>{row.phone || "—"}</Td>
                        <Td>
                          <JobName id={row.jobId} />
                        </Td>
                        <Td>
                          {sites.data?.find((s) => s.id === row.websiteId)
                            ?.name || row.websiteId}
                        </Td>
                        <Td>{formatDate(row.createdAt)}</Td>
                        <Td>
                          <Status value={row.status} />
                        </Td>
                        <Td>
                          <Button
                            variant="ghost"
                            onClick={() =>
                              f.setUrl((p) => {
                                p.set("detail", row.id);
                                return p;
                              })
                            }
                          >
                            View application
                          </Button>
                          <CvActions row={row} />
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <NoResults />
              )}
              <Pagination
                page={f.page}
                total={data.total}
                onChange={f.setPage}
              />
            </>
          )}
        </QueryState>
      </Card>
      <Modal
        open={!!id}
        onClose={() =>
          f.setUrl((p) => {
            p.delete("detail");
            return p;
          })
        }
        title="Application details"
        wide
      >
        <QueryState query={detail}>
          {(row) => (
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-semibold">{row.applicantName}</h3>
                <p className="break-all text-muted">{row.email}</p>
                <p>{row.phone}</p>
                <p className="text-sm text-muted">
                  Applied {formatDate(row.createdAt)}
                </p>
              </div>
              <label className="grid gap-2 text-sm">
                Application status
                <Select
                  value={row.status}
                  disabled={update.isPending}
                  onChange={async (e) => {
                    try {
                      await update.mutateAsync({
                        id: row.id,
                        status: e.target.value as ApplicationStatus,
                      });
                      toast("Application status updated");
                    } catch (e) {
                      toast(getErrorMessage(e), "error");
                    }
                  }}
                >
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </label>
              <div>
                <h4 className="mb-2 font-semibold">Cover letter</h4>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {row.coverLetter || "No cover letter provided."}
                </p>
              </div>
              <JobInfo id={row.jobId} />
              <div className="flex flex-wrap gap-2">
                <CvActions row={row} />
              </div>
            </div>
          )}
        </QueryState>
      </Modal>
    </>
  );
}
