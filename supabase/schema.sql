-- =====================================================================
-- Retorno · banco de dados do app de check-ins
-- Cole este arquivo inteiro no Supabase: SQL Editor > New query > Run.
-- Pode rodar de novo sem perder dados (só cria o que falta).
-- =====================================================================

-- ---------- Configurações do profissional (uma linha por conta) ----------
create table if not exists public.config (
  owner         uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nome          text,
  crn           text,
  whatsapp      text,
  msg_whatsapp  text,
  termo         text,
  updated_at    timestamptz not null default now()
);

-- ---------- Banco de perguntas ----------
create table if not exists public.perguntas (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  chave       text,                 -- junta as respostas da mesma pergunta nos gráficos
  texto       text not null,
  tipo        text not null check (tipo in ('escala','escolha','multipla','numero','texto','simnao')),
  opcoes      jsonb not null default '[]'::jsonb,
  min         numeric,
  max         numeric,
  unidade     text,
  detalhe     text,                 -- campo de complemento (opcional)
  padrao      boolean not null default false,
  ordem       int not null default 0,
  arquivada   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ---------- Pacientes ----------
create table if not exists public.pacientes (
  id                uuid primary key default gen_random_uuid(),
  owner             uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome              text not null,
  whatsapp          text,
  email             text,
  servico           text,
  inicio            date,
  fim               date,
  frequencia_dias   int not null default 7 check (frequencia_dias between 1 and 90),
  status            text not null default 'ativo' check (status in ('ativo','pausado','finalizado')),
  modelo            jsonb,          -- perguntas usadas no último check-in deste paciente
  obs               text,
  consentimento_em  timestamptz,
  created_at        timestamptz not null default now()
);

-- ---------- Check-ins ----------
create table if not exists public.checkins (
  id             uuid primary key default gen_random_uuid(),
  owner          uuid not null default auth.uid() references auth.users(id) on delete cascade,
  paciente_id    uuid not null references public.pacientes(id) on delete cascade,
  token          text not null unique default (replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','')),
  titulo         text,
  intro          text,
  perguntas      jsonb not null,
  status         text not null default 'aberto' check (status in ('aberto','respondido','cancelado')),
  respostas      jsonb,
  nota           text,
  criado_em      timestamptz not null default now(),
  enviado_em     timestamptz,
  respondido_em  timestamptz,
  revisado_em    timestamptz
);

create index if not exists checkins_paciente_idx on public.checkins (paciente_id, criado_em desc);
create index if not exists pacientes_owner_idx on public.pacientes (owner);
create index if not exists perguntas_owner_idx on public.perguntas (owner);

-- ---------- Segurança: cada profissional só vê os próprios dados ----------
alter table public.config    enable row level security;
alter table public.perguntas enable row level security;
alter table public.pacientes enable row level security;
alter table public.checkins  enable row level security;

drop policy if exists dono_config    on public.config;
drop policy if exists dono_perguntas on public.perguntas;
drop policy if exists dono_pacientes on public.pacientes;
drop policy if exists dono_checkins  on public.checkins;

create policy dono_config    on public.config    for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy dono_perguntas on public.perguntas for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy dono_pacientes on public.pacientes for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy dono_checkins  on public.checkins  for all to authenticated
  using (owner = auth.uid())
  with check (owner = auth.uid() and exists (select 1 from public.pacientes p where p.id = paciente_id and p.owner = auth.uid()));

-- O profissional logado acessa as tabelas (as regras acima filtram só as linhas dele).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.config, public.perguntas, public.pacientes, public.checkins to authenticated;
-- Visitantes sem login (o paciente) não leem nenhuma tabela.
revoke all on public.config, public.perguntas, public.pacientes, public.checkins from anon;

-- ---------- Acesso do paciente: só pelo link secreto do check-in ----------
-- Devolve apenas o necessário para responder: primeiro nome, perguntas e textos.
create or replace function public.checkin_abrir(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.checkins;
  p public.pacientes;
  cfg public.config;
begin
  if p_token is null or length(p_token) < 32 then return null; end if;
  select * into c from public.checkins where token = p_token;
  if not found or c.status = 'cancelado' then return null; end if;
  select * into p from public.pacientes where id = c.paciente_id;
  select * into cfg from public.config where owner = c.owner;
  return jsonb_build_object(
    'primeiro_nome', split_part(trim(p.nome), ' ', 1),
    'profissional', coalesce(cfg.nome, ''),
    'crn', coalesce(cfg.crn, ''),
    'intro', coalesce(c.intro, ''),
    'perguntas', c.perguntas,
    'status', c.status,
    'respondido_em', c.respondido_em,
    'precisa_consentimento', p.consentimento_em is null,
    'termo', coalesce(cfg.termo, '')
  );
end;
$$;

-- Grava as respostas uma única vez. Exige o consentimento no primeiro check-in.
create or replace function public.checkin_responder(p_token text, p_respostas jsonb, p_consentimento boolean default false)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.checkins;
  p public.pacientes;
begin
  if p_token is null or length(p_token) < 32 then return false; end if;
  if p_respostas is null or jsonb_typeof(p_respostas) <> 'object' or length(p_respostas::text) > 60000 then
    raise exception 'respostas_invalidas';
  end if;
  select * into c from public.checkins where token = p_token for update;
  if not found or c.status <> 'aberto' then return false; end if;
  select * into p from public.pacientes where id = c.paciente_id for update;
  if p.consentimento_em is null and not coalesce(p_consentimento, false) then
    raise exception 'consentimento_obrigatorio';
  end if;
  if p.consentimento_em is null then
    update public.pacientes set consentimento_em = now() where id = p.id;
  end if;
  update public.checkins
     set respostas = p_respostas, status = 'respondido', respondido_em = now()
   where id = c.id;
  return true;
end;
$$;

revoke all on function public.checkin_abrir(text) from public;
revoke all on function public.checkin_responder(text, jsonb, boolean) from public;
grant execute on function public.checkin_abrir(text) to anon, authenticated;
grant execute on function public.checkin_responder(text, jsonb, boolean) to anon, authenticated;

-- ---------- Link fixo por paciente ----------
-- Cada paciente tem um link que não muda; ele sempre abre o check-in em aberto mais recente.
alter table public.pacientes add column if not exists link_token text unique
  default (replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-',''));
update public.pacientes set link_token = replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','') where link_token is null;
alter table public.pacientes alter column link_token set not null;

create or replace function public.checkin_paciente_abrir(p_link text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  p public.pacientes;
  c public.checkins;
  cfg public.config;
begin
  if p_link is null or length(p_link) < 32 then return null; end if;
  select * into p from public.pacientes where link_token = p_link;
  if not found or p.status = 'finalizado' then return null; end if;
  select * into cfg from public.config where owner = p.owner;
  select * into c from public.checkins
   where paciente_id = p.id and status = 'aberto'
   order by criado_em desc limit 1;
  if not found then
    return jsonb_build_object(
      'sem_checkin', true,
      'primeiro_nome', split_part(trim(p.nome), ' ', 1),
      'profissional', coalesce(cfg.nome, ''),
      'crn', coalesce(cfg.crn, ''));
  end if;
  return public.checkin_abrir(c.token) || jsonb_build_object('token', c.token);
end;
$$;

revoke all on function public.checkin_paciente_abrir(text) from public;
grant execute on function public.checkin_paciente_abrir(text) to anon, authenticated;
