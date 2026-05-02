import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ApiError, handleApiError } from "@/lib/errors";
import { getProjectWithRole, requireAdmin } from "@/lib/project-access";

type RouteContext = {
  params: Promise<{ projectId: string; userId: string }>;
};

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const { projectId, userId } = await context.params;
    const { project, role } = await getProjectWithRole(projectId, authUser.userId);
    requireAdmin(role);

    const memberExists = project.members.some(
      (member) => member.user.toString() === userId,
    );
    if (!memberExists) {
      throw new ApiError(404, "Member not found in project");
    }

    const remainingMembers = project.members.filter(
      (member) => member.user.toString() !== userId,
    );
    const adminCount = remainingMembers.filter(
      (member) => member.role === "Admin",
    ).length;

    if (adminCount === 0) {
      throw new ApiError(400, "Project must have at least one Admin");
    }

    for (let index = project.members.length - 1; index >= 0; index -= 1) {
      if (project.members[index].user.toString() === userId) {
        project.members.splice(index, 1);
      }
    }
    await project.save();

    return NextResponse.json({
      message: "Member removed",
      members: project.members.map((member) => ({
        userId: member.user.toString(),
        role: member.role,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
