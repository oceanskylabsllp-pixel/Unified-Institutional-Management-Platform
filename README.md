# OceanSky Campus

Unified Institutional Management Platform for a single educational institution.

## Architecture
- Next.js App Router + TypeScript
- PostgreSQL + Prisma ORM
- Opaque, random server-side sessions stored as SHA-256 token hashes
- bcrypt password verification
- Server-side role/permission resolution
- Private document-storage adapter planned; do not enable uploads until configured

## Local setup
1. Install Node.js 20+ and PostgreSQL 16+.
2. Copy `.env.example` to `.env`; configure `DATABASE_URL`, `INITIAL_ADMIN_EMAIL` and a unique `INITIAL_ADMIN_PASSWORD` of at least 14 characters.
3. Run `npm install`.
4. Run `npm run db:generate`.
5. Run `npm run db:migrate` and commit the generated migration directory.
6. Run `npm run db:seed`.
7. Run `npm run dev` and open `/login`.

The seed creates the initial administrator only when that account does not already exist. It does not reset an existing password on later runs. Remove bootstrap credentials from the deployment environment after setup.

## Current delivery status
- Dashboard requires an authenticated active session.
- Login/logout endpoints and a hashed server-side session store are implemented.
- Role and permission catalogue is seeded; helper functions resolve permissions server-side.
- A five-attempt / 15-minute login throttle is included.
- MFA is not implemented yet. Users with MFA enabled are blocked from password-only login until the MFA challenge flow is delivered.
- Full administration workflows, module CRUD, document storage and production monitoring remain in development.

This is not production-certified. Production requires complete MFA, authorisation coverage and automated tests, independent security review, privacy/legal review, backup restoration testing and institutional UAT.
