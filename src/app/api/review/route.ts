import { NextResponse } from "next/server";
import { reviewInputSchema } from "@/schemas/reviewSchema";
import { generateReview } from "@/lib/gemini";
import dbConnect from "@/lib/db";
import ReviewModel from "@/models/Reviews"; // 1. Model import karo (apne file naam ke hisaab se)

export async function POST(req: Request) {
  try {
    await dbConnect(); // 2. 'await' lagao

    // 1. Frontend se bheja gaya JSON data padhna
    const body = await req.json();

    // 2. Zod se input validate karna (Security Guard)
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

    // 3. Validated data nikalna
    const { type, content, language } = parsed.data;

    // 4. Gemini AI ko call karke structured JSON review lana
    const review = await generateReview(type, content, language);

    // 5. Review ko MongoDB mein save karna (3. Ye block missing tha)
    const savedReview = await ReviewModel.create({
      type,
      language: language || "general",
      content,
      result: review,
    });

    // 6. Frontend ko saved review wapas bhejna (_id aur createdAt ke saath)
    return NextResponse.json(
      {
        success: true,
        data: savedReview,
      },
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