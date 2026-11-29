import { useQueries } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import {
  Globe2,
  MessageSquareText,
  BriefcaseBusiness,
  Users,
  Plus,
} from "lucide-react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { useWebsiteFilter } from "../context/WebsiteContext";
import { useDashboardStats, useWebsites } from "../hooks/useData";
import { resources } from "../services/resources";
import { Card, PageHeader, Table, Th, Td, EmptyState } from "../components/ui";
import { QueryState, Status, WebsiteSelect } from "../components/DataUI";
import { formatDate } from "../utils/format";

export function TrendChart({ websiteId }: { websiteId: string }) {
  const months = Array.from({ length: 6 }, (_, i) => {
    const now = new Date();
    return new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1),
    );
  });
  const queries = useQueries({
    queries: months.map((date) => {
      const from = date.toISOString();
      const to = new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1) - 1,
      ).toISOString();
      return {
        queryKey: ["dashboard", "trend", websiteId, from],
        queryFn: () => resources.dashboard.stats(websiteId, { from, to }),
        staleTime: 60000,
      };
    }),
  });
  const data = months.map((date, i) => ({
    month: date.toLocaleDateString(undefined, {
      month: "short",
      timeZone: "UTC",
    }),
    Contacts: queries[i].data?.totalContacts,
    Applications: queries[i].data?.totalApplications,
  }));
  return (
    <Card className="p-5">
      <h2 className="font-semibold">Activity over time</h2>
      <p className="mb-6 mt-1 text-sm text-muted">
        Monthly contact submissions and applications · UTC
      </p>
      {queries.some((q) => q.isError) ? (
        <p role="alert">
          Unable to load trends.{" "}
          <button
            className="text-brand underline"
            onClick={() => queries.forEach((q) => void q.refetch())}
          >
            Retry
          </button>
        </p>
      ) : queries.some((q) => q.isPending) ? (
        <div className="h-64 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
      ) : (
        <>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="contactsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6259e8" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#6259e8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#94a3b833"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 13 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  width={35}
                  tick={{ fill: "#94a3b8", fontSize: 13 }}
                />
                <Tooltip
                  contentStyle={{
                    background: "#fff",
                    color: "#182230",
                    borderRadius: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Contacts"
                  stroke="#6259e8"
                  fill="url(#contactsFill)"
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="Applications"
                  stroke="#14b8a6"
                  fill="transparent"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex justify-center gap-6 text-sm">
            <span className="text-brand">● Contacts</span>
            <span className="text-teal-600">● Applications</span>
          </div>
        </>
      )}
    </Card>
  );
}

export function Dashboard({ analytics = false }: { analytics?: boolean }) {
  const { id } = useParams();
  const { websiteId } = useWebsiteFilter();
  const scope = id || websiteId;
  const websites = useWebsites();
  const stats = useDashboardStats(scope);
  const site = websites.data?.find((s) => s.id === id);
  const cards = [
    {
      title: "Websites",
      value: id ? 1 : websites.data?.length,
      icon: Globe2,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Contact submissions",
      value: stats.data?.totalContacts,
      icon: MessageSquareText,
      color: "bg-sky-50 text-sky-600",
    },
    {
      title: "Active jobs",
      value: stats.data?.totalPublishedJobs,
      icon: BriefcaseBusiness,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Job applications",
      value: stats.data?.totalApplications,
      icon: Users,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];
  return (
    <>
      <PageHeader
        title={
          id
            ? site?.name || "Website overview"
            : analytics
              ? "Analytics"
              : "Workspace overview"
        }
        description="Your websites, conversations, and hiring — at a glance."
        action={
          <Link
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white"
            to={`/dashboard/jobs?create=1${id ? `&websiteId=${id}` : ""}`}
          >
            <Plus size={17} /> Create job
          </Link>
        }
      />
      {!id && (
        <div className="mb-5 md:hidden">
          <WebsiteSelect />
        </div>
      )}
      {id && (
        <div className="mb-5 flex flex-wrap gap-3">
          {["contacts", "jobs", "applications"].map((path) => (
            <Link
              key={path}
              className="rounded-lg border border-line bg-white px-4 py-2 text-sm capitalize dark:border-slate-700 dark:bg-slate-900"
              to={`/dashboard/${path}?websiteId=${id}`}
            >
              Manage {path}
            </Link>
          ))}
        </div>
      )}
      <QueryState query={stats}>
        {(data) => (
          <>
            <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((item) => (
                <Card key={item.title} className="p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-sm font-medium text-muted">
                      {item.title}
                    </span>
                    <span className={`rounded-xl p-2.5 ${item.color}`}>
                      <item.icon size={19} />
                    </span>
                  </div>
                  <p className="text-3xl font-semibold tracking-tight">
                    {item.value?.toLocaleString() ?? "—"}
                  </p>
                  <p className="mt-2 text-sm text-muted">
                    {item.title === "Websites"
                      ? "Connected to your workspace"
                      : "Across selected websites"}
                  </p>
                </Card>
              ))}
            </div>
            <div className="mb-6 grid gap-6 xl:grid-cols-[1.65fr_1fr]">
              <TrendChart websiteId={scope} />
              <Card className="p-5">
                <h2 className="font-semibold">Application pipeline</h2>
                <p className="mt-1 text-sm text-muted">
                  Where your candidates stand
                </p>
                {data.applicationStatusBreakdown.length ? (
                  <div className="mt-6 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={data.applicationStatusBreakdown.map((x) => ({
                          ...x,
                          count: Number(x.count),
                        }))}
                        layout="vertical"
                      >
                        <XAxis type="number" allowDecimals={false} hide />
                        <YAxis
                          type="category"
                          dataKey="status"
                          width={90}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#94a3b8", fontSize: 13 }}
                        />
                        <Tooltip contentStyle={{ color: "#182230" }} />
                        <Bar
                          dataKey="count"
                          fill="#6259e8"
                          radius={[0, 5, 5, 0]}
                          barSize={22}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <EmptyState
                    title="Your pipeline starts here"
                    description="Applications will appear as candidates apply to published jobs."
                  />
                )}
              </Card>
            </div>
            <div className="grid gap-6 xl:grid-cols-2">
              <Card>
                <div className="flex justify-between p-5">
                  <h2 className="font-semibold">Recent contacts</h2>
                  <Link
                    className="text-sm text-brand"
                    to={`/dashboard/contacts?websiteId=${scope}`}
                  >
                    View all
                  </Link>
                </div>
                {data.recentSubmissions.length ? (
                  <Table>
                    <thead>
                      <tr>
                        <Th>Contact</Th>
                        <Th>Status</Th>
                        <Th>Received</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentSubmissions.slice(0, 5).map((row) => (
                        <tr key={row.id}>
                          <Td>
                            <Link
                              className="font-medium hover:text-brand"
                              to={`/dashboard/contacts?websiteId=${scope}&detail=${row.id}`}
                            >
                              {row.name}
                            </Link>
                            <p className="max-w-52 truncate text-sm text-muted">
                              {row.subject}
                            </p>
                          </Td>
                          <Td>
                            <Status value={row.status} />
                          </Td>
                          <Td>{formatDate(row.createdAt)}</Td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <EmptyState
                    title="No contacts yet"
                    description="New website inquiries will appear here."
                  />
                )}
              </Card>
              <Card>
                <div className="flex justify-between p-5">
                  <h2 className="font-semibold">Recent applications</h2>
                  <Link
                    className="text-sm text-brand"
                    to={`/dashboard/applications?websiteId=${scope}`}
                  >
                    View all
                  </Link>
                </div>
                {data.recentApplicants.length ? (
                  <Table>
                    <thead>
                      <tr>
                        <Th>Applicant</Th>
                        <Th>Status</Th>
                        <Th>Applied</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentApplicants.slice(0, 5).map((row) => (
                        <tr key={row.id}>
                          <Td>
                            <Link
                              className="font-medium hover:text-brand"
                              to={`/dashboard/applications?websiteId=${scope}&detail=${row.id}`}
                            >
                              {row.applicantName}
                            </Link>
                          </Td>
                          <Td>
                            <Status value={row.status} />
                          </Td>
                          <Td>{formatDate(row.createdAt)}</Td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                ) : (
                  <EmptyState
                    title="No applications yet"
                    description="Publish a job to start building your pipeline."
                  />
                )}
              </Card>
            </div>
          </>
        )}
      </QueryState>
    </>
  );
}
