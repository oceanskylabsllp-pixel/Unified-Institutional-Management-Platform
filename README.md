# OceanSky Campus

Unified Institutional Management Platform for a single educational institution.

## Product scope

OceanSky Campus connects institutional administration, admissions, student information, academics, LMS, examinations, faculty and HR, research, IQAC/accreditation, student development, placements, finance, library, campus operations, alumni, analytics and security governance.

## Architecture

- Next.js App Router + TypeScript
- PostgreSQL + Prisma ORM
- Server-side authentication and role/permission checks
- Private document-storage adapter (configure a private object store before production)
- Audit events for sensitive operations

## Security baseline

- Deny-by-default permissions and server-side authorisation
- HttpOnly session cookies; Secure in production
- Password hashing; no plaintext passwords
- No secrets committed to source control
- Private file storage; never expose uploaded records through public URLs
- Audit logging and data-retention workflows

## Local setup

1. Install Node.js 20+ and PostgreSQL 16+.
2. Copy `.env.example` to `.env` and set a strong `AUTH_SECRET` and database URL.
3. Run `npm install`.
4. Run `npm run db:generate && npm run db:migrate && npm run db:seed`.
5. Run `npm run dev`.

The seed command creates the first administrator only from environment-provided credentials. Change the initial password immediately.

## Delivery status

This repository is the initial development foundation, not a production-certified institutional system. Production requires security testing, privacy/legal review, backup restoration testing, integration validation and institutional UAT. See `docs/IMPLEMENTATION-PLAN.md` and `docs/SECURITY-PRIVACY.md`.
