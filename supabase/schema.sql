create table if not exists public.employer_users (
  email text primary key,
  password text not null,
  name text not null
);

create table if not exists public.candidate_users (
  email text primary key,
  password text not null,
  name text not null
);

create table if not exists public.exams (
  id text primary key,
  title text not null,
  total_candidates integer not null,
  total_slots integer not null,
  question_set_count integer not null,
  question_type text not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  duration_minutes integer not null,
  negative_marking boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.exam_assignments (
  exam_id text not null references public.exams(id) on delete cascade,
  candidate_email text not null references public.candidate_users(email) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (exam_id, candidate_email)
);

create table if not exists public.questions (
  id text primary key,
  exam_id text not null references public.exams(id) on delete cascade,
  set_label text not null,
  title text not null,
  type text not null check (type in ('radio', 'checkbox', 'text')),
  options jsonb not null default '[]'::jsonb,
  correct_answers jsonb not null default '[]'::jsonb,
  answer_guide text,
  required boolean not null default true,
  marks integer not null default 1,
  negative_marks integer not null default 0,
  sort_order integer not null default 0
);

create index if not exists questions_exam_id_sort_order_idx
  on public.questions (exam_id, sort_order);

create table if not exists public.submissions (
  id text primary key,
  exam_id text not null references public.exams(id) on delete cascade,
  candidate_email text not null references public.candidate_users(email) on delete cascade,
  submitted_at timestamptz not null default now(),
  auto_submitted boolean not null default false,
  unique (exam_id, candidate_email)
);

create table if not exists public.submission_answers (
  submission_id text not null references public.submissions(id) on delete cascade,
  question_id text not null references public.questions(id) on delete cascade,
  answer jsonb not null,
  primary key (submission_id, question_id)
);

create table if not exists public.behavioral_incidents (
  id text primary key,
  submission_id text not null references public.submissions(id) on delete cascade,
  type text not null check (type in ('tab-switch', 'fullscreen-exit', 'offline')),
  at timestamptz not null,
  detail text not null
);

alter table public.employer_users enable row level security;
alter table public.candidate_users enable row level security;
alter table public.exams enable row level security;
alter table public.exam_assignments enable row level security;
alter table public.questions enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_answers enable row level security;
alter table public.behavioral_incidents enable row level security;
