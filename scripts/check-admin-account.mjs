import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
const [row] = await sql`select count(*)::int as count from admin_users where email = 'mubashshirk7666@gmail.com'`;
process.stdout.write(JSON.stringify({
  adminAccountPresent: row.count === 1,
  passwordHashConfigured: Boolean(process.env.ADMIN_PASSWORD_HASH),
  sessionSecretConfigured: Boolean(process.env.ADMIN_SESSION_SECRET),
}) + "\n");
