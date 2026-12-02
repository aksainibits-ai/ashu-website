-- Add human source-verification metadata and a moderated unanswered-question queue.
-- RLS remains enabled; no public policies are added. Access stays server-side via the service role.
alter table public.ai_knowledge_entries
  add column if not exists law_version text,
  add column if not exists source_verified_at timestamptz,
  add column if not exists source_verified_by uuid references auth.users(id) on delete set null;

alter table public.ai_question_reviews
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null;

create index if not exists ai_question_reviews_unanswered_created_idx
  on public.ai_question_reviews (created_at desc)
  where outcome = 'unanswered';
