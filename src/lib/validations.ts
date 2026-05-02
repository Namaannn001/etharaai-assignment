import { z } from "zod";

const objectId = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const role = z.enum(["Admin", "Member"]);
const taskStatus = z.enum(["Todo", "InProgress", "Done"]);

export const signupSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.email().max(255).transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.email().max(255).transform((email) => email.toLowerCase()),
  password: z.string().min(8).max(128),
});

export const createProjectSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  members: z
    .array(
      z.object({
        userId: objectId,
        role,
      }),
    )
    .optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  description: z.string().max(1000).optional(),
});

export const upsertProjectMemberSchema = z.object({
  userId: objectId,
  role,
});

export const createTaskSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  status: taskStatus.optional(),
  assignedTo: objectId.optional(),
  dueDate: z.iso.datetime().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().max(1000).optional(),
  status: taskStatus.optional(),
  assignedTo: objectId.optional(),
  dueDate: z.iso.datetime().nullable().optional(),
});
