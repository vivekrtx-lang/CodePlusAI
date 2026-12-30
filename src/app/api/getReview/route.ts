import { NextResponse } from "next/server";
import ReviewModel from "@/models/Reviews";
import dbConnect from "@/lib/db";

export async function GET(req: Request) {
  try {
    await dbConnect();

    // Jab NextAuth add ho jaye, tab session se userId nikalna:
    // const session = await getServerSession(authOptions);
    // if (!session || !session.user) {
    //   return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    // }
    // const reviews = await ReviewModel.find({ userId: session.user._id }).sort({ createdAt: -1 });

    // Abhi bina auth ke saare reviews fetch karne ke liye:
    const reviews = await ReviewModel.find({}).sort({ createdAt: -1 });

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