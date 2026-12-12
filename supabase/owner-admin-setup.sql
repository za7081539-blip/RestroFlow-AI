-- Run this ONCE after creating/verifying the owner's account.
-- Replace the email below with the exact email used for your RestroFlow login.
-- This is an SQL-editor-only owner action; there is no public Admin signup.

do $$
begin
  if not exists (
    select 1 from public.profiles
    where lower(email) = lower('YOUR_OWNER_EMAIL@example.com')
  ) then
    raise exception 'Owner email was not found. Replace the placeholder with the exact signed-up email and run again.';
  end if;

  update public.profiles
  set role = 'admin'
  where lower(email) = lower('YOUR_OWNER_EMAIL@example.com');

  update public.profiles
  set role = 'customer'
  where role = 'admin'
    and lower(email) <> lower('YOUR_OWNER_EMAIL@example.com');
end $$;

select id, email, role
from public.profiles
where role = 'admin';
