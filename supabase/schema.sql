-- LeadPulse Multi-Tenant AI Customer Engagement & Business Automation Platform
-- Supabase PostgreSQL + pgvector Schema & RLS Policies

create extension if not exists pgcrypto;
create extension if not exists vector;

-- ============================================================================
-- Utility Triggers
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- 1. Workspaces & Memberships (Multi-Tenant Root)
-- ============================================================================
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  plan text not null default 'starter' check (plan in ('starter', 'pro', 'agency')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_workspaces_updated_at
  before update on public.workspaces
  for each row execute function public.set_updated_at();

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'agent', 'viewer')),
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create index if not exists idx_workspace_members_user_id on public.workspace_members(user_id);
create index if not exists idx_workspace_members_workspace_id on public.workspace_members(workspace_id);

-- ============================================================================
-- 2. Bots
-- ============================================================================
create table if not exists public.bots (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  slug text not null unique,
  website_url text,
  status text not null default 'active' check (status in ('active', 'paused', 'draft')),
  brand_color text not null default '#0F172A',
  welcome_message text not null default 'Hello! How can I help you today?',
  system_prompt text not null default 'You are a helpful AI concierge. Answer questions concisely using verified workspace knowledge, qualify leads naturally, and assist with scheduling appointments.',
  lead_capture_enabled boolean not null default true,
  booking_enabled boolean not null default true,
  handoff_enabled boolean not null default true,
  widget_position text not null default 'bottom-right' check (widget_position in ('bottom-right', 'bottom-left')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bots_workspace_id on public.bots(workspace_id);
create index if not exists idx_bots_slug on public.bots(slug);

create trigger set_bots_updated_at
  before update on public.bots
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. Knowledge Engine (Documents, Ingestion Jobs, Vector Chunks)
-- ============================================================================
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  bot_id uuid not null references public.bots(id) on delete cascade,
  title text not null,
  source_type text not null check (source_type in ('url', 'file', 'text')),
  source_url text,
  status text not null default 'pending' check (status in ('pending', 'processing', 'ready', 'failed')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_documents_workspace_bot on public.documents(workspace_id, bot_id);

create trigger set_documents_updated_at
  before update on public.documents
  for each row execute function public.set_updated_at();

create table if not exists public.ingestion_jobs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  bot_id uuid not null references public.bots(id) on delete cascade,
  document_id uuid references public.documents(id) on delete cascade,
  status text not null default 'queued' check (status in ('queued', 'running', 'completed', 'failed')),
  pages_crawled integer not null default 0,
  chunks_created integer not null default 0,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_ingestion_jobs_workspace_bot on public.ingestion_jobs(workspace_id, bot_id);

create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  bot_id uuid not null references public.bots(id) on delete cascade,
  document_id uuid not null references public.documents(id) on delete cascade,
  chunk_index integer not null default 0,
  content text not null,
  token_count integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  embedding vector(768),
  created_at timestamptz not null default now()
);

create index if not exists idx_document_chunks_bot_id on public.document_chunks(bot_id);
create index if not exists idx_document_chunks_workspace_id on public.document_chunks(workspace_id);
create index if not exists idx_document_chunks_embedding on public.document_chunks
  using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- ============================================================================
-- 4. Conversations, Messages & Leads CRM
-- ============================================================================
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  bot_id uuid not null references public.bots(id) on delete cascade,
  visitor_id text not null,
  visitor_name text,
  visitor_email text,
  status text not null default 'bot' check (status in ('bot', 'human_requested', 'human_active', 'resolved')),
  assigned_to uuid references auth.users(id) on delete set null,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_conversations_workspace_id on public.conversations(workspace_id, last_message_at desc);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_type text not null check (sender_type in ('visitor', 'bot', 'agent', 'system')),
  content text not null,
  citations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_messages_conversation_id on public.messages(conversation_id, created_at asc);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  bot_id uuid references public.bots(id) on delete set null,
  conversation_id uuid references public.conversations(id) on delete set null,
  name text,
  email text,
  phone text,
  company text,
  intent text,
  score integer not null default 0 check (score >= 0 and score <= 100),
  stage text not null default 'new' check (stage in ('new', 'qualified', 'contacted', 'booked', 'won', 'lost')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_leads_workspace_id on public.leads(workspace_id, created_at desc);

create trigger set_leads_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. Availability & Bookings
-- ============================================================================
create table if not exists public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  day_of_week integer not null check (day_of_week >= 0 and day_of_week <= 6),
  start_time time not null,
  end_time time not null,
  timezone text not null default 'UTC',
  slot_duration_minutes integer not null default 30 check (slot_duration_minutes > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (workspace_id, day_of_week)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  bot_id uuid references public.bots(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  conversation_id uuid references public.conversations(id) on delete set null,
  attendee_name text not null,
  attendee_email text not null,
  attendee_notes text,
  scheduled_start timestamptz not null,
  scheduled_end timestamptz not null,
  status text not null default 'confirmed' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_bookings_workspace_id on public.bookings(workspace_id, scheduled_start asc);

-- ============================================================================
-- 6. Webhooks & Deliveries
-- ============================================================================
create table if not exists public.webhooks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  name text not null,
  url text not null,
  secret text not null,
  events text[] not null default array['lead.qualified', 'booking.created'],
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_webhooks_updated_at
  before update on public.webhooks
  for each row execute function public.set_updated_at();

create table if not exists public.webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  webhook_id uuid not null references public.webhooks(id) on delete cascade,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  response_status integer,
  response_body text,
  success boolean not null default false,
  attempt_count integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_webhook_deliveries_webhook_id on public.webhook_deliveries(webhook_id, created_at desc);

-- ============================================================================
-- 7. Vector Similarity Search RPC
-- ============================================================================
create or replace function public.match_document_chunks(
  query_embedding vector(768),
  match_bot_id uuid,
  match_threshold float default 0.5,
  match_count int default 5
)
returns table (
  id uuid,
  document_id uuid,
  content text,
  metadata jsonb,
  similarity float
)
language sql
stable
security definer
set search_path = public
as $$
  select
    dc.id,
    dc.document_id,
    dc.content,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) as similarity
  from public.document_chunks dc
  where dc.bot_id = match_bot_id
    and dc.embedding is not null
    and 1 - (dc.embedding <=> query_embedding) >= match_threshold
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;

-- ============================================================================
-- 8. Row Level Security (RLS) Helpers & Policies
-- ============================================================================
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = ws_id
      and wm.user_id = auth.uid()
  );
$$;

create or replace function public.has_workspace_role(ws_id uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.workspace_id = ws_id
      and wm.user_id = auth.uid()
      and wm.role = any(allowed_roles)
  );
$$;

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.bots enable row level security;
alter table public.documents enable row level security;
alter table public.ingestion_jobs enable row level security;
alter table public.document_chunks enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.leads enable row level security;
alter table public.availability_rules enable row level security;
alter table public.bookings enable row level security;
alter table public.webhooks enable row level security;
alter table public.webhook_deliveries enable row level security;

-- Workspaces
create policy "Members can view workspaces"
  on public.workspaces for select
  using (public.is_workspace_member(id));

create policy "Authenticated users can create workspaces"
  on public.workspaces for insert
  with check (auth.uid() is not null);

create policy "Owners can update workspaces"
  on public.workspaces for update
  using (public.has_workspace_role(id, array['owner']));

create policy "Owners can delete workspaces"
  on public.workspaces for delete
  using (public.has_workspace_role(id, array['owner']));

-- Workspace Members
create policy "Members can view workspace membership"
  on public.workspace_members for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners can manage workspace membership"
  on public.workspace_members for all
  using (public.has_workspace_role(workspace_id, array['owner']))
  with check (public.has_workspace_role(workspace_id, array['owner']));

-- Bots
create policy "Members can view bots"
  on public.bots for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and agents can manage bots"
  on public.bots for insert
  with check (public.has_workspace_role(workspace_id, array['owner', 'agent']));

create policy "Owners and agents can update bots"
  on public.bots for update
  using (public.has_workspace_role(workspace_id, array['owner', 'agent']));

create policy "Owners can delete bots"
  on public.bots for delete
  using (public.has_workspace_role(workspace_id, array['owner']));

-- Documents
create policy "Members can view documents"
  on public.documents for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and agents can manage documents"
  on public.documents for all
  using (public.has_workspace_role(workspace_id, array['owner', 'agent']))
  with check (public.has_workspace_role(workspace_id, array['owner', 'agent']));

-- Ingestion Jobs
create policy "Members can view ingestion jobs"
  on public.ingestion_jobs for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and agents can manage ingestion jobs"
  on public.ingestion_jobs for all
  using (public.has_workspace_role(workspace_id, array['owner', 'agent']))
  with check (public.has_workspace_role(workspace_id, array['owner', 'agent']));

-- Document Chunks
create policy "Members can view document chunks"
  on public.document_chunks for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and agents can manage document chunks"
  on public.document_chunks for all
  using (public.has_workspace_role(workspace_id, array['owner', 'agent']))
  with check (public.has_workspace_role(workspace_id, array['owner', 'agent']));

-- Conversations
create policy "Members can view conversations"
  on public.conversations for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and agents can manage conversations"
  on public.conversations for all
  using (public.has_workspace_role(workspace_id, array['owner', 'agent']))
  with check (public.has_workspace_role(workspace_id, array['owner', 'agent']));

-- Messages
create policy "Members can view messages"
  on public.messages for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and agents can manage messages"
  on public.messages for all
  using (public.has_workspace_role(workspace_id, array['owner', 'agent']))
  with check (public.has_workspace_role(workspace_id, array['owner', 'agent']));

-- Leads
create policy "Members can view leads"
  on public.leads for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and agents can manage leads"
  on public.leads for all
  using (public.has_workspace_role(workspace_id, array['owner', 'agent']))
  with check (public.has_workspace_role(workspace_id, array['owner', 'agent']));

-- Availability Rules
create policy "Members can view availability rules"
  on public.availability_rules for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and agents can manage availability rules"
  on public.availability_rules for all
  using (public.has_workspace_role(workspace_id, array['owner', 'agent']))
  with check (public.has_workspace_role(workspace_id, array['owner', 'agent']));

-- Bookings
create policy "Members can view bookings"
  on public.bookings for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners and agents can manage bookings"
  on public.bookings for all
  using (public.has_workspace_role(workspace_id, array['owner', 'agent']))
  with check (public.has_workspace_role(workspace_id, array['owner', 'agent']));

-- Webhooks
create policy "Members can view webhooks"
  on public.webhooks for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners can manage webhooks"
  on public.webhooks for all
  using (public.has_workspace_role(workspace_id, array['owner']))
  with check (public.has_workspace_role(workspace_id, array['owner']));

-- Webhook Deliveries
create policy "Members can view webhook deliveries"
  on public.webhook_deliveries for select
  using (public.is_workspace_member(workspace_id));

create policy "Owners can manage webhook deliveries"
  on public.webhook_deliveries for all
  using (public.has_workspace_role(workspace_id, array['owner']))
  with check (public.has_workspace_role(workspace_id, array['owner']));
