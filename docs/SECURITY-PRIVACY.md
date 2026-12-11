# Security, Privacy and Data Governance Baseline

## Deployment boundary
Dedicated environment for one institution. Keep database, object storage, secrets and backups private. Do not use real student or employee data in development environments.

## Identity and access
- Unique accounts; no shared administrator logins.
- MFA for privileged roles.
- Deny-by-default RBAC plus contextual checks for department, record ownership, assignment and case.
- Re-check authorisation on every server request and document download.
- Short-lived sessions, revocation and secure account recovery.
- Just-in-time, approved and time-limited support access.

## Data governance
- Maintain a data inventory with purpose, lawful basis, owner, classification, recipients and retention.
- Provide clear privacy notices and rights/grievance workflows.
- Record consent only where consent is the appropriate lawful basis; support withdrawal where applicable.
- Minimise collection and restrict secondary use.
- Define retention schedules and legal holds before enabling deletion.
- Document institution/OceanSky controller-processor responsibilities contractually.

## Technical controls
- TLS in transit and encryption at rest.
- Argon2id or a suitably configured password hashing algorithm.
- Secrets manager; never commit credentials or production data.
- Private object storage with malware scanning and expiring, authorised download links.
- Validate file types, sizes and content; store generated object keys, not user-controlled paths.
- API rate limiting, schema validation, CSRF protection where cookie-authenticated mutations are used, secure headers and safe error messages.
- Centralised monitoring and protected audit logs; do not log passwords, tokens, OTPs or unnecessary sensitive payloads.
- Dependency, SAST, DAST and infrastructure scans.
- Encrypted, access-separated backups and tested restoration.

## Sensitive domains
Research ideas, counselling, grievances, examination marks, finance, HR and ethics records require narrower, case/project-level permissions. Institution administrators do not automatically receive unrestricted access to every sensitive record.

## AI controls
- Retrieval must enforce the requesting user's permissions before context is sent to a model.
- No confidential data sent to public AI services without approved contractual, technical and legal controls.
- No model training on institutional data by default.
- Human review for consequential decisions.
- Prompt-injection controls for uploaded documents.
- Module-level AI disable switch and vendor/data-flow register.

## Incident response
Maintain named security/privacy contacts, incident severity definitions, containment playbooks, evidence preservation, recovery plans and applicable regulatory notification timelines. Assess CERT-In directions and DPDP commencement/rules as applicable at deployment time.

## Release blockers
No production launch until threat modelling, access-control tests, penetration testing, privacy review, backup restoration, monitoring and institutional UAT have passed. This document is an engineering baseline, not a legal opinion or certification.
