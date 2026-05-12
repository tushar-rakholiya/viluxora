import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  pruneExpiredLockout,
  isLoginLocked,
  recordFailedPasswordAttempt,
  clearLoginLockout,
} from "@/lib/login-lockout";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = credentials.email.toLowerCase().trim();

        await pruneExpiredLockout(email);
        if (await isLoginLocked(email)) {
          throw new Error("AccountLocked");
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });
        if (!user) return null;

        const ok = await bcrypt.compare(credentials.password, user.password);
        if (!ok) {
          await recordFailedPasswordAttempt(email, user.id);
          return null;
        }

        await clearLoginLockout(email);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone ?? "",
          role: user.role as "user" | "admin",
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    /** Shorter-lived sessions reduce stolen-token risk (adjust UX vs security as needed). */
    maxAge: 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role as "user" | "admin";
        token.phone = ((user as { phone?: string }).phone ?? "") || "";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "user" | "admin";
        session.user.phone = (token.phone as string) || "";
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
