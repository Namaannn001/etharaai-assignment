const API_BASE = "/api";

export class ApiClientError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new ApiClientError(
      res.status,
      data.error || "Something went wrong",
      data.details,
    );
  }

  return data as T;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export function signup(body: {
  name: string;
  email: string;
  password: string;
}) {
  return request<AuthResponse>("POST", "/auth/signup", body);
}

export function login(body: { email: string; password: string }) {
  return request<AuthResponse>("POST", "/auth/login", body);
}

export interface DashboardSummary {
  projects: number;
  assignedTasks: number;
  overdueTasks: number;
  statusCounts: {
    Todo: number;
    InProgress: number;
    Done: number;
  };
}

export interface DashboardTask {
  id: string;
  title: string;
  status: string;
  projectId: string;
  dueDate: string | null;
  assignedTo: string | null;
  createdAt: string;
}

export interface DashboardResponse {
  summary: DashboardSummary;
  tasks: DashboardTask[];
  overdue: DashboardTask[];
}

export function getDashboard() {
  return request<DashboardResponse>("GET", "/dashboard");
}

export interface ProjectMember {
  userId: string;
  name: string;
  email: string;
  role: "Admin" | "Member";
}

export interface SearchUser {
  id: string;
  name: string;
  email: string;
}

export function searchUsers(query: string) {
  return request<{ users: SearchUser[] }>("GET", `/users/search?q=${encodeURIComponent(query)}`);
}

export interface Project {
  id: string;
  name: string;
  description: string;
  members: ProjectMember[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetail extends Project {
  role: "Admin" | "Member";
}

export function getProjects() {
  return request<{ projects: Project[] }>("GET", "/projects");
}

export function getProject(projectId: string) {
  return request<{ project: ProjectDetail }>("GET", `/projects/${projectId}`);
}

export function createProject(body: {
  name: string;
  description?: string;
  members?: { userId: string; role: "Admin" | "Member" }[];
}) {
  return request<{ message: string; project: Project }>(
    "POST",
    "/projects",
    body,
  );
}

export function updateProject(
  projectId: string,
  body: { name?: string; description?: string },
) {
  return request<{ message: string; project: Partial<Project> }>(
    "PATCH",
    `/projects/${projectId}`,
    body,
  );
}

export function addMember(
  projectId: string,
  body: { userId: string; role: "Admin" | "Member" },
) {
  return request<{ message: string; members: ProjectMember[] }>(
    "POST",
    `/projects/${projectId}/members`,
    body,
  );
}

export function removeMember(projectId: string, userId: string) {
  return request<{ message: string; members: ProjectMember[] }>(
    "DELETE",
    `/projects/${projectId}/members/${userId}`,
  );
}

export interface Task {
  id: string;
  project: string;
  title: string;
  description: string;
  status: "Todo" | "InProgress" | "Done";
  assignedTo: string | null;
  dueDate: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export function getTasks(projectId: string) {
  return request<{ tasks: Task[] }>("GET", `/projects/${projectId}/tasks`);
}

export function createTask(
  projectId: string,
  body: {
    title: string;
    description?: string;
    status?: "Todo" | "InProgress" | "Done";
    assignedTo?: string;
    dueDate?: string;
  },
) {
  return request<{ message: string; task: Task }>(
    "POST",
    `/projects/${projectId}/tasks`,
    body,
  );
}

export function updateTask(
  projectId: string,
  taskId: string,
  body: {
    title?: string;
    description?: string;
    status?: "Todo" | "InProgress" | "Done";
    assignedTo?: string;
    dueDate?: string | null;
  },
) {
  return request<{ message: string; task: Task }>(
    "PATCH",
    `/projects/${projectId}/tasks/${taskId}`,
    body,
  );
}

export function deleteTask(projectId: string, taskId: string) {
  return request<{ message: string }>(
    "DELETE",
    `/projects/${projectId}/tasks/${taskId}`,
  );
}
