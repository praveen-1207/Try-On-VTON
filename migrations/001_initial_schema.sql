create extension if not exists "pgcrypto";

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  status text not null default 'trial',
  settings jsonb not null default '{}'::jsonb,
  store_info jsonb not null default '{}'::jsonb,
  payment_info jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admins (
  id uuid primary key,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null default 'tenant_admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  admin_id uuid,
  name text not null,
  description text,
  category text not null,
  price numeric,
  base_image_url text not null,
  qr_code_uuid uuid default gen_random_uuid(),
  is_active boolean not null default true,
  attributes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tryon_sessions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  user_photo_url text not null,
  generated_image_url text,
  status text not null default 'pending',
  error_message text,
  processing_time_ms integer,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references public.tenants(id) on delete set null,
  actor_id uuid not null,
  actor_type text not null,
  action text not null,
  resource_type text,
  resource_id text,
  changes jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_tenant on public.products(tenant_id);
create index if not exists idx_tryon_tenant on public.tryon_sessions(tenant_id);
create index if not exists idx_tryon_product on public.tryon_sessions(product_id);
create index if not exists idx_audit_tenant on public.audit_logs(tenant_id);
