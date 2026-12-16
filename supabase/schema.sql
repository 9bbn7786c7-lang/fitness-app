-- IJZER database. Plak dit volledig in Supabase > SQL Editor en klik "Run".

-- ---------- profielen ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_.]{3,20}$'),
  name text not null default '' check (char_length(name) <= 40),
  goal text not null default '' check (char_length(goal) <= 40),
  bio text not null default '' check (char_length(bio) <= 160),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_username_key on public.profiles (lower(username));
alter table public.profiles enable row level security;

create policy "Ingelogde gebruikers zien profielen" on public.profiles
  for select to authenticated using (true);
create policy "Eigen profiel aanmaken" on public.profiles
  for insert to authenticated with check (id = auth.uid());
create policy "Eigen profiel wijzigen" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Maakt automatisch een profiel aan bij registratie (gebruikersnaam uit het formulier)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.raw_user_meta_data ? 'username' then
    insert into public.profiles (id, username, name)
    values (new.id, new.raw_user_meta_data->>'username', coalesce(new.raw_user_meta_data->>'name', ''));
  end if;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Controle of een gebruikersnaam vrij is (ook vóór het inloggen)
create or replace function public.username_available(u text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(u));
$$;
grant execute on function public.username_available(text) to anon, authenticated;

-- ---------- privégegevens (trainingen, schema's, PR's, instellingen) ----------
create table if not exists public.items (
  user_id uuid not null references auth.users on delete cascade,
  id text not null,
  t text not null default '',
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.items enable row level security;
create policy "Alleen eigen gegevens" on public.items
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- vrienden ----------
-- Een rij betekent "follower wil vrienden zijn met followee". Twee rijen in beide richtingen = vrienden.
create table if not exists public.follows (
  follower uuid not null references auth.users on delete cascade,
  followee uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower, followee),
  check (follower <> followee)
);
alter table public.follows enable row level security;
create policy "Eigen vriendschappen zien" on public.follows
  for select to authenticated using (follower = auth.uid() or followee = auth.uid());
create policy "Verzoek sturen" on public.follows
  for insert to authenticated with check (follower = auth.uid());
create policy "Verzoek of vriend verwijderen" on public.follows
  for delete to authenticated using (follower = auth.uid() or followee = auth.uid());

create or replace function public.are_friends(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.follows where follower = a and followee = b)
     and exists (select 1 from public.follows where follower = b and followee = a);
$$;

-- ---------- statistieken (alleen zichtbaar voor jezelf en je vrienden) ----------
create table if not exists public.stats (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.stats enable row level security;
create policy "Stats van jezelf en vrienden" on public.stats
  for select to authenticated using (user_id = auth.uid() or public.are_friends(auth.uid(), user_id));
create policy "Eigen stats aanmaken" on public.stats
  for insert to authenticated with check (user_id = auth.uid());
create policy "Eigen stats wijzigen" on public.stats
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- toegang voor de app ----------
-- Nieuwere Supabase-projecten geven nieuwe tabellen niet automatisch vrij.
-- Row Level Security hierboven bepaalt nog altijd wie welke rijen ziet.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.items, public.follows, public.stats to authenticated;
grant execute on function public.are_friends(uuid, uuid) to authenticated;

-- Live meldingen bij nieuwe vriendschapsverzoeken
alter publication supabase_realtime add table public.follows;

-- ---------- likes en reacties in de vriendenfeed ----------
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

-- ---------- vrije gebruikersnamen (zie migrations/003) ----------

-- 1. De "sleutel" waarop namen vergeleken worden: kleine letters, zonder accenten, enkel letters en cijfers
create or replace function public.username_key(u text) returns text
language sql immutable parallel safe set search_path = '' as $$
  select regexp_replace(
    translate(lower(coalesce(u, '')),
      'áàâäãåāéèêëēíìîïīóòôöõøōúùûüūýÿñç',
      'aaaaaaaeeeeeiiiiiooooooouuuuuyync'),
    '[^a-z0-9]', '', 'g');
$$;

-- 2. Regels voor een gebruikersnaam
alter table public.profiles drop constraint if exists profiles_username_check;
alter table public.profiles add constraint profiles_username_check check (
  char_length(username) between 3 and 20
  and username = btrim(username)
  and username !~ '\s\s'
  and username ~ '^[[:alnum:] ._''-]+$'
  and char_length(public.username_key(username)) >= 2
);

-- 3. Uniek op de sleutel
drop index if exists public.profiles_username_key;
create unique index if not exists profiles_username_uniek on public.profiles (public.username_key(username));

-- 4. Controle of een naam vrij is
create or replace function public.username_available(u text)
returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where public.username_key(username) = public.username_key(u));
$$;
grant execute on function public.username_available(text) to anon, authenticated;

-- 5. Profiel aanmaken bij registratie: naam bewaren zoals getypt
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.raw_user_meta_data ? 'username' then
    insert into public.profiles (id, username, name)
    values (new.id, btrim(regexp_replace(new.raw_user_meta_data->>'username', '\s+', ' ', 'g')),
            coalesce(new.raw_user_meta_data->>'name', ''));
  end if;
  return new;
end $$;

-- ---------- openbare accounts (migratie 004) ----------

alter table public.profiles add column if not exists is_public boolean not null default false;

-- Mag 'viewer' de statistieken en trainingen van 'owner' zien?
create or replace function public.can_see(viewer uuid, owner uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select viewer = owner
      or public.are_friends(viewer, owner)
      or (exists (select 1 from public.profiles p where p.id = owner and p.is_public)
          and exists (select 1 from public.follows f where f.follower = viewer and f.followee = owner));
$$;
grant execute on function public.can_see(uuid, uuid) to authenticated;

-- Aantal volgers (alleen zichtbaar voor openbare accounts, of voor jezelf)
create or replace function public.follower_count(u uuid)
returns integer language sql stable security definer set search_path = '' as $$
  select case when u = auth.uid() or exists (select 1 from public.profiles p where p.id = u and p.is_public)
    then (select count(*)::int from public.follows f
          where f.followee = u
            and not exists (select 1 from public.follows b where b.follower = u and b.followee = f.follower))
    else null end;
$$;
grant execute on function public.follower_count(uuid) to authenticated;

-- Statistieken: jezelf, vrienden, of volgers van een openbaar account
drop policy if exists "Stats van jezelf en vrienden" on public.stats;
drop policy if exists "Stats van jezelf, vrienden en volgers" on public.stats;
create policy "Stats van jezelf, vrienden en volgers" on public.stats
  for select to authenticated using (public.can_see(auth.uid(), user_id));

-- Reacties (💪 en berichten): zelfde regel
drop policy if exists "Reacties zien" on public.reactions;
create policy "Reacties zien" on public.reactions for select to authenticated
  using (owner = auth.uid() or author = auth.uid() or public.can_see(auth.uid(), owner));

drop policy if exists "Reageren bij jezelf of vrienden" on public.reactions;
drop policy if exists "Reageren bij jezelf, vrienden of gevolgde accounts" on public.reactions;
create policy "Reageren bij jezelf, vrienden of gevolgde accounts" on public.reactions for insert to authenticated
  with check (author = auth.uid() and public.can_see(auth.uid(), owner));
