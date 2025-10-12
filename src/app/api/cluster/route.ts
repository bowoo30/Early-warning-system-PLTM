import { NextResponse } from "next/server";
import { pool } from "@/lib/dbConnect";


export async function GET(req: Request) {
    try {
        const query = 'SELECT * FROM clustering_result;';
        const result = await pool.query(query);
        return NextResponse.json(result.rows ?? [], { status: 200 });

    } catch (error) {
        console.error('Database query error:', error);
        return NextResponse.json({ error: 'Failed to fetch data from database.' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();

        if (!Array.isArray(body)) {
            return NextResponse.json({ error: "Invalid data format. Expected array." }, { status: 400 });
        }

        const client = await pool.connect();

        try {
            await client.query("BEGIN");

            for (const item of body) {
                const { id, gen_1, gen_2, line } = item;

                // Update existing data by ID
                await client.query(
                    `UPDATE clustering_result
                    SET gen_1 = $1, gen_2 = $2, line = $3
                    WHERE id = $4
                    `,
                    [gen_1, gen_2, line, id]
                );
            }

            await client.query("COMMIT");
            return NextResponse.json({ message: "Data clustering berhasil disimpan." }, { status: 200 });
        } catch (err) {
            await client.query("ROLLBACK");
            console.error("Transaction error:", err);
            return NextResponse.json({ error: "Database transaction failed." }, { status: 500 });
        } finally {
            client.release();
        }
    } catch (error) {
        console.error("POST error:", error);
        return NextResponse.json({ error: "Invalid request." }, { status: 500 });
    }
}