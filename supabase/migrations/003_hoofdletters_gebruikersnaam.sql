-- Fit Journey: hoofdletters toestaan in gebruikersnamen.
-- Namen blijven uniek zonder op hoofdletters te letten (KobeLifts = kobelifts).
-- Plak dit in Supabase > SQL Editor en klik "Run". Je mag het veilig meer dan één keer uitvoeren.

alter table public.profiles drop constraint if exists profiles_username_check;
alter table public.profiles add constraint profiles_username_check check (username ~ '^[A-Za-z0-9_.]{3,20}$');

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.raw_user_meta_data ? 'username' then
    insert into public.profiles (id, username, name)
    values (new.id, new.raw_user_meta_data->>'username', coalesce(new.raw_user_meta_data->>'name', ''));
  end if;
  return new;
end $$;
