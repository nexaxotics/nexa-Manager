
-- Create leads table
create table leads (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  phone text,
  city text,
  business_name text,
  budget text,
  source text,
  status text default 'new',
  assigned_to text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create clients table
create table clients (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  industry text,
  whatsapp text,
  plan text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create requests table
create table requests (
  id uuid default uuid_generate_v4() primary key,
  client_id uuid references clients(id) not null,
  title text not null,
  description text,
  status text default 'pending',
  priority text default 'normal',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table leads enable row level security;
alter table clients enable row level security;
alter table requests enable row level security;

-- Policy: Allow authenticated users to do everything (for internal admin use)
create policy "Allow all for authenticated users" on leads
  for all using (auth.role() = 'authenticated');

create policy "Allow all for authenticated users" on clients
  for all using (auth.role() = 'authenticated');

create policy "Allow all for authenticated users" on requests
  for all using (auth.role() = 'authenticated');

-- Optional: Allow public insert for leads (for website contact form)
create policy "Allow public insert" on leads
  for insert with check (true);
