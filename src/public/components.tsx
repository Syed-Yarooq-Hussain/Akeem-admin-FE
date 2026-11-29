import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Job, Paginated } from "../types";
import { Button, Card, Field, Input } from "../components/ui";
import { RichText } from "../components/RichText";
import { getErrorMessage } from "../utils/format";
export interface PublicConfig {
  websiteSlug: string;
  apiBaseUrl: string;
  getCaptchaToken?: (action: "contact" | "apply") => Promise<string>;
}
function usePublicClient(config: PublicConfig) {
  return useMemo(
    () =>
      axios.create({
        baseURL: `${config.apiBaseUrl.replace(/\/$/, "")}/public/websites/${encodeURIComponent(config.websiteSlug)}`,
        timeout: 30000,
      }),
    [config.apiBaseUrl, config.websiteSlug],
  );
}
const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().max(40),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(10000),
});
export function ContactForm(config: PublicConfig) {
  const api = usePublicClient(config);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
  });
  return (
    <form
      className="grid gap-4"
      onSubmit={handleSubmit(async (values) => {
        setError("");
        setMessage("");
        try {
          const captchaToken = await config.getCaptchaToken?.("contact");
          await api.post("/contact", {
            ...values,
            ...(captchaToken ? { captchaToken } : {}),
          });
          reset();
          setMessage("Thank you. Your message has been received.");
        } catch (e) {
          setError(getErrorMessage(e));
        }
      })}
    >
      {(["name", "email", "phone", "subject"] as const).map((name) => (
        <Field
          key={name}
          label={
            name === "phone"
              ? "Phone (optional)"
              : name[0].toUpperCase() + name.slice(1)
          }
          error={errors[name]?.message}
        >
          <Input
            type={
              name === "email" ? "email" : name === "phone" ? "tel" : "text"
            }
            {...register(name)}
          />
        </Field>
      ))}
      <Field label="Message" error={errors.message?.message}>
        <textarea {...register("message")} />
      </Field>
      {error && (
        <p role="alert" className="text-rose-600">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-emerald-600">
          {message}
        </p>
      )}
      <Button disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
const applicationSchema = z.object({
  applicantName: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().max(40),
  coverLetter: z.string().max(10000),
});
export function JobApplicationForm({
  jobId,
  ...config
}: PublicConfig & { jobId: string }) {
  const api = usePublicClient(config);
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof applicationSchema>>({
    resolver: zodResolver(applicationSchema),
  });
  if (done)
    return (
      <p
        role="status"
        className="rounded-lg bg-emerald-50 p-5 text-emerald-800"
      >
        Your application has been received. Thank you for your interest.
      </p>
    );
  return (
    <form
      className="grid gap-4"
      onSubmit={handleSubmit(async (values) => {
        setError("");
        if (
          !file ||
          file.size === 0 ||
          file.size > 5 * 1024 * 1024 ||
          !/\.(pdf|doc|docx)$/i.test(file.name)
        ) {
          setError("Choose a PDF, DOC, or DOCX CV, up to 5 MiB.");
          return;
        }
        try {
          const form = new FormData();
          Object.entries(values).forEach(([key, value]) => {
            if (value) form.append(key, value);
          });
          const token = await config.getCaptchaToken?.("apply");
          if (token) form.append("captchaToken", token);
          form.append("cv", file);
          await api.post(`/jobs/${encodeURIComponent(jobId)}/apply`, form);
          setDone(true);
        } catch (e) {
          setError(getErrorMessage(e));
        }
      })}
    >
      {(["applicantName", "email", "phone"] as const).map((name) => (
        <Field
          key={name}
          label={
            {
              applicantName: "Full name",
              email: "Email",
              phone: "Phone (optional)",
            }[name]
          }
          error={errors[name]?.message}
        >
          <Input
            type={
              name === "email" ? "email" : name === "phone" ? "tel" : "text"
            }
            {...register(name)}
          />
        </Field>
      ))}
      <Field
        label="Cover letter (optional)"
        error={errors.coverLetter?.message}
      >
        <textarea {...register("coverLetter")} />
      </Field>
      <Field label="CV · PDF, DOC, DOCX · up to 5 MiB">
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={(e) => setFile(e.target.files?.[0])}
        />
      </Field>
      {error && (
        <p role="alert" className="text-rose-600">
          {error}
        </p>
      )}
      <Button disabled={isSubmitting}>
        {isSubmitting ? "Submitting…" : "Submit application"}
      </Button>
    </form>
  );
}
export function JobDetails({
  jobId,
  ...config
}: PublicConfig & { jobId: string }) {
  const api = usePublicClient(config);
  const [job, setJob] = useState<Job>();
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    setJob(undefined);
    setError("");
    api
      .get<Job>(`/jobs/${encodeURIComponent(jobId)}`, { signal: abort.signal })
      .then(({ data }) => setJob(data))
      .catch((e) => {
        if (!abort.signal.aborted) setError(getErrorMessage(e));
      });
    return () => abort.abort();
  }, [api, jobId, retry]);
  if (error)
    return (
      <p role="alert">
        {error} <Button onClick={() => setRetry((x) => x + 1)}>Retry</Button>
      </p>
    );
  if (!job) return <p role="status">Loading job…</p>;
  return (
    <article className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold">{job.title}</h1>
        <p className="mt-2 text-muted">
          {job.location} · {job.employmentType} · {job.salaryRange}
        </p>
      </header>
      <RichText html={job.description} />
      <section>
        <h2 className="mb-2 text-xl font-semibold">Requirements</h2>
        <RichText html={job.requirements} />
      </section>
      <h2 className="text-xl font-semibold">Apply for this role</h2>
      <JobApplicationForm
        key={`${config.websiteSlug}-${jobId}`}
        {...config}
        jobId={jobId}
      />
    </article>
  );
}
export function CareersPage(config: PublicConfig) {
  const api = usePublicClient(config);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string>();
  const [result, setResult] = useState<Paginated<Job>>();
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    setPage(1);
    setSelected(undefined);
  }, [api]);
  useEffect(() => {
    const abort = new AbortController();
    setResult(undefined);
    setError("");
    api
      .get<Paginated<Job>>("/jobs", {
        params: { page, limit: 10 },
        signal: abort.signal,
      })
      .then(({ data }) => setResult(data))
      .catch((e) => {
        if (!abort.signal.aborted) setError(getErrorMessage(e));
      });
    return () => abort.abort();
  }, [api, page, retry]);
  if (selected)
    return (
      <div>
        <Button
          variant="secondary"
          className="mb-6"
          onClick={() => setSelected(undefined)}
        >
          All opportunities
        </Button>
        <JobDetails
          key={`${config.websiteSlug}-${selected}`}
          {...config}
          jobId={selected}
        />
      </div>
    );
  return (
    <section>
      <h1 className="mb-6 text-3xl font-semibold">
        Find your next opportunity
      </h1>
      {error ? (
        <p role="alert">
          {error} <Button onClick={() => setRetry((x) => x + 1)}>Retry</Button>
        </p>
      ) : !result ? (
        <p role="status">Loading opportunities…</p>
      ) : (
        <>
          <div className="grid gap-4">
            {result.data.map((job) => (
              <Card key={job.id} className="p-5">
                <h2 className="text-xl font-semibold">{job.title}</h2>
                <p className="my-3 text-muted">
                  {job.location} · {job.employmentType}
                </p>
                <Button onClick={() => setSelected(job.id)}>
                  View opportunity
                </Button>
              </Card>
            ))}
            {!result.total && (
              <p>No open positions right now. Please check back soon.</p>
            )}
          </div>
          <div className="mt-5 flex gap-3">
            <Button
              variant="secondary"
              disabled={page <= 1}
              onClick={() => setPage((x) => x - 1)}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              disabled={page * 10 >= result.total}
              onClick={() => setPage((x) => x + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
