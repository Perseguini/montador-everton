-- Rode este arquivo inteiro no SQL Editor do Supabase (uma vez)
create table public.admins (user_id uuid primary key references auth.users(id));

create table public.montagens (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(titulo) <= 80),
  tipo text not null check (tipo in ('foto','video')),
  caminho text not null unique,
  criado_em timestamptz not null default now(),
  apagado_em timestamptz
);

alter table public.admins enable row level security;
alter table public.montagens enable row level security;

create function public.sou_admin() returns boolean
language sql security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create policy "ver" on public.montagens for select using (apagado_em is null or public.sou_admin());
create policy "criar" on public.montagens for insert to authenticated with check (public.sou_admin());
create policy "editar" on public.montagens for update to authenticated using (public.sou_admin()) with check (public.sou_admin());
-- Sem política de delete: nada é apagado pelo site

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('montagens','montagens', true, 52428800,
        array['image/jpeg','video/mp4','video/webm']);

create policy "enviar montagens" on storage.objects for insert to authenticated
with check (bucket_id = 'montagens' and public.sou_admin());
create policy "baixar montagens" on storage.objects for select to authenticated
using (bucket_id = 'montagens' and public.sou_admin());
