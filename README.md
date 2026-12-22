# Ashu Website — Advocate Ashutosh Saini

Bilingual (English/Hindi) public professional-information website, legal-information assistant and private office workflow.

## Stack

- Next.js App Router, React and TypeScript
- Vercel hosting and scheduled jobs
- Supabase Auth, Postgres and Row Level Security
- Optional OpenAI API integration; curated legal knowledge works without an API key

## Public routes

- Website: `/en/` and `/hi/`
- Professional profile: `/[lang]/about`
- Practice areas: `/[lang]/practice-areas`
- Guided legal information: `/[lang]/legal-guide`
- FAQs: `/[lang]/faqs`
- Courts and jurisdiction: `/[lang]/courts`
- Legal blog: `/[lang]/blog` and `/[lang]/blog/[slug]`
- Appointment requests: `/[lang]/appointments`
- Contact, privacy and disclaimer: `/[lang]/contact`, `/[lang]/privacy`, `/[lang]/disclaimer`

The appointment page displays office-published slots. Requests are 30 minutes, in-person or online, and remain pending until separately confirmed by the office. Appointment requests do not create an advocate-client relationship.

## Ashu AI

- Bilingual assistant with a curated legal knowledge base; no API key is required for the fallback.
- Optional server-side generative responses through a provider adapter supporting OpenAI and OpenAI-compatible chat-completions endpoints. The adapter is inactive without credentials; the curated FAQ and approved-knowledge fallback remains available.
- Configure `ASHU_AI_PROVIDER`, `ASHU_AI_BASE_URL`, `ASHU_AI_API_KEY` and `ASHU_AI_MODEL` as server-only environment variables when a provider is selected. Legacy `OPENAI_API_KEY` and `OPENAI_MODEL` remain supported.
- Official legal-resource links and clear general-information-only boundaries.
- Chat transcripts are not stored by the website. Visitors can clear the current in-memory conversation.
- Visitors are warned not to submit case facts, personal identifiers, documents or confidential information.

## Private administration

- No public administrator registration. Staff are invited through Supabase Auth.
- Roles are stored in server-controlled `profiles.role`: `owner`, `advocate`, `editor`.
- Admin dashboard, appointment management, enquiry workflow, client CRM, operational insights and AI knowledge training.
- Bilingual blog drafting and advocate approval workflow. AI-generated drafts are never automatically published.
- Private enquiries and client records are server-only; do not add public Data API policies.
- The current application does not provide a client document vault or authenticated client portal. Do not expose case files or client records until verified client identity, account ownership, row-level isolation, consent, auditability and recovery procedures have been implemented and tested.

## Environment configuration

See `.env.example`. Secrets must remain server-side; never use a `NEXT_PUBLIC_` prefix for privileged credentials. Keep public contact submissions, chatbot AI mode and optional integrations disabled until the required legal, privacy and provider reviews are complete.

Required values for connected features include the Supabase project URL, publishable key and server-only secret. Optional AI drafting/replies require a server-side OpenAI key. Scheduled jobs require a strong `CRON_SECRET` and verified official feed URLs.

## Local development and release gates

Use Node.js 22 (see `package.json`).

1. Install dependencies with `npm install`.
2. Configure local test values in `.env.local` based on `.env.example`.
3. Run `npm run dev`.
4. Run `npm run typecheck` and `npm run build` before release.

The Ashu Website 12.0 pull-request quality gate runs TypeScript validation and a production build before merge. The production smoke workflow checks the canonical production routes after a push to `main`.

## Database and security

- Review `sql/production_schema.sql` and `sql/ADMIN_SETUP.md` before applying schema changes or inviting staff.
- Privileged Supabase keys are isolated in server-only modules.
- Public chat is not persisted; private enquiry and CRM access is role-checked server-side.
- Keep RLS enabled on exposed tables. Do not use user-editable `user_metadata` for authorization.
- Enable Supabase leaked-password protection and administrator MFA in the Supabase Auth settings; the application must not claim MFA is enforced until an AAL2 check is implemented and verified.
- Review backups, retention, incident response and professional-conduct requirements before enabling data collection.

## Professional and privacy compliance

The website provides general information, not legal advice. It must not make guarantees, unsupported claims, rankings, testimonials or pressure-based solicitations. Review the content and all contact/appointment flows against Bar Council of India rules and applicable privacy requirements before public use. A disclaimer alone does not establish compliance.
