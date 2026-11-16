import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";

if (!stdin.isTTY || !stdout.isTTY) throw new Error("Run this setup command in an interactive local terminal.");
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing. Run this command from the configured project root.");

const readline = createInterface({ input: stdin, output: stdout });
const password = await readline.question("Admin password (input will be visible): ");
const confirmation = await readline.question("Confirm password (input will be visible): ");
readline.close();
if (password.length < 12) throw new Error("Use a password with at least 12 characters.");
if (password !== confirmation) throw new Error("Passwords do not match.");

const passwordHash = await bcrypt.hash(password, 12);
const sessionSecret = randomBytes(48).toString("base64url");
const envPath = ".env.local";
let current = "";
try { current = await readFile(envPath, "utf8"); } catch {}
const values = { ADMIN_PASSWORD_HASH: passwordHash, ADMIN_SESSION_SECRET: sessionSecret };
for (const [key, value] of Object.entries(values)) {
  const line = `${key}=${value}`;
  const matcher = new RegExp(`^${key}=.*$`, "m");
  current = matcher.test(current) ? current.replace(matcher, line) : `${current}${current.endsWith("\n") || current.length === 0 ? "" : "\n"}${line}\n`;
}
await writeFile(envPath, current, { mode: 0o600 });

const sql = neon(process.env.DATABASE_URL);
await sql`insert into admin_users (email, password_hash) values ('mubashshirk7666@gmail.com', ${passwordHash}) on conflict (email) do update set password_hash = excluded.password_hash, updated_at = now()`;
stdout.write("Admin credentials configured locally. No secret values were displayed.\n");
