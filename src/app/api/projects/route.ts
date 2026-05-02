import { Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ApiError, handleApiError } from "@/lib/errors";
import { createProjectSchema } from "@/lib/validations";
import { ProjectModel } from "@/models/Project";
import { UserModel } from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);

    const projects = await ProjectModel.find({
      "members.user": new Types.ObjectId(authUser.userId),
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      projects: projects.map((project) => ({
        id: project._id.toString(),
        name: project.name,
        description: project.description,
        members: project.members.map((member) => ({
          userId: member.user.toString(),
          role: member.role,
        })),
        createdBy: project.createdBy.toString(),
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const payload = createProjectSchema.parse(await request.json());

    const incomingMembers = payload.members ?? [];
    const uniqueMemberIds = new Set<string>([authUser.userId]);
    for (const member of incomingMembers) {
      uniqueMemberIds.add(member.userId);
    }

    const membersExist = await UserModel.countDocuments({
      _id: { $in: [...uniqueMemberIds].map((id) => new Types.ObjectId(id)) },
    });

    if (membersExist !== uniqueMemberIds.size) {
      throw new ApiError(400, "One or more member user ids are invalid");
    }

    const membersMap = new Map<string, "Admin" | "Member">();
    membersMap.set(authUser.userId, "Admin");
    for (const member of incomingMembers) {
      if (member.userId !== authUser.userId) {
        membersMap.set(member.userId, member.role);
      }
    }

    const project = await ProjectModel.create({
      name: payload.name,
      description: payload.description ?? "",
      createdBy: authUser.userId,
      members: [...membersMap.entries()].map(([userId, role]) => ({
        user: new Types.ObjectId(userId),
        role,
      })),
    });

    return NextResponse.json(
      {
        message: "Project created",
        project: {
          id: project.id,
          name: project.name,
          description: project.description,
          members: project.members.map((member) => ({
            userId: member.user.toString(),
            role: member.role,
          })),
          createdBy: project.createdBy.toString(),
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
