import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ApiError, handleApiError } from "@/lib/errors";
import { hashPassword, signAuthToken } from "@/lib/auth";
import { signupSchema } from "@/lib/validations";
import { UserModel } from "@/models/User";

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const payload = signupSchema.parse(await request.json());

    const existingUser = await UserModel.findOne({ email: payload.email });
    if (existingUser) {
      throw new ApiError(409, "Email already in use");
    }

    const passwordHash = await hashPassword(payload.password);
    const user = await UserModel.create({
      name: payload.name,
      email: payload.email,
      passwordHash,
    });

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    return NextResponse.json(
      {
        message: "Signup successful",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
