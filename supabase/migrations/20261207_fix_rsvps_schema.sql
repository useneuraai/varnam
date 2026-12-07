-- Ensure all required and optional columns exist on public.rsvps and reload PostgREST schema cache
alter table public.rsvps add column if not exists invitation_id uuid references public.invitations(id) on delete cascade;
alter table public.rsvps add column if not exists invitation_slug varchar;
alter table public.rsvps add column if not exists guest_name varchar;
alter table public.rsvps add column if not exists guest_contact varchar;
alter table public.rsvps add column if not exists attendance_status varchar not null default 'attending';
alter table public.rsvps add column if not exists guest_count integer not null default 1;
alter table public.rsvps add column if not exists wishes text;
alter table public.rsvps add column if not exists message text;
alter table public.rsvps add column if not exists dietary_preferences text;
alter table public.rsvps add column if not exists rsvp_token varchar;
alter table public.rsvps add column if not exists ip_address varchar;
alter table public.rsvps add column if not exists updated_at timestamp with time zone default timezone('utc'::text, now());

-- Backfill guest_name / guest_contact / attendance_status from legacy columns if present
do $$
begin
    if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'rsvps' and column_name = 'name') then
        execute 'update public.rsvps set guest_name = coalesce(nullif(guest_name, ''''), name) where guest_name is null or guest_name = ''''';
    end if;
    if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'rsvps' and column_name = 'phone') then
        execute 'update public.rsvps set guest_contact = coalesce(guest_contact, phone) where guest_contact is null';
    end if;
    if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'rsvps' and column_name = 'attendance') then
        execute 'update public.rsvps set attendance_status = case when attendance = ''no'' then ''not_attending'' else ''attending'' end where attendance_status is null';
    end if;
end $$;

create index if not exists idx_rsvps_invitation_slug on public.rsvps(invitation_slug);
create index if not exists idx_rsvps_invitation_id on public.rsvps(invitation_id);
create index if not exists idx_rsvps_token on public.rsvps(rsvp_token);

-- Force PostgREST to reload its schema cache immediately
notify pgrst, 'reload schema';
