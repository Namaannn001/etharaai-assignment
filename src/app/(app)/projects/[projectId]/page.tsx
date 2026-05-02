"use client";

import { useEffect, useState, useCallback, useRef, type FormEvent } from "react";
import { useParams } from "next/navigation";
import {
  getProject, getTasks, createTask, updateTask, deleteTask,
  updateProject, addMember, removeMember, searchUsers,
  type ProjectDetail, type Task, type ProjectMember, type SearchUser,
} from "@/lib/api";
import { useAuth } from "@/components/auth-context";
import {
  Button, Card, Modal, Input, Textarea, Select,
  StatusBadge, Badge, Skeleton, EmptyState, Toast,
} from "@/components/ui";

/* ── Task Card ── */
function TaskCard({
  task, role, members, onEdit, onStatusChange, onDelete,
}: {
  task: Task; role: string; members: ProjectMember[];
  onEdit: (t: Task) => void;
  onStatusChange: (id: string, status: Task["status"]) => void;
  onDelete: (id: string) => void;
}) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "Done";
  const assignee = members.find((m) => m.userId === task.assignedTo);
  return (
    <Card className="p-4 group hover:border-[#333] transition-all">
      <div className="flex items-start justify-between mb-2">
        <h4 className="text-[14px] font-medium text-white leading-snug pr-2">{task.title}</h4>
        <StatusBadge status={task.status} />
      </div>
      {task.description && (
        <p className="text-[12px] text-[#666] line-clamp-2 mb-3">{task.description}</p>
      )}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        {assignee && (
          <span className="text-[11px] text-[#888] flex items-center gap-1">
            <span className="w-4 h-4 rounded-full bg-gradient-to-br from-[#333] to-[#555] flex items-center justify-center text-[8px] font-bold text-white">
              {assignee.name.charAt(0).toUpperCase()}
            </span>
            {assignee.name}
          </span>
        )}
        {task.dueDate && (
          <span className={`text-[11px] ${isOverdue ? "text-[#ee0000]" : "text-[#555]"}`}>
            {isOverdue ? "⚠ " : ""}
            {new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1 pt-2 border-t border-[#1a1a1a] flex-wrap">
        {task.status !== "Done" && (
          <button onClick={() => onStatusChange(task.id, task.status === "Todo" ? "InProgress" : "Done")}
            className="text-[11px] text-[#666] hover:text-[#0ea371] px-2 py-1.5 rounded hover:bg-white/[0.04] transition-colors min-h-[32px]">
            {task.status === "Todo" ? "▶ Start" : "✓ Done"}
          </button>
        )}
        {role === "Admin" && (
          <>
            <button onClick={() => onEdit(task)}
              className="text-[11px] text-[#666] hover:text-white px-2 py-1.5 rounded hover:bg-white/[0.04] transition-colors min-h-[32px]">
              Edit
            </button>
            <button onClick={() => onDelete(task.id)}
              className="text-[11px] text-[#666] hover:text-[#ee0000] px-2 py-1.5 rounded hover:bg-white/[0.04] transition-colors min-h-[32px]">
              Delete
            </button>
          </>
        )}
      </div>
    </Card>
  );
}

function KanbanColumn({ title, tasks, count, color, role, members, onEdit, onStatusChange, onDelete }: {
  title: string; tasks: Task[]; count: number; color: string; role: string; members: ProjectMember[];
  onEdit: (t: Task) => void;
  onStatusChange: (id: string, s: Task["status"]) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="min-w-[280px] flex-shrink-0 sm:flex-1">
      <div className="flex items-center gap-2 mb-4 px-1">
        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
        <h3 className="text-[13px] font-semibold text-white">{title}</h3>
        <span className="text-[11px] text-[#555] font-mono ml-1">{count}</span>
      </div>
      <div className="space-y-3">
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} role={role} members={members} onEdit={onEdit} onStatusChange={onStatusChange} onDelete={onDelete} />
        ))}
        {tasks.length === 0 && (
          <div className="h-20 rounded-xl border border-dashed border-[#222] flex items-center justify-center">
            <p className="text-[12px] text-[#444]">No tasks</p>
          </div>
        )}
      </div>
    </div>
  );
}

function MemberRow({ member, isAdmin, onRemove }: {
  member: ProjectMember; isAdmin: boolean; onRemove: (id: string) => void;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3 hover:bg-white/[0.02] transition-colors gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#333] to-[#555] flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0">
          {member.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-[13px] text-white font-medium truncate">{member.name}</p>
          <p className="text-[11px] text-[#555] truncate">{member.email}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <Badge variant={member.role === "Admin" ? "info" : "default"}>{member.role}</Badge>
        {isAdmin && (
          <button onClick={() => onRemove(member.userId)}
            className="text-[11px] text-[#666] hover:text-[#ee0000] px-2 py-1.5 rounded hover:bg-white/[0.04] transition-colors min-h-[32px]">
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

function UserSearchInput({
  existingMemberIds,
  onSelect,
}: {
  existingMemberIds: string[];
  onSelect: (user: SearchUser) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchUser[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSearch(value: string) {
    setQuery(value);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (value.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    timerRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchUsers(value);
        setResults(res.users.filter((u) => !existingMemberIds.includes(u.id)));
        setShowDropdown(true);
      } catch { /* ignore */ }
      finally { setSearching(false); }
    }, 300);
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-[13px] font-medium text-[#888] mb-1.5">Search User</label>
      <input
        type="text"
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        onFocus={() => results.length > 0 && setShowDropdown(true)}
        placeholder="Type a name or email..."
        className="w-full h-10 px-3 bg-[#111] border border-[#333] rounded-lg text-[14px] text-white placeholder:text-[#555] transition-colors focus:outline-none focus:border-[#555] focus:bg-[#0a0a0a]"
        id="user-search-input"
      />
      {searching && (
        <div className="absolute right-3 top-[38px]">
          <svg className="w-4 h-4 animate-spin text-[#555]" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
      )}
      {showDropdown && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-[#141414] border border-[#333] rounded-lg shadow-xl max-h-[200px] overflow-y-auto">
          {results.length === 0 ? (
            <p className="text-[12px] text-[#555] text-center py-3">No users found</p>
          ) : (
            results.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  onSelect(u);
                  setQuery("");
                  setResults([]);
                  setShowDropdown(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/[0.04] transition-colors text-left"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#333] to-[#555] flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] text-white font-medium truncate">{u.name}</p>
                  <p className="text-[11px] text-[#555] truncate">{u.email}</p>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { user } = useAuth();

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"board" | "members" | "settings">("board");

  // Task modal
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskStatus, setTaskStatus] = useState<Task["status"]>("Todo");
  const [taskDue, setTaskDue] = useState("");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [saving, setSaving] = useState(false);

  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SearchUser | null>(null);
  const [memberRole, setMemberRole] = useState<"Admin" | "Member">("Member");

  const [projName, setProjName] = useState("");
  const [projDesc, setProjDesc] = useState("");

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [pRes, tRes] = await Promise.all([getProject(projectId), getTasks(projectId)]);
      setProject(pRes.project);
      setTasks(tRes.tasks);
      setProjName(pRes.project.name);
      setProjDesc(pRes.project.description);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  }, [projectId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const isAdmin = project?.role === "Admin";
  const todoTasks = tasks.filter((t) => t.status === "Todo");
  const inProgressTasks = tasks.filter((t) => t.status === "InProgress");
  const doneTasks = tasks.filter((t) => t.status === "Done");

  function openCreateTask() {
    setEditingTask(null); setTaskTitle(""); setTaskDesc(""); setTaskStatus("Todo"); setTaskDue(""); setTaskAssignee("");
    setShowTaskModal(true);
  }

  function openEditTask(t: Task) {
    setEditingTask(t); setTaskTitle(t.title); setTaskDesc(t.description);
    setTaskStatus(t.status); setTaskDue(t.dueDate ? t.dueDate.slice(0, 16) : ""); setTaskAssignee(t.assignedTo || "");
    setShowTaskModal(true);
  }

  async function handleTaskSubmit(e: FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      const body: Record<string, unknown> = { title: taskTitle };
      if (taskDesc) body.description = taskDesc;
      if (taskStatus) body.status = taskStatus;
      if (taskDue) body.dueDate = new Date(taskDue).toISOString();
      if (taskAssignee) body.assignedTo = taskAssignee;

      if (editingTask) {
        await updateTask(projectId, editingTask.id, body as Parameters<typeof updateTask>[2]);
        setToast({ message: "Task updated", type: "success" });
      } else {
        await createTask(projectId, body as Parameters<typeof createTask>[1]);
        setToast({ message: "Task created", type: "success" });
      }
      setShowTaskModal(false); fetchData();
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Failed", type: "error" });
    } finally { setSaving(false); }
  }

  async function handleStatusChange(taskId: string, status: Task["status"]) {
    try { await updateTask(projectId, taskId, { status }); fetchData(); }
    catch { /* ignore */ }
  }

  async function handleDeleteTask(taskId: string) {
    if (!confirm("Delete this task?")) return;
    try {
      await deleteTask(projectId, taskId);
      setToast({ message: "Task deleted", type: "success" });
      fetchData();
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Failed", type: "error" });
    }
  }

  async function handleAddMember(e: FormEvent) {
    e.preventDefault();
    if (!selectedUser) return;
    setSaving(true);
    try {
      await addMember(projectId, { userId: selectedUser.id, role: memberRole });
      setShowMemberModal(false); setSelectedUser(null);
      setToast({ message: `${selectedUser.name} added as ${memberRole}`, type: "success" });
      fetchData();
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Failed", type: "error" });
    } finally { setSaving(false); }
  }

  async function handleRemoveMember(userId: string) {
    const member = project?.members.find((m) => m.userId === userId);
    if (!confirm(`Remove ${member?.name || "this member"}?`)) return;
    try {
      await removeMember(projectId, userId);
      setToast({ message: "Member removed", type: "success" });
      fetchData();
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Failed", type: "error" });
    }
  }

  async function handleUpdateSettings(e: FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      await updateProject(projectId, { name: projName, description: projDesc });
      setToast({ message: "Project updated", type: "success" });
      fetchData();
    } catch (err) {
      setToast({ message: err instanceof Error ? err.message : "Failed", type: "error" });
    } finally { setSaving(false); }
  }

  if (loading) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6">
        <Skeleton width="200px" height="28px" className="mb-2" />
        <Skeleton width="300px" height="18px" className="mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} height="220px" className="rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-16">
        <EmptyState
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>}
          title="Project not found"
          description="This project doesn't exist or you don't have access."
        />
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-3 mb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:mb-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
            <h1 className="text-[20px] sm:text-[22px] font-semibold text-white tracking-tight truncate">{project.name}</h1>
            <Badge variant={isAdmin ? "info" : "default"}>{project.role}</Badge>
          </div>
          {project.description && <p className="text-[13px] sm:text-[14px] text-[#666] line-clamp-2">{project.description}</p>}
        </div>
        {isAdmin && (
          <Button onClick={openCreateTask} size="md" id="create-task-button" className="self-start sm:self-auto flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            New Task
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-0.5 mb-5 border-b border-[#222] overflow-x-auto pb-px">
        {(["board", "members", ...(isAdmin ? ["settings"] : [])] as const).map((t) => (
          <button key={t} onClick={() => setTab(t as typeof tab)}
            className={`px-3 py-2 text-[13px] font-medium rounded-t-md transition-colors relative whitespace-nowrap flex-shrink-0 min-h-[40px] ${
              tab === t ? "text-white" : "text-[#666] hover:text-white"
            }`}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {tab === t && <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-white rounded-full" />}
          </button>
        ))}
      </div>

      {tab === "board" && (
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:gap-6">
          <KanbanColumn title="To Do" tasks={todoTasks} count={todoTasks.length} color="#0070f3" role={project.role} members={project.members}
            onEdit={openEditTask} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} />
          <KanbanColumn title="In Progress" tasks={inProgressTasks} count={inProgressTasks.length} color="#f5a623" role={project.role} members={project.members}
            onEdit={openEditTask} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} />
          <KanbanColumn title="Done" tasks={doneTasks} count={doneTasks.length} color="#0ea371" role={project.role} members={project.members}
            onEdit={openEditTask} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} />
        </div>
      )}

      {/* Members Tab */}
      {tab === "members" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-[13px] text-[#666]">{project.members.length} member{project.members.length !== 1 ? "s" : ""}</p>
            {isAdmin && (
              <Button variant="secondary" size="sm" onClick={() => { setShowMemberModal(true); setSelectedUser(null); setMemberRole("Member"); }} id="add-member-button">
                Add Member
              </Button>
            )}
          </div>
          <Card className="overflow-hidden divide-y divide-[#1a1a1a]">
            {project.members.map((m) => (
              <MemberRow key={m.userId} member={m} isAdmin={isAdmin && m.userId !== user?.id}
                onRemove={handleRemoveMember} />
            ))}
          </Card>
        </div>
      )}

      {/* Settings Tab */}
      {tab === "settings" && isAdmin && (
        <Card className="p-5 sm:p-6 max-w-lg">
          <form onSubmit={handleUpdateSettings} className="space-y-4">
            <Input label="Project Name" value={projName} onChange={(e) => setProjName(e.target.value)} required id="settings-name" />
            <Textarea label="Description" value={projDesc} onChange={(e) => setProjDesc(e.target.value)} rows={3} id="settings-desc" />
            <div className="flex justify-end pt-2">
              <Button type="submit" loading={saving} id="save-settings">Save Changes</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Task Modal */}
      <Modal open={showTaskModal} onClose={() => setShowTaskModal(false)} title={editingTask ? "Edit Task" : "Create Task"}>
        <form onSubmit={handleTaskSubmit} className="space-y-3">
          <Input label="Title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} required autoFocus id="task-title" />
          <Textarea label="Description" value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} rows={2} id="task-desc" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Status" value={taskStatus} onChange={(e) => setTaskStatus(e.target.value as Task["status"])} id="task-status"
              options={[{ value: "Todo", label: "To Do" }, { value: "InProgress", label: "In Progress" }, { value: "Done", label: "Done" }]} />
            <Input label="Due Date" type="datetime-local" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} id="task-due" />
          </div>
          <Select label="Assign To" value={taskAssignee} onChange={(e) => setTaskAssignee(e.target.value)} id="task-assignee"
            options={[{ value: "", label: "Unassigned" }, ...project.members.map((m) => ({ value: m.userId, label: `${m.name} (${m.role})` }))]} />
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="secondary" type="button" onClick={() => setShowTaskModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving} id="submit-task">{editingTask ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>

      {/* Add Member Modal */}
      <Modal open={showMemberModal} onClose={() => setShowMemberModal(false)} title="Add Member">
        <form onSubmit={handleAddMember} className="space-y-4">
          {!selectedUser ? (
            <UserSearchInput
              existingMemberIds={project.members.map((m) => m.userId)}
              onSelect={setSelectedUser}
            />
          ) : (
            <div>
              <label className="block text-[13px] font-medium text-[#888] mb-1.5">Selected User</label>
              <div className="flex items-center justify-between p-3 bg-[#0a0a0a] border border-[#333] rounded-lg gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0070f3] to-[#7928ca] flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0">
                    {selectedUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] text-white font-medium truncate">{selectedUser.name}</p>
                    <p className="text-[11px] text-[#555] truncate">{selectedUser.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="text-[11px] text-[#666] hover:text-white px-2 py-1.5 rounded hover:bg-white/[0.04] transition-colors flex-shrink-0 min-h-[32px]"
                >
                  Change
                </button>
              </div>
            </div>
          )}
          <Select label="Role" value={memberRole} onChange={(e) => setMemberRole(e.target.value as "Admin" | "Member")} id="member-role"
            options={[{ value: "Member", label: "Member" }, { value: "Admin", label: "Admin" }]} />
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <Button variant="secondary" type="button" onClick={() => setShowMemberModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving} disabled={!selectedUser} id="submit-member">Add Member</Button>
          </div>
        </form>
      </Modal>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
