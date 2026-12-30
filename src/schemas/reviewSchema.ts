import {z} from "zod";

export const reviewInputSchema=z.object({
type:z.enum(['code','resume']),
    content:z.string()
    .trim()
    .min(20,"MINIMUM 20 CHARACTERS ARE NEEDED FOR AI OVERVIEW!")
    .max(1500,"AT MAX 1500 CHARACTERS ARE ALLOWED!"),
    language:z.string().optional()

})

export type ReviewInput = z.infer<typeof reviewInputSchema>;

