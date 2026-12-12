-- Fit Journey: likes en reacties in de vriendenfeed.
-- Plak dit in Supabase > SQL Editor en klik "Run". Je mag het veilig meer dan één keer uitvoeren.

create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users on delete cascade,      -- van wie de training is
  workout text not null,                                           -- id van de training
  author uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check (kind in ('like', 'comment')),
  body text not null default '' check (char_length(body) <= 280),
  created_at timestamptz not null default now()
);
create index if not exists reactions_owner_idx on public.reactions (owner, created_at);
alter table public.reactions enable row level security;

drop policy if exists "Reacties zien" on public.reactions;
create policy "Reacties zien" on public.reactions for select to authenticated
  using (owner = auth.uid() or author = auth.uid() or public.are_friends(auth.uid(), owner));

drop policy if exists "Reageren bij jezelf of vrienden" on public.reactions;
create policy "Reageren bij jezelf of vrienden" on public.reactions for insert to authenticated
  with check (author = auth.uid() and (owner = auth.uid() or public.are_friends(auth.uid(), owner)));

drop policy if exists "Eigen reactie of reactie op eigen training verwijderen" on public.reactions;
create policy "Eigen reactie of reactie op eigen training verwijderen" on public.reactions for delete to authenticated
  using (author = auth.uid() or owner = auth.uid());

grant select, insert, delete on public.reactions to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.reactions;
exception when duplicate_object then null; end $$;
