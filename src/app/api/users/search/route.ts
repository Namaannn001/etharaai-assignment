import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { handleApiError } from "@/lib/errors";
import { UserModel } from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    requireAuth(request);

    const query = request.nextUrl.searchParams.get("q") || "";
    if (query.length < 2) {
      return NextResponse.json({ users: [] });
    }

    const regex = new RegExp(query, "i");
    const users = await UserModel.find(
      { $or: [{ name: regex }, { email: regex }] },
      { _id: 1, name: 1, email: 1 },
    )
      .limit(10)
      .lean();

    return NextResponse.json({
      users: users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
