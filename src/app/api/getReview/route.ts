import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/option";
import ReviewModel from "@/models/Reviews";
import dbConnect from "@/lib/db";

export async function GET(req: Request) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    if (!session || !session.user?._id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }

    // Sirf logged-in user ke apne reviews fetch karo
    const reviews = await ReviewModel.find({ userId: session.user._id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: reviews,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error occurred while fetching Reviews!", err);
    return NextResponse.json(
      {
        success: false,
        error: "Problem in fetching your reviews list.",
      },
      { status: 500 }
    );
  }
}