import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { handleApiError } from "@/lib/errors";
import { getProjectWithRole, requireAdmin } from "@/lib/project-access";
import { updateProjectSchema } from "@/lib/validations";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const { projectId } = await context.params;
    const { project, role } = await getProjectWithRole(projectId, authUser.userId);

    // Populate member user info
    await project.populate("members.user", "name email");

    return NextResponse.json({
      project: {
        id: project.id,
        name: project.name,
        description: project.description,
        role,
        members: project.members.map((member) => {
          const u = member.user as unknown as { _id: { toString(): string }; name: string; email: string };
          return {
            userId: u._id.toString(),
            name: u.name,
            email: u.email,
            role: member.role,
          };
        }),
        createdBy: project.createdBy.toString(),
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const { projectId } = await context.params;
    const { project, role } = await getProjectWithRole(projectId, authUser.userId);
    requireAdmin(role);

    const payload = updateProjectSchema.parse(await request.json());
    if (payload.name !== undefined) {
      project.name = payload.name;
    }
    if (payload.description !== undefined) {
      project.description = payload.description;
    }

    await project.save();

    return NextResponse.json({
      message: "Project updated",
      project: {
        id: project.id,
        name: project.name,
        description: project.description,
        updatedAt: project.updatedAt,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
