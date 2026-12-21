-- ============================================================================
--  AGENDA ONLINE MULTI-SALÃO AUTOMÁTICO — SUPABASE POSTGRESQL
--  Cole este arquivo inteiro no SQL Editor do seu projeto Supabase e clique RUN
--  Tempo de ativação: ~10 segundos · Suporta milhares de manicures/salões!
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Tabela de salões (cada aluna que cria a agenda ganha 1 linha única por slug)
create table if not exists public.saloes (
  slug text primary key check (slug ~ '^[a-z0-9-]{3,40}$'),
  pin_hash text not null,
  config jsonb not null default '{}'::jsonb,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

-- 2. Tabela de reservas (isolada por salao_slug)
create table if not exists public.reservas (
  id text primary key,
  salao_slug text not null references public.saloes(slug) on delete cascade,
  criado bigint not null,
  status text not null default 'aguardando_sinal',
  data text not null,
  hora text not null,
  duracao integer not null default 60,
  nome text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  servico text not null default '',
  valor numeric not null default 0,
  sinal numeric not null default 0,
  obs text not null default '',
  expira bigint not null default 0,
  tipo text not null default 'cliente',
  devolucao text not null default ''
);

create index if not exists idx_reservas_salao_data on public.reservas (salao_slug, data);

-- 3. Tranca total de segurança (RLS): ninguém lê nem edita tabelas diretamente!
--    Toda operação passa pela função segura public.agenda_rpc() abaixo.
alter table public.saloes enable row level security;
alter table public.reservas enable row level security;

revoke all on public.saloes from anon, authenticated;
revoke all on public.reservas from anon, authenticated;

-- Helper: converte "HH:MM" para minutos
create or replace function public._hora_min(h text)
returns integer language sql immutable as $$
  select split_part(coalesce(h, '00:00'), ':', 1)::int * 60 + coalesce(nullif(split_part(coalesce(h, '00:00'), ':', 2), ''), '0')::int;
$$;

-- 4. Função RPC unificada (espelha 100% do protocolo do app + cria novos salões!)
create or replace function public.agenda_rpc(p_slug text, p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_acao text := coalesce(p_payload->>'acao', '');
  v_slug text := lower(regexp_replace(trim(coalesce(p_slug, '')), '[^a-z0-9-]', '', 'g'));
  v_salao public.saloes%rowtype;
  v_pin text := trim(coalesce(p_payload->>'pin', ''));
  v_now_ms bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_hoje text := to_char(now() at time zone 'America/Porto_Velho', 'YYYY-MM-DD');
  v_id text;
  v_ini int;
  v_fim int;
  v_min_pagar int;
  v_choque record;
  v_res public.reservas%rowtype;
  v_cfg jsonb;
  v_zap text;
  v_horas numeric;
  v_limite numeric;
  v_devolve boolean;
begin
  if v_slug = '' or length(v_slug) < 3 then
    return jsonb_build_object('ok', false, 'erro', 'Link do salão inválido (mínimo 3 letras).');
  end if;

  -- ---------- CRIAR NOVO SALÃO (público — 30 segundos na tela criar.html) ----------
  if v_acao = 'criarSalao' then
    if length(v_pin) < 4 then
      return jsonb_build_object('ok', false, 'erro', 'A senha do painel precisa ter pelo menos 4 caracteres.');
    end if;
    if exists (select 1 from public.saloes where slug = v_slug) then
      return jsonb_build_object('ok', false, 'erro', 'Esse endereço já está em uso. Escolha outro nome para o link.');
    end if;
    v_cfg := coalesce(p_payload->'config', '{}'::jsonb) - 'url' - 'pin';
    insert into public.saloes (slug, pin_hash, config)
    values (v_slug, crypt(v_pin, gen_salt('bf')), v_cfg);
    return jsonb_build_object('ok', true, 'slug', v_slug);
  end if;

  -- Carrega o salão solicitado
  select * into v_salao from public.saloes where slug = v_slug;
  if not found then
    return jsonb_build_object('ok', false, 'erro', 'Salão não encontrado.');
  end if;

  -- ---------- AÇÕES PÚBLICAS (CLIENTE) ----------
  if v_acao = 'config' then
    return jsonb_build_object('ok', true, 'config', v_salao.config);
  end if;

  if v_acao = 'ocupados' then
    return jsonb_build_object(
      'ok', true,
      'ocupados', coalesce((
        select jsonb_agg(jsonb_build_object('inicio', r.hora, 'duracao', r.duracao))
        from public.reservas r
        where r.salao_slug = v_slug
          and r.data = coalesce(p_payload->>'data', '')
          and (r.status = 'confirmado' or (r.status = 'aguardando_sinal' and r.expira > v_now_ms))
      ), '[]'::jsonb)
    );
  end if;

  if v_acao = 'reservar' then
    v_ini := public._hora_min(p_payload->>'hora');
    v_fim := v_ini + coalesce((p_payload->>'duracao')::int, 60);
    select * into v_choque from public.reservas r
    where r.salao_slug = v_slug
      and r.data = coalesce(p_payload->>'data', '')
      and (r.status = 'confirmado' or (r.status = 'aguardando_sinal' and r.expira > v_now_ms))
      and v_ini < public._hora_min(r.hora) + r.duracao
      and v_fim > public._hora_min(r.hora)
    limit 1;
    if found then
      return jsonb_build_object('ok', false, 'erro', 'Esse horário acabou de ser reservado por outra cliente. Escolha outro, por favor.');
    end if;

    v_min_pagar := coalesce((v_salao.config->'agenda'->>'minutosParaPagar')::int, 30);
    v_id := upper('S' || substr(md5(gen_random_uuid()::text), 1, 6));
    insert into public.reservas (id, salao_slug, criado, status, data, hora, duracao, nome, whatsapp, email, servico, valor, sinal, obs, expira, tipo, devolucao)
    values (
      v_id, v_slug, v_now_ms, 'aguardando_sinal',
      coalesce(p_payload->>'data', ''), coalesce(p_payload->>'hora', ''), coalesce((p_payload->>'duracao')::int, 60),
      left(coalesce(p_payload->>'nome', ''), 80),
      regexp_replace(coalesce(p_payload->>'whatsapp', ''), '\D', '', 'g'),
      left(coalesce(p_payload->>'email', ''), 120),
      left(coalesce(p_payload->>'servico', ''), 220),
      coalesce((p_payload->>'valor')::numeric, 0),
      coalesce((p_payload->>'sinal')::numeric, 0),
      left(coalesce(p_payload->>'obs', ''), 300),
      v_now_ms + (v_min_pagar * 60000),
      'cliente', ''
    );
    return jsonb_build_object('ok', true, 'id', v_id, 'expira', v_now_ms + (v_min_pagar * 60000));
  end if;

  if v_acao = 'status' then
    v_zap := right(regexp_replace(coalesce(p_payload->>'whatsapp', ''), '\D', '', 'g'), 8);
    return jsonb_build_object(
      'ok', true,
      'itens', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', r.id, 'data', r.data, 'hora', r.hora,
          'status', case when r.status = 'aguardando_sinal' and r.expira <= v_now_ms then 'expirado' else r.status end,
          'devolucao', r.devolucao
        ))
        from public.reservas r
        where r.salao_slug = v_slug
          and upper(r.id) = any(select upper(jsonb_array_elements_text(coalesce(p_payload->'ids', '[]'::jsonb))))
          and right(regexp_replace(r.whatsapp, '\D', '', 'g'), 8) = v_zap
      ), '[]'::jsonb)
    );
  end if;

  if v_acao = 'desmarcar' then
    v_zap := right(regexp_replace(coalesce(p_payload->>'whatsapp', ''), '\D', '', 'g'), 8);
    select * into v_res from public.reservas
    where salao_slug = v_slug and upper(id) = upper(trim(coalesce(p_payload->>'id', '')))
      and right(regexp_replace(whatsapp, '\D', '', 'g'), 8) = v_zap;
    if not found then
      return jsonb_build_object('ok', false, 'erro', 'Não achei esse agendamento. Confira o código e o WhatsApp.');
    end if;
    if left(v_res.status, 9) = 'cancelado' then
      return jsonb_build_object('ok', false, 'erro', 'Esse horário já foi desmarcado.');
    end if;
    if not (v_res.status = 'confirmado' or (v_res.status = 'aguardando_sinal' and v_res.expira > v_now_ms)) then
      return jsonb_build_object('ok', false, 'erro', 'Esse horário não está mais reservado.');
    end if;
    v_limite := coalesce(nullif(v_salao.config->'agenda'->>'horasCancelamento', '')::numeric, 24);
    v_horas := extract(epoch from ((v_res.data || ' ' || v_res.hora)::timestamp at time zone 'America/Porto_Velho' - now())) / 3600.0;
    if v_horas <= 0 then
      return jsonb_build_object('ok', false, 'erro', 'Esse horário já passou. Fale com o salão pelo WhatsApp.');
    end if;
    v_devolve := (v_horas >= v_limite and v_res.sinal > 0);
    if coalesce((p_payload->>'confirmar')::boolean, false) then
      update public.reservas
      set status = 'cancelado_cliente', devolucao = case when v_devolve then 'pendente' else 'nao' end
      where id = v_res.id;
    end if;
    return jsonb_build_object(
      'ok', true, 'horasFaltam', floor(v_horas), 'devolve', v_devolve, 'limite', v_limite,
      'reserva', jsonb_build_object('id', v_res.id, 'data', v_res.data, 'hora', v_res.hora, 'servico', v_res.servico, 'sinal', v_res.sinal, 'nome', v_res.nome, 'status', v_res.status)
    );
  end if;

  -- ---------- AÇÕES PROTEGIDAS POR SENHA (PAINEL DO SALÃO) ----------
  if v_pin = '' or crypt(v_pin, v_salao.pin_hash) <> v_salao.pin_hash then
    return jsonb_build_object('ok', false, 'erro', 'Senha errada');
  end if;

  if v_acao = 'entrar' then
    return jsonb_build_object('ok', true);
  end if;

  if v_acao = 'salvarConfig' then
    v_cfg := coalesce(p_payload->'config', '{}'::jsonb) - 'url' - 'pin';
    update public.saloes set config = v_cfg, atualizado_em = now() where slug = v_slug;
    return jsonb_build_object('ok', true);
  end if;

  if v_acao = 'trocarSenha' then
    if length(trim(coalesce(p_payload->>'nova', ''))) < 4 then
      return jsonb_build_object('ok', false, 'erro', 'A senha nova precisa ter pelo menos 4 caracteres.');
    end if;
    update public.saloes set pin_hash = crypt(trim(p_payload->>'nova'), gen_salt('bf')), atualizado_em = now() where slug = v_slug;
    return jsonb_build_object('ok', true);
  end if;

  if v_acao = 'lista' then
    return jsonb_build_object(
      'ok', true,
      'reservas', coalesce((
        select jsonb_agg(to_jsonb(r) order by r.data, r.hora)
        from public.reservas r
        where r.salao_slug = v_slug and (r.data >= v_hoje or r.devolucao = 'pendente')
      ), '[]'::jsonb)
    );
  end if;

  if v_acao = 'adicionar' then
    v_ini := public._hora_min(p_payload->>'hora');
    v_fim := v_ini + coalesce((p_payload->>'duracao')::int, 60);
    if not coalesce((p_payload->>'forcar')::boolean, false) then
      select * into v_choque from public.reservas r
      where r.salao_slug = v_slug and r.data = coalesce(p_payload->>'data', '')
        and (r.status = 'confirmado' or (r.status = 'aguardando_sinal' and r.expira > v_now_ms))
        and v_ini < public._hora_min(r.hora) + r.duracao and v_fim > public._hora_min(r.hora)
      limit 1;
      if found then
        return jsonb_build_object('ok', false, 'erro', 'CHOQUE: já tem ' || v_choque.nome || ' às ' || v_choque.hora || ' nesse horário.');
      end if;
    end if;
    v_id := upper('S' || substr(md5(gen_random_uuid()::text), 1, 6));
    insert into public.reservas (id, salao_slug, criado, status, data, hora, duracao, nome, whatsapp, email, servico, valor, sinal, obs, expira, tipo, devolucao)
    values (
      v_id, v_slug, v_now_ms, 'confirmado',
      coalesce(p_payload->>'data', ''), coalesce(p_payload->>'hora', ''), coalesce((p_payload->>'duracao')::int, 60),
      left(coalesce(p_payload->>'nome', ''), 80),
      regexp_replace(coalesce(p_payload->>'whatsapp', ''), '\D', '', 'g'),
      '', left(coalesce(p_payload->>'servico', ''), 220),
      coalesce((p_payload->>'valor')::numeric, 0), coalesce((p_payload->>'sinal')::numeric, 0),
      left(coalesce(p_payload->>'obs', ''), 300), 0, coalesce(p_payload->>'tipo', 'salao'), ''
    );
    return jsonb_build_object('ok', true, 'id', v_id);
  end if;

  if v_acao = 'confirmar' or v_acao = 'cancelar' then
    update public.reservas
    set status = case when v_acao = 'confirmar' then 'confirmado' else 'cancelado' end
    where salao_slug = v_slug and id = coalesce(p_payload->>'id', '')
    returning * into v_res;
    if not found then return jsonb_build_object('ok', false, 'erro', 'Reserva não encontrada'); end if;
    return jsonb_build_object('ok', true, 'reserva', to_jsonb(v_res));
  end if;

  if v_acao = 'devolvido' then
    update public.reservas set devolucao = 'feita'
    where salao_slug = v_slug and id = coalesce(p_payload->>'id', '');
    return jsonb_build_object('ok', true);
  end if;

  return jsonb_build_object('ok', false, 'erro', 'Ação desconhecida');
end;
$$;

grant execute on function public.agenda_rpc(text, jsonb) to anon, authenticated;
