import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IReview extends Document {
  userId?: Types.ObjectId; // Auth lagne ke baad har review user se link hoga
  type: "code" | "resume";
  language?: string;
  content: string; // User ka original code ya resume text
  result: {
    score: number;
    roast: string;
    strengths: string[];
    weaknesses: string[];
    fixes: string[];
    interviewQuestions: string[];
  };
  createdAt: Date;
}

export const ReviewSchema: Schema<IReview> = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false, // Abhi auth nahi hai isliye temporary false; Step 4 mein true karenge
    },
    type: {
      type: String,
      enum: ["code", "resume"],
      required: true,
    },
    language: {
      type: String,
      default: "general",
    },
    content: {
      type: String,
      required: true,
    },
    result: {
      score: { type: Number, required: true },
      roast: { type: String, required: true },
      strengths: [{ type: String }],
      weaknesses: [{ type: String }],
      fixes: [{ type: String }],
      interviewQuestions: [{ type: String }],
    },
  },
  { timestamps: true }
);

const ReviewModel =
  (mongoose.models.Review as Model<IReview>) ||
  mongoose.model<IReview>("Review", ReviewSchema);

export default ReviewModel;