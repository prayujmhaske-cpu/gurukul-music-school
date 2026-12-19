-- Gurukul: cloud setup (demo stage)
-- Paste all of this into Supabase > SQL Editor > New query, then press Run.

create table if not exists public.gurukul_state (
  id text primary key,
  data jsonb not null,
  updated_by text,
  updated_at timestamptz not null default now()
);

alter table public.gurukul_state enable row level security;

-- Demo rules: the app's public key can read and write this one shared record.
-- These get replaced with sign-in based rules before real student data goes in.
drop policy if exists "demo read" on public.gurukul_state;
drop policy if exists "demo insert" on public.gurukul_state;
drop policy if exists "demo update" on public.gurukul_state;
create policy "demo read" on public.gurukul_state for select to anon using (id = 'gurukul-demo');
create policy "demo insert" on public.gurukul_state for insert to anon with check (id = 'gurukul-demo');
create policy "demo update" on public.gurukul_state for update to anon using (id = 'gurukul-demo') with check (id = 'gurukul-demo');

-- Send live changes to every phone
alter publication supabase_realtime add table public.gurukul_state;
