import { Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ApiError, handleApiError } from "@/lib/errors";
import { getProjectWithRole, requireAdmin } from "@/lib/project-access";
import { updateTaskSchema } from "@/lib/validations";
import { TaskModel } from "@/models/Task";

type RouteContext = {
  params: Promise<{ projectId: string; taskId: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const { projectId, taskId } = await context.params;
    const payload = updateTaskSchema.parse(await request.json());
    const { project, role } = await getProjectWithRole(projectId, authUser.userId);

    if (!Types.ObjectId.isValid(taskId)) {
      throw new ApiError(400, "Invalid task id");
    }

    const task = await TaskModel.findOne({
      _id: new Types.ObjectId(taskId),
      project: new Types.ObjectId(projectId),
    });

    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    if (role === "Member") {
      const canUpdateOwnTaskStatusOnly =
        task.assignedTo?.toString() === authUser.userId &&
        Object.keys(payload).length === 1 &&
        payload.status !== undefined;

      if (!canUpdateOwnTaskStatusOnly) {
        throw new ApiError(
          403,
          "Members can only update the status of tasks assigned to them",
        );
      }
    } else {
      requireAdmin(role);
    }

    if (payload.title !== undefined) {
      task.title = payload.title;
    }
    if (payload.description !== undefined) {
      task.description = payload.description;
    }
    if (payload.status !== undefined) {
      task.status = payload.status;
    }
    if (payload.assignedTo !== undefined) {
      const isMember = project.members.some(
        (member) => member.user.toString() === payload.assignedTo,
      );
      if (!isMember) {
        throw new ApiError(400, "Assigned user must be a member of the project");
      }
      task.assignedTo = new Types.ObjectId(payload.assignedTo);
    }
    if (payload.dueDate !== undefined) {
      task.dueDate = payload.dueDate ? new Date(payload.dueDate) : null;
    }

    await task.save();

    return NextResponse.json({
      message: "Task updated",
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
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const { projectId, taskId } = await context.params;
    const { role } = await getProjectWithRole(projectId, authUser.userId);
    requireAdmin(role);

    if (!Types.ObjectId.isValid(taskId)) {
      throw new ApiError(400, "Invalid task id");
    }

    const deleted = await TaskModel.findOneAndDelete({
      _id: new Types.ObjectId(taskId),
      project: new Types.ObjectId(projectId),
    });

    if (!deleted) {
      throw new ApiError(404, "Task not found");
    }

    return NextResponse.json({ message: "Task deleted" });
  } catch (error) {
    return handleApiError(error);
  }
}
