// types/next-auth.d.ts
import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            name?: string | null;
            email?: string | null;
            image?: string | null;
            role_id?: number; // ✅ tambahkan role_id
        };
    }

    interface User extends DefaultUser {
        role_id?: number;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        role_id?: number;
    }
}
