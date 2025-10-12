import { NextResponse } from "next/server";
import { pool } from "@/lib/dbConnect";
import bcrypt from "bcrypt";


export async function POST(req: Request) {
    try {
        const role_id = 2;
        const { name, email, password } = await req.json();
        if (!name || !email || !password) {
            return NextResponse.json({ error: "Invalid data" }, { status: 400 });
        }

        const existingUser = await pool.query('SELECT * FROM users WHERE email= $1', [email]);
        if (existingUser.rows.length > 0) {
            return NextResponse.json({ error: "User already exists" }, { status: 409 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query('INSERT INTO users (name, email, password, role_id) VALUES ($1, $2, $3, $4) RETURNING *', [name, email, hashedPassword, role_id]);
        console.log('result', result);
        return NextResponse.json(result.rows[0]);

    } catch (error) {
        console.log('Register error', error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const { id, name, email, password } = await req.json();

        if (!id || !name || !email || !password) {
            return NextResponse.json({ error: "Invalid data" }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query('UPDATE users SET name = $1, email = $2, password = $3 WHERE id = $4 RETURNING *', [name, email, hashedPassword, id]);

        if (result.rows.length === 0) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }
        return NextResponse.json(result.rows[0]);
    } catch (error) {
        console.log('Update error', error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });

    }
}