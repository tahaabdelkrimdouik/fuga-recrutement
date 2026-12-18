-- Fuga : suivi candidat. A coller dans Supabase > SQL Editor.
create table if not exists public.candidats (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  prenom text not null,
  nom text not null,
  telephone text,
  email text,
  poste text not null check (poste in ('salle', 'cuisine')),
  contrat text not null check (contrat in ('CDI', 'CDD', 'extra')),
  notes_rh text,
  cv_path text,
  -- entretien -> essai -> debrief -> validation -> embauche | refuse
  etape text not null default 'entretien'
    check (etape in ('entretien', 'essai', 'validation', 'embauche', 'refuse')),
  audio_path text,
  transcription jsonb,
  rapport jsonb,
  essai_at timestamptz,
  slack_message_id text,
  debrief jsonb,
  valide_at timestamptz
);

-- RLS on with no policy: only the server (secret key) can read or write.
alter table public.candidats enable row level security;
-- New Supabase projects don't grant table access to the API roles by default.
grant select, insert, update, delete on public.candidats to service_role;

-- Private buckets for CVs and interview audio.
insert into storage.buckets (id, name, public)
values ('cv', 'cv', false), ('entretiens', 'entretiens', false)
on conflict (id) do nothing;
