"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/components/auth-context";
import { getDashboard, type DashboardResponse } from "@/lib/api";
import { Card, StatusBadge, Skeleton, EmptyState } from "@/components/ui";

function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent?: string;
}) {
  return (
    <Card className="p-4 sm:p-5 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] sm:text-[12px] font-medium text-[#666] uppercase tracking-wider">
            {label}
          </p>
          <p className="text-[24px] sm:text-[32px] font-bold text-white mt-1 tracking-tight">
            {value}
          </p>
        </div>
        <div
          className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center transition-colors"
          style={{
            background: accent ? `${accent}10` : "rgba(255,255,255,0.04)",
            color: accent || "#666",
          }}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}

function TaskRow({ task }: { task: DashboardResponse["tasks"][0] }) {
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "Done";

  return (
    <Link
      href={`/projects/${task.projectId}`}
      className="flex items-center justify-between px-4 py-3.5 hover:bg-white/[0.02] transition-colors group min-h-[52px]"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div
          className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
            task.status === "Done"
              ? "bg-[#0ea371]"
              : task.status === "InProgress"
                ? "bg-[#f5a623]"
                : "bg-[#0070f3]"
          }`}
        />
        <span className="text-[13px] text-white truncate group-hover:text-[#0070f3] transition-colors">
          {task.title}
        </span>
      </div>
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0 ml-3">
        {isOverdue && (
          <span className="text-[11px] text-[#ee0000] font-medium hidden sm:inline">
            Overdue
          </span>
        )}
        {task.dueDate && !isOverdue && (
          <span className="text-[11px] sm:text-[12px] text-[#555]">
            {new Date(task.dueDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
        )}
        <StatusBadge status={task.status} />
      </div>
    </Link>
  );
}

function ProgressBar({
  statusCounts,
}: {
  statusCounts: DashboardResponse["summary"]["statusCounts"];
}) {
  const total =
    statusCounts.Todo + statusCounts.InProgress + statusCounts.Done;
  if (total === 0) return null;

  const donePercent = (statusCounts.Done / total) * 100;
  const inProgressPercent = (statusCounts.InProgress / total) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-[#888]">Task Progress</p>
        <p className="text-[13px] font-mono text-white">
          {Math.round(donePercent)}%
        </p>
      </div>
      <div className="h-1.5 bg-[#222] rounded-full overflow-hidden flex">
        <div
          className="bg-[#0ea371] rounded-full transition-all duration-700 ease-out"
          style={{ width: `${donePercent}%` }}
        />
        <div
          className="bg-[#f5a623] rounded-full transition-all duration-700 ease-out"
          style={{ width: `${inProgressPercent}%` }}
        />
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#0ea371]" />
          <span className="text-[11px] text-[#666]">
            Done ({statusCounts.Done})
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#f5a623]" />
          <span className="text-[11px] text-[#666]">
            In Progress ({statusCounts.InProgress})
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-[#0070f3]" />
          <span className="text-[11px] text-[#666]">
            To Do ({statusCounts.Todo})
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await getDashboard();
      setData(res);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  })();

  if (loading) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">
        <Skeleton width="240px" height="32px" className="mb-2" />
        <Skeleton width="180px" height="18px" className="mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} height="100px" className="rounded-xl" />
          ))}
        </div>
        <Skeleton height="300px" className="rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h1 className="text-[20px] sm:text-[24px] font-semibold text-white tracking-tight">
          {greeting}, {user?.name?.split(" ")[0]}
        </h1>
        <p className="text-[13px] sm:text-[14px] text-[#666] mt-1">
          Here&apos;s what&apos;s happening with your projects.
        </p>
      </div>

      {/* Stats — 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8 stagger-children">
        <StatCard
          label="Projects"
          value={data?.summary.projects ?? 0}
          accent="#0070f3"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
            </svg>
          }
        />
        <StatCard
          label="Assigned Tasks"
          value={data?.summary.assignedTasks ?? 0}
          accent="#7928ca"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
            </svg>
          }
        />
        <StatCard
          label="Completed"
          value={data?.summary.statusCounts.Done ?? 0}
          accent="#0ea371"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Overdue"
          value={data?.summary.overdueTasks ?? 0}
          accent="#ee0000"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Task list */}
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="px-5 py-4 border-b border-[#222] flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-white">
              Your Tasks
            </h2>
            <span className="text-[12px] text-[#555] font-mono">
              {data?.tasks.length ?? 0} total
            </span>
          </div>
          {data?.tasks && data.tasks.length > 0 ? (
            <div className="divide-y divide-[#1a1a1a]">
              {data.tasks.slice(0, 10).map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                </svg>
              }
              title="No tasks assigned"
              description="Tasks assigned to you will appear here."
              action={
                <Link
                  href="/projects"
                  className="text-[13px] text-[#0070f3] hover:underline"
                >
                  Browse projects →
                </Link>
              }
            />
          )}
        </Card>

        {/* Progress + Overdue */}
        <div className="space-y-6">
          {data?.summary && (
            <Card className="p-5">
              <ProgressBar statusCounts={data.summary.statusCounts} />
            </Card>
          )}

          {data?.overdue && data.overdue.length > 0 && (
            <Card className="overflow-hidden">
              <div className="px-5 py-4 border-b border-[#222] flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#ee0000] animate-pulse" />
                <h2 className="text-[14px] font-semibold text-white">
                  Overdue
                </h2>
              </div>
              <div className="divide-y divide-[#1a1a1a]">
                {data.overdue.slice(0, 5).map((task) => (
                  <Link
                    key={task.id}
                    href={`/projects/${task.projectId}`}
                    className="flex items-center justify-between px-4 py-3 hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="text-[13px] text-[#ee0000] truncate">
                      {task.title}
                    </span>
                    {task.dueDate && (
                      <span className="text-[11px] text-[#666] flex-shrink-0 ml-2">
                        {new Date(task.dueDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
