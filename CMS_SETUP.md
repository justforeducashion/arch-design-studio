# ARCH DESIGN STUDIO CMS

## Neon setup

The app uses Neon Postgres through the server-side `@neondatabase/serverless` HTTP driver and Drizzle. Runtime reads/writes use Neon CLI's pooled `DATABASE_URL`; Drizzle migrations use `DATABASE_URL_UNPOOLED`. Uploaded media goes to the `arch-design-studio-media` Neon Object Storage bucket. The bucket is public-read because the existing public website displays its images; upload and delete operations still require the server-only branch credentials.

Neon infrastructure is declared in `neon.ts`. The production database has an empty-before-migration backup branch named `cms-pre-migration-backup`. To create or apply schema changes, first select the intended Neon branch, then run:

```powershell
neon checkout cms-development --env .env.local
npm run db:generate
npm run db:migrate
npm run db:seed
```

Review and test the development branch before repeating the migration/seed commands with `neon checkout production --env .env.local`. The migration only creates new tables and indexes. The seed is idempotent and inserts existing site content without deleting or replacing edited entries.

## Configure the one administrator

Run this once from an interactive terminal at the project root:

```powershell
npm run cms:setup-admin
```

Enter and confirm a password of at least 12 characters at the hidden prompts. The helper bcrypt-hashes it, creates a random session secret, stores both in ignored `.env.local`, and upserts the single allowed admin row (`mubashshirk7666@gmail.com`). It never prints the password, hash, or session secret. Keep `.env.local` out of source control and use the host's secret manager for any production runtime.

Start the app with `npm run dev`, then visit `/archdesignstudio`. Sign in with the fixed email and the password entered in the terminal. Sessions use an HTTP-only SameSite=Lax cookie, a 14-day expiry, and Secure cookies in production. There is no public registration or admin-creation endpoint.

## Managing content

Use the left navigation to choose a content collection, add an entry, or select an existing entry. Save/publish controls, order controls, image keys, descriptions, and module-specific JSON data are stored in Postgres. The Homepage Sections module controls section visibility and display order. Projects can be added under Completed Projects; published records appear on both the homepage carousel and `/projects`. Awards, founder, contact, impact figures, and footer description are initially seeded from the existing site. The Media Library accepts JPEG, PNG, WebP, and AVIF images up to 10 MB. New uploads are stored in Neon Object Storage; deleting a referenced image is rejected.

The initial imported images remain in `public/images` and are listed in the Media Library as local assets, preserving the current image URLs. New media uses Neon Object Storage URLs. Database edits to the connected published collections are read on each page request; normal content changes do not need a deployment. The Website Settings module includes the footer copy and configurable Studio at a Glance statistics.

## Environment variables

Neon CLI supplies `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, and `AWS_REGION`. `cms:setup-admin` creates `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET`. Do not prefix any of these with `NEXT_PUBLIC_`.

`npm run db:seed` can be run more than once; existing records with the same collection and slug are left untouched. `npm run db:generate` creates a new Drizzle migration after schema edits; inspect that SQL before applying it.
