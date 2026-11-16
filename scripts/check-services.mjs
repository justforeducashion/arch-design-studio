import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
const [counts] = await sql`select count(*)::int as content_count, count(*) filter (where type = 'project')::int as projects from content_items where is_published`;
if (counts.content_count < 20 || counts.projects < 6) throw new Error("The seeded Neon content is incomplete.");
process.stdout.write(`Postgres: connected; ${counts.content_count} published records and ${counts.projects} projects.\n`);

const endpoint = process.env.AWS_ENDPOINT_URL_S3;
if (!endpoint || !process.env.AWS_REGION || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) throw new Error("Neon Object Storage configuration is incomplete.");
const client = new S3Client({ endpoint, region: process.env.AWS_REGION, forcePathStyle: true });
const bucket = "arch-design-studio-media";
const key = `verification/${randomUUID()}.txt`;
const payload = Buffer.from("ARCH DESIGN STUDIO Neon Object Storage verification");
await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: payload, ContentType: "text/plain" }));
const object = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
const actual = Buffer.from(await object.Body.transformToByteArray());
if (!actual.equals(payload)) throw new Error("Object Storage read-back did not match the uploaded bytes.");
await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
process.stdout.write("Neon Object Storage: upload, read-back, and cleanup succeeded.\n");
