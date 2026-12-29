-- Keep the application migration ledger inaccessible to browser/API client roles.
-- The trusted server-side database owner retains access.
ALTER TABLE public.schema_migrations ENABLE ROW LEVEL SECURITY;
