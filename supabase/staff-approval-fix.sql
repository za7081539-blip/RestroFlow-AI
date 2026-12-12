-- RestroFlow AI: repair the staff approval RPC used by the Admin dashboard.
-- Run this entire file in Supabase Dashboard > SQL Editor.

-- Drop the previous signature first so PostgreSQL can refresh argument names.
drop function if exists public.review_staff_application(bigint, boolean, text);

create function public.review_staff_application(
  application_id bigint,
  approve boolean,
  approved_role text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user uuid;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to review staff requests';
  end if;

  if public.current_user_role() is distinct from 'admin' then
    raise exception 'Only the restaurant admin can review staff requests';
  end if;

  if approve is true and approved_role not in ('Manager', 'Waiter', 'Chef', 'Cashier') then
    raise exception 'Please select a valid staff role';
  end if;

  select user_id
    into target_user
    from public.staff_applications
   where id = application_id
     and status = 'pending'
   for update;

  if target_user is null then
    raise exception 'Pending staff request not found or already reviewed';
  end if;

  if approve is true then
    update public.profiles
       set role = approved_role
     where id = target_user;

    update public.staff_applications
       set status = 'approved', reviewed_by = auth.uid()
     where id = application_id;
  else
    update public.staff_applications
       set status = 'rejected', reviewed_by = auth.uid()
     where id = application_id;
  end if;
end;
$$;

revoke all on function public.review_staff_application(bigint, boolean, text) from public;
grant execute on function public.review_staff_application(bigint, boolean, text) to authenticated;
notify pgrst, 'reload schema';
