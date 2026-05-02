import { Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ApiError, handleApiError } from "@/lib/errors";
import { getProjectWithRole, requireAdmin } from "@/lib/project-access";
import { upsertProjectMemberSchema } from "@/lib/validations";
import { UserModel } from "@/models/User";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const { projectId } = await context.params;
    const payload = upsertProjectMemberSchema.parse(await request.json());

    const { project, role } = await getProjectWithRole(projectId, authUser.userId);
    requireAdmin(role);

    const userExists = await UserModel.exists({
      _id: new Types.ObjectId(payload.userId),
    });
    if (!userExists) {
      throw new ApiError(404, "User not found");
    }

    const existing = project.members.find(
      (member) => member.user.toString() === payload.userId,
    );
    if (existing) {
      existing.role = payload.role;
    } else {
      project.members.push({
        user: new Types.ObjectId(payload.userId),
        role: payload.role,
      });
    }

    await project.save();

    return NextResponse.json({
      message: "Member upserted",
      members: project.members.map((member) => ({
        userId: member.user.toString(),
        role: member.role,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
