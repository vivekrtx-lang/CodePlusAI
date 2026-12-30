import { resend } from "@/lib/resend";
import { boolean } from "zod";
import VerificationEmail from "../../emails/verifiactionEmail";

export async function sendVerificationEmail(email:string,verifyCode:string,username:string):Promise<{success:boolean, message:string}>{
   try {
    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: email,
      subject: 'Mystery Message | Verification Code',
      react: VerificationEmail({ username, otp: verifyCode }),
    });

    return { success: true, message: 'Verification email sent successfully.' };
  } catch (emailError) {
    console.error('Error sending verification email:', emailError);
    return { success: false, message: 'Failed to send verification email.' };
  }
}
