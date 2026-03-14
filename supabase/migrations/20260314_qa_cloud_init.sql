create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  plan_name text not null default 'Growth QA',
  created_at timestamptz not null default now()
);

create table if not exists public.organization_memberships (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table if not exists public.subscriptions (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  plan_name text not null default 'Growth QA',
  status text not null default 'trialing' check (status in ('trialing', 'active', 'past_due', 'canceled')),
  monthly_run_limit integer not null default 120,
  seat_limit integer not null default 20,
  history_retention_days integer not null default 180,
  used_runs integer not null default 0,
  used_seats integer not null default 1,
  current_period_end date,
  updated_at timestamptz not null default now()
);

create table if not exists public.analysis_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  target_name text not null,
  target_type text not null check (target_type in ('website', 'webapp', 'ecommerce', 'mobile-app', 'repository')),
  target_url text not null,
  review_type text not null check (review_type in ('ui-ux', 'functional', 'security', 'full-stack')),
  objective text not null,
  credentials text,
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  status text not null default 'queued' check (status in ('queued', 'accepted', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.analysis_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  analysis_request_id uuid references public.analysis_requests(id) on delete set null,
  target_name text not null,
  target_type text not null check (target_type in ('website', 'webapp', 'ecommerce', 'mobile-app', 'repository')),
  target_url text not null,
  review_type text not null check (review_type in ('ui-ux', 'functional', 'security', 'full-stack')),
  status text not null default 'queued' check (status in ('queued', 'running', 'completed', 'failed')),
  score integer not null default 0 check (score between 0 and 100),
  summary text,
  organization_name text,
  plan_name text,
  reviewers text[] not null default '{}',
  estimate_minutes integer,
  flows_checked integer not null default 0,
  pages_at_risk integer not null default 0,
  event_count integer not null default 0,
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.run_events (
  id uuid primary key default gen_random_uuid(),
  analysis_run_id uuid not null references public.analysis_runs(id) on delete cascade,
  position integer not null default 0,
  stage text not null,
  title text not null,
  description text not null,
  event_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.findings (
  id uuid primary key default gen_random_uuid(),
  analysis_run_id uuid not null references public.analysis_runs(id) on delete cascade,
  severity text not null check (severity in ('high', 'medium', 'low')),
  area text not null,
  title text not null,
  summary text not null,
  recommendation text not null,
  impact text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.report_artifacts (
  id uuid primary key default gen_random_uuid(),
  analysis_run_id uuid not null references public.analysis_runs(id) on delete cascade,
  name text not null,
  format text not null check (format in ('html', 'markdown', 'json', 'pdf')),
  status text not null default 'processing' check (status in ('ready', 'processing')),
  storage_path text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create or replace function public.is_org_member(target_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_memberships membership
    where membership.organization_id = target_organization_id
      and membership.user_id = auth.uid()
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_analysis_runs_updated_at on public.analysis_runs;
create trigger set_analysis_runs_updated_at
before update on public.analysis_runs
for each row
execute function public.set_updated_at();

drop trigger if exists set_subscriptions_updated_at on public.subscriptions;
create trigger set_subscriptions_updated_at
before update on public.subscriptions
for each row
execute function public.set_updated_at();

alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.subscriptions enable row level security;
alter table public.analysis_requests enable row level security;
alter table public.analysis_runs enable row level security;
alter table public.run_events enable row level security;
alter table public.findings enable row level security;
alter table public.report_artifacts enable row level security;

drop policy if exists "Organizations visible to members" on public.organizations;
create policy "Organizations visible to members"
on public.organizations
for select
to authenticated
using (public.is_org_member(id));

drop policy if exists "Memberships visible to same organization" on public.organization_memberships;
create policy "Memberships visible to same organization"
on public.organization_memberships
for select
to authenticated
using (public.is_org_member(organization_id));

drop policy if exists "Subscriptions visible to members" on public.subscriptions;
create policy "Subscriptions visible to members"
on public.subscriptions
for select
to authenticated
using (public.is_org_member(organization_id));

drop policy if exists "Analysis requests visible to members" on public.analysis_requests;
create policy "Analysis requests visible to members"
on public.analysis_requests
for select
to authenticated
using (public.is_org_member(organization_id));

drop policy if exists "Analysis requests insert by members" on public.analysis_requests;
create policy "Analysis requests insert by members"
on public.analysis_requests
for insert
to authenticated
with check (public.is_org_member(organization_id) and created_by = auth.uid());

drop policy if exists "Analysis runs visible to members" on public.analysis_runs;
create policy "Analysis runs visible to members"
on public.analysis_runs
for select
to authenticated
using (public.is_org_member(organization_id));

drop policy if exists "Analysis runs insert by members" on public.analysis_runs;
create policy "Analysis runs insert by members"
on public.analysis_runs
for insert
to authenticated
with check (public.is_org_member(organization_id));

drop policy if exists "Run events visible to members" on public.run_events;
create policy "Run events visible to members"
on public.run_events
for select
to authenticated
using (
  exists (
    select 1
    from public.analysis_runs run
    where run.id = analysis_run_id
      and public.is_org_member(run.organization_id)
  )
);

drop policy if exists "Run events insert by members" on public.run_events;
create policy "Run events insert by members"
on public.run_events
for insert
to authenticated
with check (
  exists (
    select 1
    from public.analysis_runs run
    where run.id = analysis_run_id
      and public.is_org_member(run.organization_id)
  )
);

drop policy if exists "Findings visible to members" on public.findings;
create policy "Findings visible to members"
on public.findings
for select
to authenticated
using (
  exists (
    select 1
    from public.analysis_runs run
    where run.id = analysis_run_id
      and public.is_org_member(run.organization_id)
  )
);

drop policy if exists "Findings insert by members" on public.findings;
create policy "Findings insert by members"
on public.findings
for insert
to authenticated
with check (
  exists (
    select 1
    from public.analysis_runs run
    where run.id = analysis_run_id
      and public.is_org_member(run.organization_id)
  )
);

drop policy if exists "Reports visible to members" on public.report_artifacts;
create policy "Reports visible to members"
on public.report_artifacts
for select
to authenticated
using (
  exists (
    select 1
    from public.analysis_runs run
    where run.id = analysis_run_id
      and public.is_org_member(run.organization_id)
  )
);

drop policy if exists "Reports insert by members" on public.report_artifacts;
create policy "Reports insert by members"
on public.report_artifacts
for insert
to authenticated
with check (
  exists (
    select 1
    from public.analysis_runs run
    where run.id = analysis_run_id
      and public.is_org_member(run.organization_id)
  )
);

alter publication supabase_realtime add table public.analysis_runs;
alter publication supabase_realtime add table public.run_events;
alter publication supabase_realtime add table public.findings;
alter publication supabase_realtime add table public.report_artifacts;