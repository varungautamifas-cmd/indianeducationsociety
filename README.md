# The Indian Education Society Co. — Education News Platform

An independent education news publication with a public newsroom, modular education categories, an editorial review queue, RSS ingestion, and AI-assisted article drafting. The temporary working name EduToday has been replaced with **The Indian Education Society Co.** throughout the application.

## Current implementation

- Next.js App Router + TypeScript
- Responsive editorial-style homepage and category pages
- Published article routes with SEO metadata and NewsArticle structured data
- Supabase PostgreSQL schema and initial row-level security
- RSS ingestion endpoint and source management foundation
- AI relevance screening, headline and summary drafting, categorisation, tags and verification flags
- Pending-review queue for editors; ingestion does not auto-publish
- Sitemap and robots routes

## Important production boundaries

This is an MVP codebase, not a deployed or fully production-certified service. Configure and test Supabase, OpenAI, permitted RSS sources, authentication, admin permissions, scheduling, email notifications and monitoring before launch. No real articles are seeded. The public site intentionally shows an editorial empty state until approved stories exist.

## Setup

1. Install Node.js 20 or later.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and set the required values.
4. Create a Supabase project and apply the SQL migration in `supabase/migrations`.
5. Configure allowed RSS sources and their terms/licensing.
6. Run `npm run dev`.

## Environment

See `.env.example`. Keep all service-role and API credentials server-side; never commit `.env.local`.

## Deployment checklist

- Configure `NEXT_PUBLIC_SITE_URL` to the production domain.
- Verify Supabase RLS and admin authentication with separate editor/admin accounts.
- Configure a scheduler to call the ingestion endpoint securely.
- Add source-level rate limits, retry policy, job monitoring and alerting.
- Verify publisher permissions, RSS terms, attribution and source linking.
- Test AI prompt-injection handling and require human review for sensitive claims.
- Run type checking, build, security review and end-to-end tests before production.
