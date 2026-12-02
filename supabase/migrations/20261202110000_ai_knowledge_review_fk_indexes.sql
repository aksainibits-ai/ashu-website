-- Cover the new nullable reviewer foreign keys without changing RLS or public access.
create index if not exists ai_knowledge_entries_source_verified_by_idx
  on public.ai_knowledge_entries (source_verified_by)
  where source_verified_by is not null;

create index if not exists ai_question_reviews_reviewed_by_idx
  on public.ai_question_reviews (reviewed_by)
  where reviewed_by is not null;
