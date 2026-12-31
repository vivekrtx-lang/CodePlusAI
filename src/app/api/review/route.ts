import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/option";
import { reviewInputSchema } from "@/schemas/reviewSchema";
import { generateReview } from "@/lib/gemini";
import dbConnect from "@/lib/db";
import ReviewModel from "@/models/Reviews";

export async function POST(req: Request) {
  try {
    await dbConnect();

    // 1. Check karo user logged in hai ya nahi
    const session = await getServerSession(authOptions);
    if (!session || !session.user?._id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please login first." },
        { status: 401 }
      );
    }
    
console.log("SESSION IN REVIEW API:", session);
    const body = await req.json();

    const parsed = reviewInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid input",
        },
        { status: 400 }
      );
    }

    const { type, content, language } = parsed.data;
    const review = await generateReview(type, content, language);

    // 2. Review ko current user ki _id ke saath save karo
    const savedReview = await ReviewModel.create({
      userId: session.user._id,
      type,
      language: language || "general",
      content,
      result: review,
    });

    return NextResponse.json(
      { success: true, data: savedReview },
      { status: 201 }
    );
  } catch (error) {
    console.error("Review API Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Problem in generating AI review! Please try again later.",
      },
      { status: 500 }
    );
  }
}