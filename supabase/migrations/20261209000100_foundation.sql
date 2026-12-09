-- Foundation for a dedicated Supabase project. This is not the local demo backend.
create table public.plans (
  id text primary key,
  name text not null,
  photo_limit integer not null check (photo_limit between 1 and 40),
  video_limit integer not null default 0 check (video_limit >= 0),
  capacity_mb integer not null check (capacity_mb > 0),
  price_minor integer check (price_minor >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  period text not null,
  benefits text[] not null,
  active boolean not null default true
);

insert into public.plans (id,name,photo_limit,capacity_mb,currency,period,benefits) values
  ('free','Free',1,30,'PYG','pendiente',array['Historia y dedicatoria','Mensajes con aprobación']),
  ('premium','Premium',8,30,'PYG','pendiente',array['Álbum con más fotografías','Mensajes con aprobación']),
  ('premium-plus','Premium Plus',20,40,'PYG','pendiente',array['Álbum ampliado','Mensajes con aprobación']);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  plan_id text not null default 'free' references public.plans(id),
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  role text not null check (role in ('admin'))
);

create table public.memorials (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  slug text not null unique,
  name text not null check (char_length(name) <= 80),
  species text not null check (species in ('perro','gato','otra')),
  birth_date date,
  death_date date,
  title text not null default '',
  story text not null default '',
  dedication text not null default '',
  favorite_memory text not null default '',
  visibility text not null default 'private' check (visibility in ('public','unlisted','private')),
  state text not null default 'draft' check (state in ('published','draft','archived','hidden')),
  allows_messages boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,
  check (birth_date is null or death_date is null or birth_date <= death_date)
);

create index memorials_owner_idx on public.memorials(owner_id);
create index memorials_gallery_idx on public.memorials(published_at desc, id)
  where state='published' and visibility='public';

create table public.memorial_media (
  id uuid primary key default gen_random_uuid(),
  memorial_id uuid not null references public.memorials(id) on delete cascade,
  object_path text not null unique,
  position integer not null check (position >= 0),
  size_bytes bigint not null check (size_bytes > 0),
  unique(memorial_id,position)
);

create table public.memorial_messages (
  id uuid primary key default gen_random_uuid(),
  memorial_id uuid not null references public.memorials(id) on delete cascade,
  author_name text not null,
  body text not null,
  author_email text,
  state text not null default 'pending' check (state in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index memorial_messages_idx on public.memorial_messages(memorial_id,state,created_at desc);

create table public.message_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.memorial_messages(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now()
);

create table public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.plans(id),
  simulated boolean not null default true check (simulated),
  created_at timestamptz not null default now()
);

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  subject_id uuid,
  action text not null,
  created_at timestamptz not null default now()
);

-- Data API is deny-by-default. All mutations, unlisted lookups and public-media
-- reads require the future server integration with capability-specific checks.
alter table public.plans enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.memorials enable row level security;
alter table public.memorial_media enable row level security;
alter table public.memorial_messages enable row level security;
alter table public.message_reports enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.admin_audit_logs enable row level security;

revoke all on public.plans,public.profiles,public.user_roles,public.memorials,public.memorial_media,
  public.memorial_messages,public.message_reports,public.payment_transactions,public.admin_audit_logs
  from anon,authenticated;

grant select on public.plans to anon,authenticated;
create policy active_plans on public.plans for select to anon,authenticated using(active);
grant select (id,name,plan_id,suspended,created_at) on public.profiles to authenticated;
create policy own_profile on public.profiles for select to authenticated using(id=(select auth.uid()));

grant select on public.memorials to authenticated;
create policy owner_read_memorial on public.memorials for select to authenticated
  using(owner_id=(select auth.uid()) and exists (
    select 1 from public.profiles where id=(select auth.uid()) and not suspended
  ));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('memorial-photos','memorial-photos',false,6291456,array['image/webp'])
on conflict (id) do nothing;
