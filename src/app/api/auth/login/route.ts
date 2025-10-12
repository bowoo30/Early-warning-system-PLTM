import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/dbConnect";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function POST(req: NextRequest) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json({ error: "Invalid data" }, { status: 400 });
        }

        const existingUser = await pool.query('SELECT * FROM users WHERE email= $1', [email]);
        if (existingUser.rows.length === 0) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const user = existingUser.rows[0];
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET as string, { expiresIn: "1h" });
        await pool.query(
            'UPDATE users SET token = $1 WHERE id = $2',
            [token, user.id]
        )
        const response = NextResponse.json({ message: "Login berhasil" }, { status: 200 });

        response.cookies.set('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;
    } catch (error) {
        console.error("Login error", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
