import { Types } from "mongoose";
import { ApiError } from "@/lib/errors";
import { ProjectRole, ProjectModel } from "@/models/Project";

export async function getProjectWithRole(projectId: string, userId: string) {
  if (!Types.ObjectId.isValid(projectId)) {
    throw new ApiError(400, "Invalid project id");
  }

  const project = await ProjectModel.findById(projectId);
  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const member = project.members.find(
    (entry) => entry.user.toString() === userId,
  );

  if (!member) {
    throw new ApiError(403, "You do not have access to this project");
  }

  return {
    project,
    role: member.role as ProjectRole,
  };
}

export function requireAdmin(role: ProjectRole) {
  if (role !== "Admin") {
    throw new ApiError(403, "Admin role required");
  }
}
