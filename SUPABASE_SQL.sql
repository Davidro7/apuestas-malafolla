-- Ejecuta esto en el SQL Editor de Supabase
-- (Sección "SQL Editor" del panel de Supabase)

create table apuestas (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  partido text not null,
  apuesta text not null,
  cuota numeric not null,
  unidades numeric not null,
  deporte text,
  casa text,
  fecha date,
  nota text,
  estado text default 'pendiente' check (estado in ('pendiente', 'ganada', 'perdida', 'nula'))
);

-- Permitir lectura pública (para que cualquiera vea las apuestas)
alter table apuestas enable row level security;

create policy "Lectura pública"
  on apuestas for select
  using (true);

-- Las escrituras se hacen desde el servidor (API), no directamente desde el cliente
-- así que no necesitamos policy de insert/update aquí
