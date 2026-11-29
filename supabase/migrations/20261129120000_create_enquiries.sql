-- Enquiries submitted through /booking. Written only by app/api/enquiry/route.ts
-- with the server-side secret key. Row Level Security is on with no policies, and
-- the public roles have no grants, so the publishable/anon keys used in the
-- browser can neither read nor write this table.
create table public.enquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  full_name text not null,
  email text not null,
  phone text not null,
  destination text not null,
  trek text,
  travel_date text,
  travellers integer not null check (travellers between 1 and 50),
  experience text not null
    check (experience in ('first-trek', 'some-treks', 'experienced', 'very-experienced')),
  requests text,
  message text
);

alter table public.enquiries enable row level security;
revoke all on table public.enquiries from anon, authenticated;

create index enquiries_created_at_idx on public.enquiries (created_at desc);
