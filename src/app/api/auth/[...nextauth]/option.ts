import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/db";
import UserModel from "@/models/user"; // apne file naam (user/User) se match rakhna

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials: any): Promise<any> {
        await dbConnect();

        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email aur password dono zaroori hain.");
        }

        try {
          // .select("+password") kyunki User model mein select: false lagaya tha
          const user = await UserModel.findOne({
            $or: [
              { email: credentials.email.toLowerCase().trim() },
              { username: credentials.email.trim() },
            ],
          }).select("+password");

          if (!user) {
            throw new Error("Is email ya username se koi account nahi mila.");
          }

          if (!user.isVerified) {
            throw new Error("Please login se pehle apna email verify karo.");
          }

          const isPasswordCorrect = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isPasswordCorrect) {
            throw new Error("Galat password hai.");
          }

          // Yahan se jo object return hoga, wahi jwt() callback ke 'user' mein jayega
          return {
            _id: user._id.toString(),
            username: user.username,
            email: user.email,
            isVerified: user.isVerified,
          };
        } catch (err: any) {
          throw new Error(err?.message || "Login mein problem aayi.");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Login ke waqt sirf ek baar 'user' defined hota hai
      if (user) {
        token._id = user._id?.toString();
        token.isVerified = user.isVerified;
        token.username = user.username;
      }
      return token;
    },
    async session({ session, token }) {
      // Har request par token se data session.user mein copy hota hai
      if (token && session.user) {
        session.user._id = token._id;
        session.user.isVerified = token.isVerified;
        session.user.username = token.username;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};