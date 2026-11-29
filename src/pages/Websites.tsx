import { Link } from "react-router-dom";
import { Globe2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useWebsites } from "../hooks/useData";
import { resources } from "../services/resources";
import type { Website } from "../types";
import { Card, PageHeader } from "../components/ui";
import { QueryState, Status, NoResults } from "../components/DataUI";
function WebsiteCard({ site }: { site: Website }) {
  const counts = useQuery({
    queryKey: ["dashboard", "website-counts", site.id],
    queryFn: async () => {
      const [stats, jobs] = await Promise.all([
        resources.dashboard.stats(site.id),
        resources.jobs.list({ websiteId: site.id, limit: 1 }),
      ]);
      return {
        contacts: stats.totalContacts,
        jobs: jobs.total,
        applications: stats.totalApplications,
      };
    },
  });
  return (
    <Card className="p-6">
      <div className="mb-6 flex justify-between">
        <div className="rounded-xl bg-brand-soft p-3 text-brand">
          <Globe2 size={24} />
        </div>
        <Status value={site.status} />
      </div>
      <h2 className="text-xl font-semibold">{site.name}</h2>
      <p className="mt-1 text-sm text-muted">{site.domain}</p>
      <QueryState query={counts}>
        {(data) => (
          <div className="my-6 grid grid-cols-3 gap-2 border-y border-line py-5 dark:border-slate-800">
            {Object.entries(data).map(([label, value]) => (
              <div key={label}>
                <p className="text-xl font-semibold">{value}</p>
                <p className="text-sm capitalize text-muted">{label}</p>
              </div>
            ))}
          </div>
        )}
      </QueryState>
      <Link
        className="block rounded-lg border border-line py-2.5 text-center text-sm font-medium hover:bg-brand-soft dark:border-slate-700 dark:hover:bg-slate-800"
        to={`/dashboard/websites/${site.id}`}
      >
        Manage website
      </Link>
    </Card>
  );
}
export function Websites() {
  const sites = useWebsites();
  return (
    <>
      <PageHeader
        title="Your websites"
        description="One place to manage every connected website."
      />
      <QueryState query={sites}>
        {(data) =>
          data.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {data.map((site) => (
                <WebsiteCard key={site.id} site={site} />
              ))}
            </div>
          ) : (
            <NoResults />
          )
        }
      </QueryState>
    </>
  );
}
