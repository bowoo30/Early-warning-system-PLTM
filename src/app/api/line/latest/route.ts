// src/app/api/line/latest/route.ts

import { NextResponse } from 'next/server';
import { pool } from '@/lib/dbConnect';

export async function GET() {
    try {
        const result = await pool.query(`
      SELECT 
        id,
        line_p, line_q, line_f,
        line_vr, line_vs, line_vt,
        line_ir, line_is, line_it
      FROM ccc_lines
      ORDER BY created_at DESC
      LIMIT 1;
    `);

        if (result.rows.length === 0) {
            return NextResponse.json({ error: "No data found" }, { status: 404 });
        }

        return NextResponse.json(result.rows[0]); // 👈 return satu objek, bukan array
    } catch (error) {
        console.error("Database Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
