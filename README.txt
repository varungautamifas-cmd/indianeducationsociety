THE INDIAN EDUCATION SOCIETY CO. — EDITORIAL UPGRADE FILES

This is an overlay bundle for the existing Next.js repository. It is not a complete website.
It adds an editor login, an article workspace, full article body support, source credit, and revision snapshots.

IMPORTANT: GitHub connection available during preparation was read-only. These files have NOT been committed to your repository or deployed to Vercel.

FILES TO ADD/REPLACE
1) ADD: supabase/migrations/0002_editorial_body.sql
2) ADD: lib/editor-session.ts
3) ADD: app/api/admin/login/route.ts
4) ADD: app/api/admin/articles/route.ts
5) ADD: app/api/articles/[id]/route.ts
6) REPLACE: app/api/articles/[id]/publish/route.ts
7) ADD: app/admin/ArticleEditor.tsx
8) REPLACE: app/admin/page.tsx
9) REPLACE: app/article/[slug]/page.tsx
10) Copy APPEND_TO_GLOBALS_CSS.txt and append its contents to the END of app/globals.css

DATABASE
Run the migration file 0002_editorial_body.sql in Supabase SQL Editor once. It is safe to run more than once.

VERCEL ENVIRONMENT
Add EDITOR_ACTION_SECRET as a long, unique password (at least 32 random characters recommended). This secret is used as the editor login password and signs a 12-hour httpOnly session cookie. Never put it in a NEXT_PUBLIC_ variable or share it in chat.

HOW TO USE
Deploy the code, apply the migration, set EDITOR_ACTION_SECRET in Vercel, redeploy, then open /admin and sign in with that secret. Select a pending or published article, edit its headline, summary, full body, category, tags, and why-it-matters, then Save draft or Publish/Republish. Original source name and URL remain unchanged and are credited on the public article page. Each save/publish stores a snapshot in article_revisions.

EDITORIAL NOTE
The editor provides a blank/full-body writing field; it does not automatically rewrite the RSS content. Write original reporting and analysis. Attribution and linking are required but do not alone grant permission to reproduce a publisher's full article.

