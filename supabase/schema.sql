create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  content jsonb not null default '{"type":"doc","content":[{"type":"paragraph"}]}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.document_shares (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  shared_with uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (document_id, shared_with)
);

create or replace function public.sync_profile_on_signup()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.sync_profile_on_signup();

create or replace function public.touch_documents_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_documents_updated_at on public.documents;
create trigger touch_documents_updated_at
before update on public.documents
for each row execute function public.touch_documents_updated_at();

alter table public.profiles enable row level security;
alter table public.documents enable row level security;
alter table public.document_shares enable row level security;

create policy "profiles are readable by authenticated users"
on public.profiles for select to authenticated using (true);

create policy "owners and collaborators can read docs"
on public.documents for select to authenticated using (
  owner_id = auth.uid() or exists (
    select 1 from public.document_shares ds
    where ds.document_id = documents.id and ds.shared_with = auth.uid()
  )
);

create policy "owners can create docs"
on public.documents for insert to authenticated
with check (owner_id = auth.uid());

create policy "owners and collaborators can update docs"
on public.documents for update to authenticated using (
  owner_id = auth.uid() or exists (
    select 1 from public.document_shares ds
    where ds.document_id = documents.id and ds.shared_with = auth.uid()
  )
);

create policy "owners can read outbound shares"
on public.document_shares for select to authenticated using (
  owner_id = auth.uid() or shared_with = auth.uid()
);

create policy "owners can share documents"
on public.document_shares for insert to authenticated
with check (owner_id = auth.uid());
