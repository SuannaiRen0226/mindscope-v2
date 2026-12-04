// MindScope V2.0 — Auth.js (NextAuth v5) configuration (Stage 4).
//
// Choice: Auth.js with a Credentials provider (email + scrypt-hashed
// password) and JWT sessions — no DB adapter, no SMTP/OAuth provider
// configured yet. Anonymous use stays the default: login is optional and
// only needed for history, longitudinal comparison and account deletion.
// OAuth (e.g. Google) can be added later as another provider in this
// same file without touching the session shape.
//
// The JWT carries only id / email / role / ageBand — never answers,
// scores or report text.
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/password";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [
    Credentials({
      name: "邮箱登录",
      credentials: {
        email: { label: "邮箱", type: "email" },
        password: { label: "密码", type: "password" },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const user = await db.user.findUnique({ where: { email: parsed.data.email } });
        if (!user || !user.passwordHash) return null;
        const ok = await verifyPassword(parsed.data.password, user.passwordHash);
        if (!ok) return null;
        return { id: user.id, email: user.email ?? undefined, name: user.name ?? undefined };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.userId = user.id;
      return token;
    },
    async session({ session, token }) {
      const userId = typeof token.userId === "string" ? token.userId : null;
      if (userId) {
        const row = await db.user.findUnique({
          where: { id: userId },
          select: { id: true, email: true, role: true, ageBand: true },
        });
        if (row) {
          session.user = {
            ...session.user,
            id: row.id,
            email: row.email ?? undefined,
            role: row.role,
            ageBand: row.ageBand,
          } as typeof session.user & { id: string; role: string; ageBand: string };
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/account/login",
  },
});

declare module "next-auth" {
  interface Session {
    user?: {
      id?: string;
      email?: string | null;
      name?: string | null;
      image?: string | null;
      role?: string;
      ageBand?: string;
    };
  }
}
