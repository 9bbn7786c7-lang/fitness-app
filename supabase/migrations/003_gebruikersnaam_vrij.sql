-- Fit Journey: vrije gebruikersnamen (hoofdletters, spaties, accenten).
-- Uniek zonder te letten op hoofdletters, spaties, leestekens en accenten:
-- bestaat "Kobe Lift", dan kan niemand "kobe lift", "KobeLift" of "Kobe Lìft" nemen.
-- Plak dit in Supabase > SQL Editor en klik "Run". Je mag het veilig meer dan één keer uitvoeren.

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
