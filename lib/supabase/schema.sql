-- Users profile table (extends Supabase auth.users)
create table if not exists public.user_profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null default 'Friend',
  age integer,
  occupation text,
  core_concerns text[] default '{}',
  important_events jsonb default '[]',
  emotion_patterns text default '',
  taboo_topics text[] default '{}',
  intimacy_level integer default 0,
  total_conversations integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Conversations table
create table if not exists public.conversations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  summary text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Messages table
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);

-- Mood entries table
create table if not exists public.mood_entries (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  mood text not null,
  note text,
  date date default current_date,
  created_at timestamptz default now()
);

-- Memory chunks table (for RAG)
create table if not exists public.memory_chunks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  content text not null,
  importance integer default 1,
  created_at timestamptz default now()
);

-- RLS policies
alter table public.user_profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.mood_entries enable row level security;
alter table public.memory_chunks enable row level security;

create policy "Users can manage own profile" on public.user_profiles
  for all using (auth.uid() = id);

create policy "Users can manage own conversations" on public.conversations
  for all using (auth.uid() = user_id);

create policy "Users can manage own messages" on public.messages
  for all using (auth.uid() = user_id);

create policy "Users can manage own moods" on public.mood_entries
  for all using (auth.uid() = user_id);

create policy "Users can manage own memories" on public.memory_chunks
  for all using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.user_profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', 'Friend'));
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
