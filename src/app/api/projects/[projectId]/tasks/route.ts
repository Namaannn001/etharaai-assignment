import { Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ApiError, handleApiError } from "@/lib/errors";
import { getProjectWithRole } from "@/lib/project-access";
import { createTaskSchema } from "@/lib/validations";
import { TaskModel } from "@/models/Task";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

function isProjectMember(projectMembers: { user: Types.ObjectId }[], userId: string) {
  return projectMembers.some((member) => member.user.toString() === userId);
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const { projectId } = await context.params;
    await getProjectWithRole(projectId, authUser.userId);

    const tasks = await TaskModel.find({
      project: new Types.ObjectId(projectId),
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      tasks: tasks.map((task) => ({
        id: task._id.toString(),
        project: task.project.toString(),
        title: task.title,
        description: task.description,
        status: task.status,
        assignedTo: task.assignedTo ? task.assignedTo.toString() : null,
        dueDate: task.dueDate,
        createdBy: task.createdBy.toString(),
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const { projectId } = await context.params;
    const payload = createTaskSchema.parse(await request.json());
    const { project } = await getProjectWithRole(projectId, authUser.userId);

    if (
      payload.assignedTo &&
      !isProjectMember(project.members, payload.assignedTo)
    ) {
      throw new ApiError(400, "Assigned user must be a member of the project");
    }

    const task = await TaskModel.create({
      project: new Types.ObjectId(projectId),
      title: payload.title,
      description: payload.description ?? "",
      status: payload.status ?? "Todo",
      assignedTo: payload.assignedTo
        ? new Types.ObjectId(payload.assignedTo)
        : null,
      dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
      createdBy: new Types.ObjectId(authUser.userId),
    });

    return NextResponse.json(
      {
        message: "Task created",
        task: {
          id: task.id,
          project: task.project.toString(),
          title: task.title,
          description: task.description,
          status: task.status,
          assignedTo: task.assignedTo ? task.assignedTo.toString() : null,
          dueDate: task.dueDate,
          createdBy: task.createdBy.toString(),
          createdAt: task.createdAt,
          updatedAt: task.updatedAt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
