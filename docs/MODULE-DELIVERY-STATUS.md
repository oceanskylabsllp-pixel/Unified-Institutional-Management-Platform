# Module Delivery Status

This status is intentionally conservative. A navigation tile or database model is not a completed workflow.

| Module | Current state | Remaining implementation |
|---|---|---|
| Institutional dashboard | Initial UI shell | Live data, role-specific widgets, filters and actions |
| Institution setup | Data model foundation | Configuration screens, validation and approval |
| Identity and access | User/role/session schema only | Login, MFA, session lifecycle, RBAC/ABAC middleware, permission administration and tests |
| Admissions | Initial application model | Enquiry, forms, document verification, merit, approvals, fee integration and notifications |
| SIS | Student model foundation | Complete student lifecycle, guardian/contact, enrolment, transfers and records |
| Academics | Department/programme/course models | Curriculum, academic calendar, timetable, faculty allocation and attendance |
| LMS | Not implemented | Course delivery, content, assignments, grading and progress |
| Examinations | Not implemented | Scheduling, eligibility, marks, moderation, approval and publication |
| Faculty and HR | Faculty model foundation | Recruitment, contracts, leave, workload, appraisal and payroll integration |
| Research and PhD | Research project model foundation | Scholars, supervisors, milestones, ethics, grants, outputs and IPR |
| IQAC / NAAC / NBA | Evidence model foundation | Framework configuration, criteria mapping, validation, gap analysis and ATR |
| Student development | Not implemented | Skills, mentoring, activities, competency and certificates |
| Placements | Not implemented | Company onboarding, candidate consent, applications, interview and offer lifecycle |
| Finance | Not implemented | Fees, invoices, reconciliation, budgets and accounting integration |
| Library | Not implemented | Catalogue, circulation, acquisition and digital resources |
| Campus operations | Not implemented | Assets, facilities, maintenance and inventory |
| Alumni | Not implemented | Graduation transition, alumni directory and engagement |
| Analytics and AI | Not implemented | Data warehouse, reports, permission-aware retrieval and AI governance |
| Privacy and security | Documentation and initial headers only | Enforced access controls, encryption configuration, secure storage, audit coverage, monitoring, tests and incident workflows |

## Release gates

Do not use real institutional personal data until authentication, server-side authorisation, secure document storage, privacy notices, retention, audit, backup and incident response are implemented and reviewed. Do not represent the application as production-ready until automated tests, independent security assessment, restore drills and institutional acceptance testing pass.
