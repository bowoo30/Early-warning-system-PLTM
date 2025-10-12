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
        const values = [date];

        const queryGen = `
            SELECT id, created_at, device_name, gen_p 
            FROM ccc_generators 
            WHERE DATE(created_at) = $1
            AND device_name IN ('GENERATOR_UNIT_1', 'GENERATOR_UNIT_2')
            ORDER BY created_at ASC
        `;

        const queryLine = `
            SELECT id, created_at, line_p 
            FROM ccc_lines 
            WHERE DATE(created_at) = $1
            ORDER BY created_at ASC
        `;

        const [genResult, lineResult] = await Promise.all([
            pool.query(queryGen, values),
            pool.query(queryLine, values),
        ]);

        return NextResponse.json({
            generators: genResult.rows || [],
            lines: lineResult.rows || [],
        }, { status: 200 });

    } catch (error: any) {
        console.error('Database query error:', error.message, error.stack);
        return NextResponse.json({ error: 'Failed to fetch data from database.' }, { status: 500 });
    }
}
