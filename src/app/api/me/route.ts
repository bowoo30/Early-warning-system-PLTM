// app/api/auth/me/route.ts
import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { pool } from '@/lib/dbConnect'
import { cookies } from 'next/headers'

const JWT_SECRET = process.env.JWT_SECRET || 'secret123'

export async function GET() {
    const cookieStore = await cookies()
    const token = cookieStore.get('token')?.value

    if (!token) {
        return NextResponse.json({ user: null }, { status: 401 })
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { id: number }

        const result = await pool.query(
            'SELECT id, name, email FROM users WHERE id = $1',
            [decoded.id]
        )

        const user = result.rows[0]
        if (!user) return NextResponse.json({ user: null }, { status: 404 })

        return NextResponse.json({ user }, { status: 200 })
    } catch (err) {
        console.error('Invalid JWT', err)
        return NextResponse.json({ user: null }, { status: 401 })
    }
}
