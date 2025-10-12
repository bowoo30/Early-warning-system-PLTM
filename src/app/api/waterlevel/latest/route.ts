// src/app/api/line/latest/route.ts

import { NextResponse } from 'next/server';
import { pool } from '@/lib/dbConnect';

export async function GET() {
    try {
        const result = await pool.query(`
      SELECT *
        FROM ccc_waterlevels
        WHERE device_name = 'Waterlevel_Tailrace2'
        ORDER BY created_at ASC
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
