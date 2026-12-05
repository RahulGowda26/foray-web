create table if not exists public.ios_launch_signups (
  id bigint generated always as identity primary key,
  email text not null,
  created_at timestamptz not null default now(),
  constraint ios_launch_signups_email_unique unique (email),
  constraint ios_launch_signups_email_valid check (
    email = lower(email)
    and length(email) between 5 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  )
);

alter table public.ios_launch_signups enable row level security;
revoke all on public.ios_launch_signups from public, anon, authenticated;
grant insert (email) on public.ios_launch_signups to anon;
grant usage on sequence public.ios_launch_signups_id_seq to anon;
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'ios_launch_signups'
      and policyname = 'Anyone can join iOS launch list'
  ) then
    execute 'create policy "Anyone can join iOS launch list" on public.ios_launch_signups for insert to anon with check (true)';
  end if;
end
$$;
