-- Edge Function-ууд (service_role) шинэ хүснэгтүүдэд хандах эрх.
grant select, insert, update, delete on public.app_secrets, public.reminders, public.push_subs to service_role;
grant select on public.ws to service_role;
