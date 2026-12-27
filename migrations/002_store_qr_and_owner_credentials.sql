alter table public.tenants
  add column if not exists qr_code_uuid uuid default gen_random_uuid();

update public.tenants
set qr_code_uuid = gen_random_uuid()
where qr_code_uuid is null;

alter table public.tenants
  alter column qr_code_uuid set not null;

alter table public.admins
  add column if not exists password_hash text;

alter table public.products
  add column if not exists qr_code_uuid uuid default gen_random_uuid(),
  add column if not exists currency text not null default 'INR';

update public.products
set qr_code_uuid = gen_random_uuid()
where qr_code_uuid is null;

alter table public.products
  alter column qr_code_uuid set not null;

create unique index if not exists idx_tenants_qr_code_uuid
  on public.tenants(qr_code_uuid);

create unique index if not exists idx_products_qr_code_uuid
  on public.products(qr_code_uuid);

create unique index if not exists idx_admins_email_lower
  on public.admins(lower(email));
