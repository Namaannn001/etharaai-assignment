import { Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { handleApiError } from "@/lib/errors";
import { ProjectModel } from "@/models/Project";
import { TaskModel } from "@/models/Task";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = requireAuth(request);
    const userObjectId = new Types.ObjectId(authUser.userId);
    const now = new Date();

    const [projectCount, assignedTasks, statusAgg, overdueTasks] =
      await Promise.all([
        ProjectModel.countDocuments({
          "members.user": userObjectId,
        }),
        TaskModel.find({ assignedTo: userObjectId })
          .sort({ dueDate: 1, createdAt: -1 })
          .lean(),
        TaskModel.aggregate<{ _id: string; count: number }>([
          { $match: { assignedTo: userObjectId } },
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ]),
        TaskModel.find({
          assignedTo: userObjectId,
          dueDate: { $lt: now },
          status: { $ne: "Done" },
        }).lean(),
      ]);

    const statusCounts = {
      Todo: 0,
      InProgress: 0,
      Done: 0,
    };

    for (const row of statusAgg) {
      if (row._id in statusCounts) {
        statusCounts[row._id as keyof typeof statusCounts] = row.count;
      }
    }

    return NextResponse.json({
      summary: {
        projects: projectCount,
        assignedTasks: assignedTasks.length,
        overdueTasks: overdueTasks.length,
        statusCounts,
      },
      tasks: assignedTasks.map((task) => ({
        id: task._id.toString(),
        title: task.title,
        status: task.status,
        projectId: task.project.toString(),
        dueDate: task.dueDate,
        assignedTo: task.assignedTo ? task.assignedTo.toString() : null,
        createdAt: task.createdAt,
      })),
      overdue: overdueTasks.map((task) => ({
        id: task._id.toString(),
        title: task.title,
        status: task.status,
        projectId: task.project.toString(),
        dueDate: task.dueDate,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
