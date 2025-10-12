// /app/api/auth/[...nextauth]/route.ts

import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { pool } from "@/lib/dbConnect";
import bcrypt from "bcrypt";
import type { NextAuthOptions } from "next-auth";
import type { User as NextAuthUser } from "next-auth"; // gunakan NextAuth typing

// Extend user untuk authorize
interface DBUser extends NextAuthUser {
    id: string;
    role_id: number;
}

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "text" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials): Promise<DBUser | null> {
                const { email, password } = credentials ?? {};

                if (!email || !password) return null;

                try {
                    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
                    const user = result.rows[0];

                    if (!user) return null;

                    const isValid = await bcrypt.compare(password, user.password);
                    if (!isValid) return null;

                    // Kirim data ke session (role_id disertakan)
                    return {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role_id: user.role_id,
                    };
                } catch (error) {
                    console.error("Authorize error:", error);
                    return null;
                }
            },
        }),
    ],

    session: {
        strategy: "jwt",
        maxAge: 60 * 60, // 1 jam
    },

    pages: {
        signIn: "/auth/login",
    },

    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                // Inject role_id ke JWT
                token.role_id = (user as DBUser).role_id;
                token.id = user.id; // opsional: jika ingin id juga
            }
            return token;
        },

        async session({ session, token }) {
            // Inject role_id ke session
            session.user.role_id = token.role_id as number;
            session.user.id = token.id as string; // opsional
            return session;
        },
    },

    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
