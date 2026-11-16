import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
const rows = await sql`select table_schema, table_name from information_schema.tables where table_schema not in ('pg_catalog', 'information_schema') order by table_schema, table_name`;
process.stdout.write(JSON.stringify(rows.map((row) => `${row.table_schema}.${row.table_name}`)));
