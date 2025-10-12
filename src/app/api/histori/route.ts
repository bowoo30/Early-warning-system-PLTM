import { NextResponse } from 'next/server';
import { pool } from '@/lib/dbConnect';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const date = searchParams.get('date');
        const page = parseInt(searchParams.get('page') || '1', 10);
        const limit = parseInt(searchParams.get('limit') || '15', 10);
        const offset = (page - 1) * limit;

        if (!date) {
            return NextResponse.json({ error: 'Missing date parameter' }, { status: 400 });
        }

        const generators = await pool.query(
            `SELECT * FROM generator_data 
       WHERE DATE(created_at) = $1 
       ORDER BY created_at ASC 
       LIMIT $2 OFFSET $3`,
            [date, limit, offset]
        );

        const lines = await pool.query(
            `SELECT * FROM line_data 
       WHERE DATE(created_at) = $1 
       ORDER BY created_at ASC 
       LIMIT $2 OFFSET $3`,
            [date, limit, offset]
        );

        return NextResponse.json({
            generators: generators.rows,
            lines: lines.rows,
            pagination: { page, limit },
        });
    } catch (err) {
        console.error('API Error:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
