import { NextResponse } from 'next/server';
import { pool } from '@/lib/dbConnect';

export async function GET() {
    try {
        const data = await pool.query(`
            SELECT DISTINCT ON (device_name) *
            FROM ccc_generators
            WHERE device_name IN ('GENERATOR_UNIT_1', 'GENERATOR_UNIT_2')
            ORDER BY device_name, created_at DESC;
        `);

        return NextResponse.json(data.rows);
    } catch (error) {
        console.error("Database Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
