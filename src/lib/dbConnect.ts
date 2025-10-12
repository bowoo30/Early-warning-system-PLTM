import { Pool } from "pg";
import { config } from "dotenv";

config();

export const pool = new Pool({
    host: 'localhost',
    port: 5433,
    user: 'postgres',
    password: 'admin',
    database: 'db_ccc',
    idleTimeoutMillis: 30000, // 30s
    connectionTimeoutMillis: 2000, // 2s
})

console.log(process.env.HOST);

pool.on('error', (err) => {
    console.error('Unexpected error on idle PostgreSQL client', err)
});