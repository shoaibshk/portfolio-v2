create table public.portfolio_messages(
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 first_name text not null check(length(trim(first_name)) between 1 and 80),
 last_name text not null check(length(trim(last_name)) between 1 and 80),
 email text not null check(length(email)<=254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
 subject text not null check(length(trim(subject)) between 1 and 150 and subject !~ '[[:cntrl:]]'),
 message text not null check(length(trim(message)) between 1 and 3000),
 website text check(coalesce(website,'')=''));
create index portfolio_recent on public.portfolio_messages(created_at desc);
alter table public.portfolio_messages enable row level security;
revoke all on public.portfolio_messages from public,anon,authenticated;
grant insert(first_name,last_name,email,subject,message,website) on public.portfolio_messages to anon,authenticated;
grant select on public.portfolio_messages to authenticated;
create policy send_message on public.portfolio_messages for insert to anon,authenticated with check(true);
create policy read_inbox on public.portfolio_messages for select to authenticated using((select portfolio_private.is_owner()));
create function portfolio_private.check_message() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform pg_advisory_xact_lock(452985902);
 if (select count(*) from public.portfolio_messages where created_at>now()-interval '10 minutes' and lower(email)=lower(new.email))>=3 or (select count(*) from public.portfolio_messages where created_at>now()-interval '1 minute')>=15 then raise exception 'Too many messages' using errcode='PT429'; end if;
 return new;
end $$;
revoke all on function portfolio_private.check_message() from public,anon,authenticated;
create trigger contact_limit before insert on public.portfolio_messages for each row execute function portfolio_private.check_message();
create function public.portfolio_access() returns boolean language sql security invoker stable set search_path='' as $$ select portfolio_private.is_owner() $$;
revoke all on function public.portfolio_access() from public,anon;
grant execute on function public.portfolio_access() to authenticated;
