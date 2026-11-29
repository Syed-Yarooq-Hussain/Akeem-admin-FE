import { api } from "./api";
import type {
  Application,
  Contact,
  DashboardStats,
  Job,
  JobInput,
  ListParams,
  Paginated,
  Website,
} from "../types";
export const queryParams = (params: ListParams) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== "" && v !== "all",
    ),
  );
const list = async <T>(path: string, params: ListParams) =>
  (await api.get<Paginated<T>>(path, { params: queryParams(params) })).data;
export const resources = {
  websites: {
    list: async () => (await api.get<Website[]>("/admin/websites")).data,
  },
  dashboard: {
    stats: async (websiteId?: string, dates: ListParams = {}) =>
      (
        await api.get<DashboardStats>("/admin/dashboard", {
          params: queryParams({ ...dates, websiteId }),
        })
      ).data,
    contacts: (params: ListParams) => list<Contact>("/admin/contacts", params),
    applications: (params: ListParams) =>
      list<Application>("/admin/applications", params),
  },
  contacts: {
    list: (params: ListParams) => list<Contact>("/admin/contacts", params),
    detail: async (id: string) =>
      (await api.get<Contact>(`/admin/contacts/${id}`)).data,
    updateStatus: async (id: string, status: Contact["status"]) =>
      (await api.patch<Contact>(`/admin/contacts/${id}/status`, { status }))
        .data,
  },
  jobs: {
    list: (params: ListParams) => list<Job>("/admin/jobs", params),
    detail: async (id: string) =>
      (await api.get<Job>(`/admin/jobs/${id}`)).data,
    create: async (websiteId: string, payload: JobInput) =>
      (await api.post<Job>(`/admin/websites/${websiteId}/jobs`, payload)).data,
    update: async (id: string, payload: JobInput) =>
      (await api.put<Job>(`/admin/jobs/${id}`, payload)).data,
    updateStatus: async (id: string, status: Job["status"]) =>
      (await api.patch<Job>(`/admin/jobs/${id}/status`, { status })).data,
    remove: async (id: string) => {
      await api.delete(`/admin/jobs/${id}`);
    },
  },
  applications: {
    list: (params: ListParams) =>
      list<Application>("/admin/applications", params),
    detail: async (id: string) =>
      (await api.get<Application>(`/admin/applications/${id}`)).data,
    updateStatus: async (id: string, status: Application["status"]) =>
      (
        await api.patch<Application>(`/admin/applications/${id}/status`, {
          status,
        })
      ).data,
    downloadCv: async (id: string, filename: string, preview = false) => {
      const response = await api.get<Blob>(`/admin/applications/${id}/cv`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(response.data);
      if (preview) return url;
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename.replace(/[\\/\x00-\x1f]/g, "_");
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return undefined;
    },
  },
};
