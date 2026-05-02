import { NextResponse } from "next/server";
import { comparePassword, signAuthToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ApiError, handleApiError } from "@/lib/errors";
import { loginSchema } from "@/lib/validations";
import { UserModel } from "@/models/User";

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const payload = loginSchema.parse(await request.json());

    const user = await UserModel.findOne({ email: payload.email });
    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isValidPassword = await comparePassword(
      payload.password,
      user.passwordHash,
    );
    if (!isValidPassword) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    return NextResponse.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
