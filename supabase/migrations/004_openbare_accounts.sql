-- Fit Journey · migratie 004: openbare accounts (volgen zonder vriendschap)
-- Plak dit in Supabase > SQL Editor en klik "Run". Je kan het veilig meerdere keren uitvoeren.
--
-- Hoe het werkt:
-- * profiles.is_public = true  -> iedereen mag je volgen zonder dat je moet accepteren.
-- * Een rij in follows (follower -> followee) naar een openbaar account = "volgen".
-- * Volgers van een openbaar account zien je statistieken en trainingen en mogen reageren.
-- * Wordt het account weer privé, dan verliezen volgers meteen hun toegang (hun rij wordt weer een vriendschapsverzoek).
-- * Vrienden (rijen in beide richtingen) werken zoals voorheen.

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
