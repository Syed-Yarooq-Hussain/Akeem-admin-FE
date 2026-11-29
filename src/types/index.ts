export type Id = string;
export type ContactStatus = "New" | "Read" | "Resolved" | "Spam";
export type JobStatus = "Draft" | "Published" | "Closed";
export type ApplicationStatus =
  "New" | "Reviewing" | "Shortlisted" | "Rejected" | "Hired";
export interface Website {
  id: Id;
  name: string;
  slug: string;
  domain: string;
  contactEmail: string;
  status: "active" | "inactive";
}
export interface Contact {
  id: Id;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  websiteId: Id;
  status: ContactStatus;
  createdAt: string;
}
export interface JobInput {
  title: string;
  slug: string;
  department?: string;
  location: string;
  employmentType:
    "FullTime" | "PartTime" | "Contract" | "Temporary" | "Internship";
  salaryRange?: string;
  description: string;
  requirements: string;
  expiresAt?: string | null;
}
export interface Job extends JobInput {
  id: Id;
  websiteId: Id;
  status: JobStatus;
  createdAt: string;
}
export interface Application {
  id: Id;
  applicantName: string;
  email: string;
  phone?: string;
  coverLetter?: string;
  status: ApplicationStatus;
  jobId: Id;
  websiteId: Id;
  createdAt: string;
  cvOriginalName?: string;
  cvMime?: string;
}
export interface DashboardStats {
  totalContacts: number;
  totalPublishedJobs: number;
  totalApplications: number;
  recentSubmissions: Contact[];
  recentApplicants: Application[];
  applicationStatusBreakdown: {
    status: ApplicationStatus;
    count: string | number;
  }[];
}
export interface User {
  email: string;
  name?: string;
}
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  websiteId?: string;
  status?: string;
  jobId?: string;
  from?: string;
  to?: string;
}
