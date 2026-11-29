import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useWebsiteFilter } from "../context/WebsiteContext";
export function useFilters() {
  const [url, setUrl] = useSearchParams();
  const { websiteId, setWebsiteId } = useWebsiteFilter();
  const urlWebsite = url.get("websiteId");
  useEffect(() => {
    if (urlWebsite) {
      setWebsiteId(urlWebsite);
      setUrl(
        (current) => {
          current.delete("websiteId");
          return current;
        },
        { replace: true },
      );
    }
  }, [urlWebsite, setWebsiteId, setUrl]);
  const [search, setSearch] = useState(url.get("search") || "");
  useEffect(() => {
    setSearch(url.get("search") || "");
  }, [url.get("search")]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [jobId, setJobId] = useState(url.get("jobId") || "");
  const [debounced, setDebounced] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    setPage(1);
  }, [websiteId, debounced, status, from, to, jobId]);
  useEffect(() => {
    setJobId(url.get("jobId") || "");
  }, [websiteId, url.get("jobId")]);
  return {
    search,
    setSearch,
    status,
    setStatus,
    page,
    setPage,
    from,
    setFrom,
    to,
    setTo,
    jobId,
    setJobId,
    websiteId,
    url,
    setUrl,
    params: {
      websiteId: urlWebsite || websiteId,
      search: debounced,
      status,
      page,
      limit: 10,
      jobId,
      from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
      to: to ? new Date(`${to}T23:59:59.999`).toISOString() : undefined,
    },
  };
}
