import {
  InferSchemaType,
  Model,
  Schema,
  Types,
  model,
  models,
} from "mongoose";

const projectMemberSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["Admin", "Member"],
      required: true,
      default: "Member",
    },
  },
  { _id: false },
);

const projectSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: {
      type: [projectMemberSchema],
      default: [],
      validate: {
        validator: (members: { user: Types.ObjectId }[]) =>
          new Set(members.map((member) => member.user.toString())).size ===
          members.length,
        message: "Duplicate project members are not allowed",
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

projectSchema.index({ "members.user": 1 });
projectSchema.index({ createdBy: 1 });

export type ProjectDocument = InferSchemaType<typeof projectSchema>;
export type ProjectRole = "Admin" | "Member";

export const ProjectModel: Model<ProjectDocument> =
  models.Project || model<ProjectDocument>("Project", projectSchema);
