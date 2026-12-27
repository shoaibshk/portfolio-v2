-- Only enable after configuring portfolio_resend_key and portfolio_sender in Vault.
create extension if not exists pg_net with schema extensions;
create function portfolio_private.notify_owner() returns trigger language plpgsql security definer set search_path='' as $$
declare token text; sender text;
begin
 select decrypted_secret into token from vault.decrypted_secrets where name='portfolio_resend_key';
 select decrypted_secret into sender from vault.decrypted_secrets where name='portfolio_sender';
 if nullif(token,'') is not null and nullif(sender,'') is not null then
 perform net.http_post(url:='https://api.resend.com/emails',headers:=jsonb_build_object('Authorization','Bearer '||token,'Content-Type','application/json','Idempotency-Key',new.id::text),body:=jsonb_build_object('from',sender,'to',jsonb_build_array('iamshoaibshk@gmail.com'),'reply_to',new.email,'subject','Portfolio • '||new.subject,'text',new.first_name||' '||new.last_name||' <'||new.email||'>'||chr(10)||chr(10)||new.message));
 end if;
 return new;
exception when others then raise warning 'Delivery unavailable. Message retained in portfolio inbox.'; return new;
end $$;
revoke all on function portfolio_private.notify_owner() from public,anon,authenticated;
create trigger portfolio_notification after insert on public.portfolio_messages for each row execute function portfolio_private.notify_owner();

