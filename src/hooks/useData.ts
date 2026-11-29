import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { resources } from "../services/resources";
import type { Application, Contact, Job, JobInput, ListParams } from "../types";

export const queryKeys = {
  websites: ["websites"] as const,
  stats: (websiteId?: string) =>
    ["dashboard", "stats", websiteId || "all"] as const,
  contacts: (params: ListParams = {}) => ["contacts", params] as const,
  jobs: (params: ListParams = {}) => ["jobs", params] as const,
  applications: (params: ListParams = {}) => ["applications", params] as const,
};

export function useWebsites() {
  return useQuery({
    queryKey: queryKeys.websites,
    queryFn: resources.websites.list,
  });
}

export function useDashboardStats(websiteId?: string) {
  return useQuery({
    queryKey: queryKeys.stats(websiteId),
    queryFn: () => resources.dashboard.stats(websiteId),
  });
}

export function useContacts(params: ListParams = {}) {
  return useQuery({
    queryKey: queryKeys.contacts(params),
    queryFn: () => resources.contacts.list(params),
  });
}

export function useDashboardContacts(params: ListParams = {}) {
  return useQuery({
    queryKey: ["dashboard", "contacts", params],
    queryFn: () => resources.dashboard.contacts(params),
  });
}

export function useJobs(params: ListParams = {}) {
  return useQuery({
    queryKey: queryKeys.jobs(params),
    queryFn: () => resources.jobs.list(params),
  });
}

export function useApplications(params: ListParams = {}) {
  return useQuery({
    queryKey: queryKeys.applications(params),
    queryFn: () => resources.applications.list(params),
  });
}

export function useDashboardApplications(params: ListParams = {}) {
  return useQuery({
    queryKey: ["dashboard", "applications", params],
    queryFn: () => resources.dashboard.applications(params),
  });
}

export function useUpdateContactStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: Contact["id"];
      status: Contact["status"];
    }) => resources.contacts.updateStatus(id, status),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["contacts"] });
      client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useSaveJob() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      websiteId,
      payload,
    }: {
      id?: Job["id"];
      websiteId: string;
      payload: JobInput;
    }) =>
      id
        ? resources.jobs.update(id, payload)
        : resources.jobs.create(websiteId, payload),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["jobs"] });
      client.invalidateQueries({ queryKey: ["dashboard"] });
      client.invalidateQueries({ queryKey: ["websites"] });
    },
  });
}

export function useUpdateJobStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: Job["id"]; status: Job["status"] }) =>
      resources.jobs.updateStatus(id, status),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["jobs"] });
      client.invalidateQueries({ queryKey: ["dashboard"] });
      client.invalidateQueries({ queryKey: ["websites"] });
    },
  });
}

export function useDeleteJob() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: resources.jobs.remove,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["jobs"] });
      client.invalidateQueries({ queryKey: ["dashboard"] });
      client.invalidateQueries({ queryKey: ["websites"] });
    },
  });
}

export function useUpdateApplicationStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: Application["id"];
      status: Application["status"];
    }) => resources.applications.updateStatus(id, status),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["applications"] });
      client.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
