"use client";

import { useEffect, useState, useCallback, type FormEvent } from "react";
import Link from "next/link";
import {
  getProjects,
  createProject,
  type Project,
} from "@/lib/api";
import {
  Button,
  Card,
  Modal,
  Input,
  Textarea,
  Skeleton,
  EmptyState,
  Toast,
} from "@/components/ui";

function ProjectCard({ project }: { project: Project }) {
  const memberCount = project.members.length;
  const date = new Date(project.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link href={`/projects/${project.id}`}>
      <Card hover className="p-5 h-full group">
        <div className="flex items-start justify-between mb-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#0070f3] to-[#7928ca] flex items-center justify-center text-white text-[13px] font-bold">
            {project.name.charAt(0).toUpperCase()}
          </div>
          <svg
            className="w-4 h-4 text-[#555] group-hover:text-white group-hover:translate-x-0.5 transition-all"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.25 4.5l7.5 7.5-7.5 7.5"
            />
          </svg>
        </div>
        <h3 className="text-[15px] font-semibold text-white mb-1 group-hover:text-[#0070f3] transition-colors">
          {project.name}
        </h3>
        {project.description && (
          <p className="text-[13px] text-[#666] line-clamp-2 mb-4">
            {project.description}
          </p>
        )}
        <div className="flex items-center gap-4 mt-auto pt-3 border-t border-[#1a1a1a]">
          <div className="flex items-center gap-1.5">
            <svg
              className="w-3.5 h-3.5 text-[#555]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
              />
            </svg>
            <span className="text-[12px] text-[#555]">
              {memberCount} member{memberCount !== 1 ? "s" : ""}
            </span>
          </div>
          <span className="text-[12px] text-[#555]">{date}</span>
        </div>
      </Card>
    </Link>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await getProjects();
      setProjects(res.projects);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      await createProject({ name, description: description || undefined });
      setShowCreate(false);
      setName("");
      setDescription("");
      setToast({ message: "Project created successfully", type: "success" });
      fetchProjects();
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : "Failed to create project",
        type: "error",
      });
    } finally {
      setCreating(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <Skeleton width="140px" height="28px" />
          <Skeleton width="120px" height="36px" className="rounded-lg" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} height="180px" className="rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-[22px] font-semibold text-white tracking-tight">
            Projects
          </h1>
          <p className="text-[14px] text-[#666] mt-0.5">
            {projects.length} project{projects.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          onClick={() => setShowCreate(true)}
          size="md"
          id="create-project-button"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
          New Project
        </Button>
      </div>

      {projects.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
            </svg>
          }
          title="No projects yet"
          description="Create your first project to get started."
          action={
            <Button onClick={() => setShowCreate(true)} size="sm">
              Create Project
            </Button>
          }
        />
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Project"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Project Name"
            placeholder="e.g. Website Revamp"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
            id="project-name-input"
          />
          <Textarea
            label="Description"
            placeholder="A brief description of the project..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            id="project-description-input"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              type="button"
              onClick={() => setShowCreate(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={creating} id="submit-create-project">
              Create
            </Button>
          </div>
        </form>
      </Modal>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
