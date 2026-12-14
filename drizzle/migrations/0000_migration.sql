create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null default '새싹파머',
  friend_code text not null unique default upper(substr(md5(gen_random_uuid()::text),1,6)),
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "signed in can read profiles" on public.profiles for select to authenticated using (true);
create policy "own profile update" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = (select auth.uid()));

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nickname) values (new.id, coalesce(nullif(new.raw_user_meta_data->>'nickname',''), split_part(new.email,'@',1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.friendships (
  user_id uuid not null references public.profiles(id) on delete cascade,
  friend_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id)
);
create index friendships_friend_id_idx on public.friendships(friend_id);
grant select, delete on public.friendships to authenticated;
grant all on public.friendships to service_role;
alter table public.friendships enable row level security;
create policy "own friendships read" on public.friendships for select to authenticated using (user_id = (select auth.uid()));
create policy "own friendships delete" on public.friendships for delete to authenticated using (user_id = (select auth.uid()));

create or replace function public.add_friend(code text) returns uuid language plpgsql security definer set search_path = public as $$
declare fid uuid; me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  select id into fid from public.profiles where friend_code = upper(trim(code));
  if fid is null then raise exception '친구 코드를 찾을 수 없어요'; end if;
  if fid = me then raise exception '내 코드는 추가할 수 없어요'; end if;
  insert into public.friendships(user_id, friend_id) values (me, fid), (fid, me) on conflict do nothing;
  return fid;
end $$;
revoke execute on function public.add_friend(text) from public, anon;
grant execute on function public.add_friend(text) to authenticated;

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  label text not null,
  created_at timestamptz not null default now()
);
create index activities_user_created_idx on public.activities(user_id, created_at desc);
grant select, insert, delete on public.activities to authenticated;
grant all on public.activities to service_role;
alter table public.activities enable row level security;
create policy "own or friends read activities" on public.activities for select to authenticated using (user_id = (select auth.uid()) or user_id in (select friend_id from public.friendships where user_id = (select auth.uid())));
create policy "own insert activities" on public.activities for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own delete activities" on public.activities for delete to authenticated using (user_id = (select auth.uid()));

create table public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  emoji text not null default '🌱',
  body text not null,
  created_at timestamptz not null default now()
);
create index diary_entries_user_created_idx on public.diary_entries(user_id, created_at desc);
grant select, insert, delete on public.diary_entries to authenticated;
grant all on public.diary_entries to service_role;
alter table public.diary_entries enable row level security;
create policy "own or friends read diary" on public.diary_entries for select to authenticated using (user_id = (select auth.uid()) or user_id in (select friend_id from public.friendships where user_id = (select auth.uid())));
create policy "own insert diary" on public.diary_entries for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own delete diary" on public.diary_entries for delete to authenticated using (user_id = (select auth.uid()));