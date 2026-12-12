-- Région UE recommandée (Frankfurt / Paris). RLS : pas d'accès anon.

create table if not exists orders (
  id uuid primary key,
  status text not null,
  email text,
  payload jsonb not null,
  amount_cents integer not null default 0,
  stripe_session_id text unique,
  stripe_payment_intent text,
  utm jsonb,
  event_id text,
  photos_delete_after timestamptz,
  film_delete_after timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Compteur d'achats maison : Meta sous-compte (~35 % d'après le playbook concurrent).
create table if not exists purchases (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders (id),
  amount_cents integer not null,
  utm jsonb,
  event_id text,
  created_at timestamptz not null default now()
);

create index if not exists purchases_utm_campaign on purchases ((utm ->> 'utm_campaign'));
create index if not exists orders_status on orders (status);

alter table orders enable row level security;
alter table purchases enable row level security;
-- Aucune policy anon : lecture/écriture uniquement avec la service role côté serveur.

create table if not exists photos (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders (id),
  storage_path text not null,
  delete_after timestamptz not null,
  created_at timestamptz not null default now()
);

alter table photos enable row level security;

-- Bucket privé, région du projet Supabase (UE). À créer une fois dans le dashboard
-- si cette instruction n'est pas autorisée en SQL : nom `photos`, public = false.
create table if not exists preview_hits (
  ip text primary key,
  n integer not null default 0,
  day text not null
);

alter table preview_hits enable row level security;

create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  city text,
  rating integer not null check (rating >= 1 and rating <= 5),
  body text not null,
  photo_path text,
  consent boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists testimonials_published on testimonials (published, created_at desc);

alter table testimonials enable row level security;

insert into storage.buckets (id, name, public)
  values ('photos', 'photos', false)
  on conflict (id) do nothing;
-- Les affiches d'aperçu IA sont stockées dans le même bucket privé (préfixe date/uuid.jpg),
-- liées à orders.payload.previewImageUrl.

-- Bucket privé `films` : images clés, clips, voix, MP4 final. Pas de lecture anon.
insert into storage.buckets (id, name, public)
  values ('films', 'films', false)
  on conflict (id) do nothing;
