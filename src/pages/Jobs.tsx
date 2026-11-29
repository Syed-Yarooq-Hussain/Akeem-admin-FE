import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import {
  useJobs,
  useWebsites,
  useSaveJob,
  useUpdateJobStatus,
  useDeleteJob,
} from "../hooks/useData";
import { useFilters } from "../hooks/useFilters";
import { Filters } from "../components/Filters";
import { QueryState, Pagination, NoResults } from "../components/DataUI";
import {
  Card,
  PageHeader,
  Table,
  Th,
  Td,
  Button,
  Modal,
  Select,
  Input,
  Field,
} from "../components/ui";
import { RichTextEditor } from "../components/RichText";
import { useToast } from "../components/Toast";
import { getErrorMessage } from "../utils/format";
import { resources } from "../services/resources";
import type { Job, JobStatus } from "../types";
const schema = z.object({
  websiteId: z.string().uuid("Select a website"),
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers and hyphens",
    )
    .max(100),
  department: z.string().max(120),
  location: z.string().trim().min(1).max(200),
  employmentType: z.enum([
    "FullTime",
    "PartTime",
    "Contract",
    "Temporary",
    "Internship",
  ]),
  salaryRange: z.string().max(120),
  description: z
    .string()
    .max(50000)
    .refine(
      (v) =>
        v
          .replace(/<[^>]*>/g, "")
          .replace(/&nbsp;/g, " ")
          .trim().length > 0,
      "Add a description",
    ),
  requirements: z.string().trim().min(1).max(30000),
  expiresAt: z.string(),
});
type Values = z.infer<typeof schema>;
function JobForm({
  job,
  websiteId,
  close,
}: {
  job?: Job;
  websiteId: string;
  close: () => void;
}) {
  const sites = useWebsites();
  const save = useSaveJob();
  const status = useUpdateJobStatus();
  const toast = useToast();
  const [savedId, setSavedId] = useState(job?.id);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      websiteId: job?.websiteId || (websiteId === "all" ? "" : websiteId),
      title: job?.title || "",
      slug: job?.slug || "",
      department: job?.department || "",
      location: job?.location || "",
      employmentType: job?.employmentType || "FullTime",
      salaryRange: job?.salaryRange || "",
      description: job?.description || "",
      requirements: job?.requirements || "",
      expiresAt: job?.expiresAt?.slice(0, 10) || "",
    },
  });
  const submit = (publish: boolean) =>
    handleSubmit(async (values) => {
      const { websiteId, ...fields } = values;
      try {
        const result = await save.mutateAsync({
          id: savedId,
          websiteId,
          payload: {
            ...fields,
            expiresAt: fields.expiresAt
              ? new Date(`${fields.expiresAt}T23:59:59.999`).toISOString()
              : null,
          },
        });
        setSavedId(result.id);
        if (publish) {
          try {
            await status.mutateAsync({ id: result.id, status: "Published" });
          } catch (e) {
            toast(
              `Job saved, but publication failed: ${getErrorMessage(e)}`,
              "error",
            );
            return;
          }
        }
        toast(publish ? "Job published to the selected website" : "Job saved");
        close();
      } catch (e) {
        toast(getErrorMessage(e), "error");
      }
    });
  return (
    <form className="grid gap-4" onSubmit={submit(false)}>
      <QueryState query={sites}>
        {(data) => (
          <Field label="Website" error={errors.websiteId?.message}>
            <Select disabled={!!savedId} {...register("websiteId")}>
              <option value="">Select website</option>
              {data.map((s) => (
                <option value={s.id} key={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
      </QueryState>
      <div className="grid gap-4 sm:grid-cols-2">
        {(
          ["title", "slug", "department", "location", "salaryRange"] as const
        ).map((name) => (
          <Field
            key={name}
            label={
              {
                title: "Job title",
                slug: "Job slug",
                department: "Department",
                location: "Location",
                salaryRange: "Salary range",
              }[name]
            }
            error={errors[name]?.message}
          >
            <Input {...register(name)} />
          </Field>
        ))}
        <Field label="Employment type">
          <Select {...register("employmentType")}>
            {[
              "FullTime",
              "PartTime",
              "Contract",
              "Temporary",
              "Internship",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </Field>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium">Description</p>
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <RichTextEditor value={field.value} onChange={field.onChange} />
          )}
        />
        {errors.description && (
          <p role="alert" className="text-sm text-rose-600">
            {errors.description.message}
          </p>
        )}
      </div>
      <Field label="Requirements" error={errors.requirements?.message}>
        <textarea {...register("requirements")} />
      </Field>
      <Field label="Expiration date (optional)">
        <Input type="date" {...register("expiresAt")} />
      </Field>
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4 dark:border-slate-700">
        <Button
          type="button"
          variant="ghost"
          disabled={isSubmitting}
          onClick={close}
        >
          Cancel
        </Button>
        <Button variant="secondary" disabled={isSubmitting}>
          {job ? "Save changes" : "Save as draft"}
        </Button>
        <Button type="button" disabled={isSubmitting} onClick={submit(true)}>
          {isSubmitting ? "Saving…" : "Publish job"}
        </Button>
      </div>
    </form>
  );
}
function ApplicationCount({ job }: { job: Job }) {
  const count = useQuery({
    queryKey: ["applications", "count", job.id],
    queryFn: () =>
      resources.applications.list({
        jobId: job.id,
        websiteId: job.websiteId,
        limit: 1,
      }),
  });
  return (
    <Link
      className="text-brand underline"
      to={`/dashboard/applications?websiteId=${job.websiteId}&jobId=${job.id}`}
    >
      {count.isError ? "View applications" : (count.data?.total ?? "…")}
    </Link>
  );
}
export function Jobs() {
  const f = useFilters();
  const list = useJobs(f.params);
  const sites = useWebsites();
  const update = useUpdateJobStatus();
  const remove = useDeleteJob();
  const toast = useToast();
  const [editing, setEditing] = useState<Job>();
  const [deleting, setDeleting] = useState<Job>();
  const create = f.url.has("create");
  const close = () => {
    setEditing(undefined);
    f.setUrl((p) => {
      p.delete("create");
      return p;
    });
  };
  return (
    <>
      <PageHeader
        title="Job management"
        description="Create opportunities. Find the right people."
        action={
          <Button
            onClick={() =>
              f.setUrl((p) => {
                p.set("create", "1");
                return p;
              })
            }
          >
            <Plus size={17} /> Create job
          </Button>
        }
      />
      <Card>
        <Filters filters={f} statuses={["Draft", "Published", "Closed"]} />
        <QueryState query={list}>
          {(data) => (
            <>
              {data.data.length ? (
                <Table>
                  <thead>
                    <tr>
                      {[
                        "Job",
                        "Website",
                        "Location",
                        "Applications",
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
                          <p className="font-medium">{row.title}</p>
                          <p className="text-muted">
                            {row.department || row.employmentType}
                          </p>
                        </Td>
                        <Td>
                          {sites.data?.find((s) => s.id === row.websiteId)
                            ?.name || row.websiteId}
                        </Td>
                        <Td>{row.location}</Td>
                        <Td>
                          <ApplicationCount job={row} />
                        </Td>
                        <Td>
                          <Select
                            aria-label={`Status for ${row.title}`}
                            value={row.status}
                            disabled={update.isPending}
                            onChange={async (e) => {
                              try {
                                await update.mutateAsync({
                                  id: row.id,
                                  status: e.target.value as JobStatus,
                                });
                                toast("Job status updated");
                              } catch (e) {
                                toast(getErrorMessage(e), "error");
                              }
                            }}
                          >
                            <option value="Draft">Draft / Unpublished</option>
                            <option>Published</option>
                            <option>Closed</option>
                          </Select>
                        </Td>
                        <Td>
                          <Button
                            variant="ghost"
                            onClick={() => setEditing(row)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            className="text-rose-600"
                            onClick={() => setDeleting(row)}
                          >
                            Delete
                          </Button>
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
        open={create || !!editing}
        onClose={close}
        title={editing ? "Edit job" : "Create a new job"}
        wide
      >
        {(create || editing) && (
          <JobForm
            key={editing?.id || "new"}
            job={editing}
            websiteId={f.params.websiteId}
            close={close}
          />
        )}
      </Modal>
      <Modal
        open={!!deleting}
        onClose={() => {
          if (!remove.isPending) setDeleting(undefined);
        }}
        title="Delete job?"
      >
        <p className="mb-5 text-sm text-muted">
          Delete “{deleting?.title}”? This cannot be undone. Jobs with
          applications must be closed instead.
        </p>
        <div className="flex justify-end gap-2">
          <Button
            variant="secondary"
            onClick={() => setDeleting(undefined)}
            disabled={remove.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={remove.isPending}
            onClick={async () => {
              try {
                await remove.mutateAsync(deleting!.id);
                setDeleting(undefined);
                toast("Job deleted");
              } catch (e) {
                toast(getErrorMessage(e), "error");
              }
            }}
          >
            Delete job
          </Button>
        </div>
      </Modal>
    </>
  );
}
