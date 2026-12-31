-- Etapa 2: marca e emissor por cliente, código de pedido neutro e viagem de evento (ida e volta juntas).

-- ─── Dados do emissor e logo ───────────────────────────────────────────────────
-- razao_social = nome do emissor, cnpj = CPF ou CNPJ, telefone já existiam; faltava o endereço.
alter table public.empresas add column endereco text;
grant update (endereco) on public.empresas to authenticated;

-- O mesmo organizador (mesmo CPF/CNPJ) pode ter mais de um evento na plataforma, um cliente para cada
alter table public.empresas drop constraint empresas_cnpj_key;

-- A logo só muda pelo servidor, que confere a imagem e grava no lugar certo: ninguém aponta para um endereço qualquer
revoke update (logo_url) on public.empresas from authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 1048576, array['image/png'])
on conflict (id) do nothing;

-- ─── Código do pedido sem a marca antiga ───────────────────────────────────────
do $$
declare
  f regprocedure;
  def text;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where (n.nspname, p.proname) in (('private', 'criar_pedido'), ('public', 'vender_passagem_agencia'))
  loop
    def := pg_get_functiondef(f);
    if position('gerar_codigo(''ST'', 6)' in def) = 0 then
      raise exception 'Prefixo ST não encontrado em %', f;
    end if;
    execute replace(def, 'gerar_codigo(''ST'', 6)', 'gerar_codigo(''PD'', 6)');
  end loop;
end $$;

-- ─── Viagem de evento ──────────────────────────────────────────────────────────
-- Cada viagem de evento tem a sua própria linha (com uma parada em cada ponta): assim o preço é dela, e duas lanchas
-- podem sair no mesmo horário para o mesmo lugar.
alter table public.viagens add column ida_id uuid references public.viagens(id) on delete set null;
create index idx_viagens_ida_id on public.viagens (ida_id);
comment on column public.viagens.ida_id is 'Preenchido na volta: aponta para a viagem de ida criada junto';

create function private.sem_acento(t text) returns text
language sql immutable set search_path to '' as $$
  select translate(lower(trim(t)), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn');
$$;

create function private.cidade_do_evento(p_nome text, p_uf text) returns uuid
language plpgsql security definer set search_path to '' as $$
declare
  v_id uuid;
  v_nome text := regexp_replace(trim(coalesce(p_nome, '')), '\s+', ' ', 'g');
  v_uf text := upper(trim(coalesce(p_uf, '')));
  v_slug text;
begin
  if length(v_nome) < 2 or length(v_nome) > 60 or v_uf !~ '^[A-Z]{2}$' then
    raise exception using errcode = 'P0001', message = 'Informe a cidade e o estado (UF).';
  end if;
  select id into v_id from public.cidades where private.sem_acento(nome) = private.sem_acento(v_nome) and uf = v_uf limit 1;
  if v_id is not null then return v_id; end if;
  v_slug := trim(both '-' from regexp_replace(private.sem_acento(v_nome), '[^a-z0-9]+', '-', 'g'));
  if v_slug = '' or exists (select 1 from public.cidades where slug = v_slug) then
    v_slug := concat_ws('-', nullif(v_slug, ''), lower(v_uf), substr(gen_random_uuid()::text, 1, 4));
  end if;
  insert into public.cidades (nome, uf, sigla, slug)
  values (v_nome, v_uf, rpad(upper(substr(regexp_replace(private.sem_acento(v_nome), '[^a-z]', '', 'g'), 1, 3)), 3, 'X'), v_slug)
  returning id into v_id;
  return v_id;
end $$;

create function private.local_do_evento(p_empresa uuid, p jsonb) returns uuid
language plpgsql security definer set search_path to '' as $$
declare
  v_cidade uuid := private.cidade_do_evento(p->>'cidade', p->>'uf');
  v_nome text := coalesce(nullif(trim(p->>'local'), ''), 'Porto de ' || trim(p->>'cidade'));
  v_id uuid;
begin
  select id into v_id from public.portos
  where empresa_id = p_empresa and cidade_id = v_cidade and private.sem_acento(nome) = private.sem_acento(v_nome) limit 1;
  if v_id is null then
    insert into public.portos (empresa_id, cidade_id, nome) values (p_empresa, v_cidade, left(v_nome, 120)) returning id into v_id;
  end if;
  return v_id;
end $$;

-- Lancha já ocupada por outra viagem no período
create function private.conferir_agenda(p_embarcacao uuid, p_inicio timestamptz, p_fim timestamptz, p_ignorar uuid) returns void
language plpgsql security definer set search_path to '' as $$
declare v_partida timestamptz;
begin
  select v.partida into v_partida
  from public.viagens v
  cross join lateral (select max(pl.minutos_desde_origem) dur from public.paradas_linha pl where pl.linha_id = v.linha_id) d
  where v.embarcacao_id = p_embarcacao and v.status <> 'CANCELADA' and v.id is distinct from p_ignorar
    and tstzrange(v.partida, v.partida + coalesce(d.dur, 0) * interval '1 minute', '[]') && tstzrange(p_inicio, p_fim, '[]')
  limit 1;
  if found then
    raise exception using errcode = 'P0001', message = format('Esta lancha já tem viagem nesse período (saída em %s).',
      to_char(v_partida at time zone 'America/Manaus', 'DD/MM "às" HH24:MI'));
  end if;
end $$;

create function private.criar_viagem_evento(p_empresa uuid, p_embarcacao uuid, p_origem uuid, p_destino uuid, p_partida timestamptz, p_duracao integer, p_valor numeric, p_ida uuid)
returns uuid
language plpgsql security definer set search_path to '' as $$
declare
  v_linha uuid;
  v_a uuid;
  v_b uuid;
  v_viagem uuid;
begin
  if p_partida is null or p_partida <= now() then
    raise exception using errcode = 'P0001', message = 'A saída precisa ser no futuro.';
  end if;
  if p_valor is null or p_valor < 0 or p_valor > 99999 then
    raise exception using errcode = 'P0001', message = 'Informe o preço da passagem.';
  end if;
  perform private.conferir_agenda(p_embarcacao, p_partida, p_partida + p_duracao * interval '1 minute', null);
  insert into public.linhas (empresa_id, nome)
  select p_empresa, co.nome || ' → ' || cd.nome
  from public.portos o join public.cidades co on co.id = o.cidade_id, public.portos d join public.cidades cd on cd.id = d.cidade_id
  where o.id = p_origem and d.id = p_destino
  returning id into v_linha;
  insert into public.paradas_linha (linha_id, porto_id, ordem, minutos_desde_origem) values (v_linha, p_origem, 0, 0) returning id into v_a;
  insert into public.paradas_linha (linha_id, porto_id, ordem, minutos_desde_origem) values (v_linha, p_destino, 1, p_duracao) returning id into v_b;
  insert into public.tarifas_trecho (linha_id, origem_parada_id, destino_parada_id, valor) values (v_linha, v_a, v_b, round(p_valor, 2));
  insert into public.viagens (empresa_id, linha_id, embarcacao_id, partida, avulsa, comandante, ida_id)
  values (p_empresa, v_linha, p_embarcacao, p_partida, true, '', p_ida) returning id into v_viagem;
  return v_viagem;
end $$;

/* payload: { embarcacao_id, duracao_min, origem: {cidade, uf, local}, destino: {cidade, uf, local},
              ida: {partida, valor} | null, volta: {partida, valor} | null } */
create function public.criar_viagens_evento(payload jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare
  v_empresa uuid := private.empresa_atual();
  v_emb uuid := nullif(payload->>'embarcacao_id', '')::uuid;
  v_dur integer := (payload->>'duracao_min')::integer;
  v_tem_ida boolean := jsonb_typeof(payload->'ida') = 'object';
  v_tem_volta boolean := jsonb_typeof(payload->'volta') = 'object';
  v_origem uuid;
  v_destino uuid;
  v_ida uuid;
  v_volta uuid;
begin
  if v_empresa is null or not private.tem_papel('ADMIN') then
    raise exception using errcode = 'P0001', message = 'Só o administrador cria viagens.';
  end if;
  perform 1 from public.embarcacoes where id = v_emb and empresa_id = v_empresa and status = 'ATIVA' for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'Escolha uma lancha ativa.';
  end if;
  if not v_tem_ida and not v_tem_volta then
    raise exception using errcode = 'P0001', message = 'Informe a ida, a volta ou as duas.';
  end if;
  if v_dur is null or v_dur < 5 or v_dur > 4320 then
    raise exception using errcode = 'P0001', message = 'Informe a duração da viagem.';
  end if;
  v_origem := private.local_do_evento(v_empresa, payload->'origem');
  v_destino := private.local_do_evento(v_empresa, payload->'destino');
  if v_origem = v_destino then
    raise exception using errcode = 'P0001', message = 'A saída e o destino precisam ser lugares diferentes.';
  end if;
  if v_tem_ida then
    v_ida := private.criar_viagem_evento(v_empresa, v_emb, v_origem, v_destino, (payload#>>'{ida,partida}')::timestamptz, v_dur, (payload#>>'{ida,valor}')::numeric, null);
  end if;
  if v_tem_volta then
    if v_tem_ida and (payload#>>'{volta,partida}')::timestamptz <= (payload#>>'{ida,partida}')::timestamptz + v_dur * interval '1 minute' then
      raise exception using errcode = 'P0001', message = 'A volta precisa sair depois da chegada da ida.';
    end if;
    v_volta := private.criar_viagem_evento(v_empresa, v_emb, v_destino, v_origem, (payload#>>'{volta,partida}')::timestamptz, v_dur, (payload#>>'{volta,valor}')::numeric, v_ida);
  end if;
  return jsonb_build_object('ida', v_ida, 'volta', v_volta);
end $$;

-- Corrige data/hora e preço de uma viagem de evento. O preço novo vale só para as próximas vendas.
create function public.ajustar_viagem_evento(p_viagem_id uuid, p_partida timestamptz, p_valor numeric) returns void
language plpgsql security definer set search_path to '' as $$
declare
  v public.viagens%rowtype;
  v_dur integer;
begin
  if not private.tem_papel('ADMIN') then
    raise exception using errcode = 'P0001', message = 'Só o administrador altera a viagem.';
  end if;
  select * into v from public.viagens where id = p_viagem_id and empresa_id = private.empresa_atual() for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'Viagem não encontrada.';
  end if;
  if v.status <> 'PROGRAMADA' then
    raise exception using errcode = 'P0001', message = 'Só dá para alterar viagem programada.';
  end if;
  if not v.avulsa or (select count(*) from public.viagens x where x.linha_id = v.linha_id) > 1
     or (select count(*) from public.paradas_linha pl where pl.linha_id = v.linha_id) <> 2 then
    raise exception using errcode = 'P0001', message = 'Esta viagem usa uma linha cadastrada: altere o preço em Trechos e preços.';
  end if;
  if p_partida is null or p_partida <= now() then
    raise exception using errcode = 'P0001', message = 'A saída precisa ser no futuro.';
  end if;
  if p_valor is null or p_valor < 0 or p_valor > 99999 then
    raise exception using errcode = 'P0001', message = 'Informe o preço da passagem.';
  end if;
  select max(minutos_desde_origem) into v_dur from public.paradas_linha where linha_id = v.linha_id;
  perform 1 from public.embarcacoes where id = v.embarcacao_id for update;
  perform private.conferir_agenda(v.embarcacao_id, p_partida, p_partida + v_dur * interval '1 minute', v.id);
  update public.viagens set partida = p_partida where id = v.id;
  update public.tarifas_trecho set valor = round(p_valor, 2) where linha_id = v.linha_id;
end $$;

revoke all on function private.sem_acento(text), private.cidade_do_evento(text, text), private.local_do_evento(uuid, jsonb),
  private.conferir_agenda(uuid, timestamptz, timestamptz, uuid),
  private.criar_viagem_evento(uuid, uuid, uuid, uuid, timestamptz, integer, numeric, uuid) from public;
revoke all on function public.criar_viagens_evento(jsonb), public.ajustar_viagem_evento(uuid, timestamptz, numeric) from public, anon;
grant execute on function public.criar_viagens_evento(jsonb), public.ajustar_viagem_evento(uuid, timestamptz, numeric) to authenticated, service_role;
