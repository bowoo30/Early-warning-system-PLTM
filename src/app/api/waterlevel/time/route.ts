// src/app/api/data/route.ts
import { NextResponse } from 'next/server';
import { pool } from '@/lib/dbConnect';

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return NextResponse.json({ error: 'Invalid date format. Use YYYY-MM-DD.' }, { status: 400 });
    }

    try {
        const query = `SELECT * FROM ccc_waterlevels 
        WHERE
        device_name = 'Waterlevel_Tailrace2' 
        AND 
        DATE(created_at) = $1 ORDER BY created_at ASC`;

        const values = [date];
        const result = await pool.query(query, values);

        return NextResponse.json({ data: result.rows || [] }, { status: 200 });
    } catch (error: any) {
        console.error('Database query error:', error.message, error.stack);
        return NextResponse.json({ error: 'Failed to fetch data from database.' }, { status: 500 });
    }
}