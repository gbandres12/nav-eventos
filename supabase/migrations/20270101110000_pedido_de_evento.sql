-- Etapas 3 e 4: pedido com ida e volta, troca de poltrona, pacote, caravana, inscrição do passageiro e despesas.

-- ─── Inscrição do passageiro ───────────────────────────────────────────────────
-- A tabela nasceu para as agências, que exigem nascimento e contato; na inscrição do evento os dois são opcionais.
alter table public.passageiros alter column nascimento drop not null;
alter table public.passageiros drop constraint passageiros_contato;
alter table public.passageiros add column observacao text;
drop policy passageiros_select on public.passageiros;
create policy passageiros_select on public.passageiros for select to authenticated
  using (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE', 'VENDEDOR')));
create policy passageiros_insert on public.passageiros for insert to authenticated
  with check (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE', 'VENDEDOR')));
create policy passageiros_update on public.passageiros for update to authenticated
  using (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE', 'VENDEDOR')))
  with check (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE', 'VENDEDOR')));
create policy passageiros_delete on public.passageiros for delete to authenticated
  using (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE')));
alter table public.passageiros alter column empresa_id set default private.empresa_atual();
grant insert, update, delete on public.passageiros to authenticated;

alter table public.passagens add column passageiro_id uuid references public.passageiros(id) on delete set null;
create index idx_passagens_passageiro_id on public.passagens (passageiro_id);

-- ─── Pacotes e caravanas ───────────────────────────────────────────────────────
create table public.pacotes (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null default private.empresa_atual() references public.empresas(id) on delete cascade,
  nome text not null check (length(trim(nome)) >= 2),
  descricao text not null default '',
  valor numeric(10,2) not null check (valor >= 0),
  trechos smallint not null default 2 check (trechos in (1, 2)),
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.pacotes.trechos is '2 = inclui ida e volta; 1 = só um trecho';
create index idx_pacotes_empresa_id on public.pacotes (empresa_id);

create table public.caravanas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null default private.empresa_atual() references public.empresas(id) on delete cascade,
  nome text not null check (length(trim(nome)) >= 2),
  responsavel_nome text not null check (length(trim(responsavel_nome)) >= 2),
  responsavel_documento text,
  responsavel_telefone text,
  pagamento text not null default 'GRUPO' check (pagamento in ('GRUPO', 'INDIVIDUAL')),
  observacao text,
  ativa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.caravanas.pagamento is 'GRUPO = o responsável paga por todos; INDIVIDUAL = cada um paga o seu';
create index idx_caravanas_empresa_id on public.caravanas (empresa_id);

-- ─── Despesas ──────────────────────────────────────────────────────────────────
create table public.despesas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null default private.empresa_atual() references public.empresas(id) on delete cascade,
  viagem_id uuid references public.viagens(id) on delete set null,
  descricao text not null check (length(trim(descricao)) >= 2),
  categoria text not null default 'OUTROS',
  fornecedor text,
  valor numeric(10,2) not null check (valor > 0),
  data date not null default (now() at time zone 'America/Manaus')::date,
  criado_por uuid default auth.uid() references public.perfis(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.despesas.viagem_id is 'Vazio = despesa do evento inteiro';
create index idx_despesas_empresa_id on public.despesas (empresa_id);
create index idx_despesas_viagem_id on public.despesas (viagem_id);
create index idx_despesas_criado_por on public.despesas (criado_por);

alter table public.pacotes enable row level security;
alter table public.caravanas enable row level security;
alter table public.despesas enable row level security;
create trigger set_updated_at before update on public.pacotes for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.caravanas for each row execute function private.set_updated_at();
create trigger set_updated_at before update on public.despesas for each row execute function private.set_updated_at();

create policy pacotes_select on public.pacotes for select to authenticated using (empresa_id = (select private.empresa_atual()));
create policy pacotes_insert on public.pacotes for insert to authenticated
  with check (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE')));
create policy pacotes_update on public.pacotes for update to authenticated
  using (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE')))
  with check (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE')));

create policy caravanas_select on public.caravanas for select to authenticated
  using (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE', 'VENDEDOR')));
create policy caravanas_insert on public.caravanas for insert to authenticated
  with check (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE', 'VENDEDOR')));
create policy caravanas_update on public.caravanas for update to authenticated
  using (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE')))
  with check (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE')));

create policy despesas_select on public.despesas for select to authenticated
  using (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE')));
create policy despesas_insert on public.despesas for insert to authenticated
  with check (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE'))
    and (viagem_id is null or exists (select 1 from public.viagens v where v.id = viagem_id and v.empresa_id = (select private.empresa_atual()))));
create policy despesas_update on public.despesas for update to authenticated
  using (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE')))
  with check (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE'))
    and (viagem_id is null or exists (select 1 from public.viagens v where v.id = viagem_id and v.empresa_id = (select private.empresa_atual()))));
create policy despesas_delete on public.despesas for delete to authenticated
  using (empresa_id = (select private.empresa_atual()) and (select private.tem_papel('ADMIN', 'GERENTE')));

revoke all on public.pacotes, public.caravanas, public.despesas from anon, authenticated;
grant all on public.pacotes, public.caravanas, public.despesas to service_role;
grant select, insert, update on public.pacotes, public.caravanas to authenticated;
grant select, insert, update, delete on public.despesas to authenticated;

-- ─── Pedido ────────────────────────────────────────────────────────────────────
alter table public.pedidos
  add column caravana_id uuid references public.caravanas(id) on delete set null,
  add column pacote_id uuid references public.pacotes(id) on delete set null,
  add column pacote_nome text,
  add column comprador_documento text;
create index idx_pedidos_caravana_id on public.pedidos (caravana_id);
create index idx_pedidos_pacote_id on public.pedidos (pacote_id);
comment on column public.pedidos.pacote_nome is 'Nome do pacote no dia da venda';

/* Um pedido com uma ou duas viagens (ida, volta ou as duas). Cada trecho passa pela mesma função de venda de sempre
   (preço, lotação, poltrona, trava contra venda dupla) e no fim tudo vira um pedido só, na mesma transação.
   payload: { comprador: {nome, telefone, email, documento}, metodo, pago, desconto_livre, caravana_id, pacote_id,
              viagens: [id, id], passageiros: [{nome, documento, nascimento, telefone, tipo, assentos: [id, id]}] } */
create function public.criar_pedido_evento(payload jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_empresa uuid := private.empresa_atual();
  v_viagens uuid[];
  v_n integer;
  v_pago boolean := coalesce((payload->>'pago')::boolean, true);
  v_metodo text := upper(trim(coalesce(payload->>'metodo', 'PIX')));
  v_pacote public.pacotes%rowtype;
  v_caravana uuid := nullif(payload->>'caravana_id', '')::uuid;
  v_comprador jsonb := coalesce(payload->'comprador', '{}'::jsonb);
  v_pedido uuid;
  v_res jsonb;
  v_prim jsonb;
  v_ultima integer;
  v_caixa uuid;
  i integer;
begin
  if v_empresa is null or not private.tem_papel('VENDEDOR', 'GERENTE', 'ADMIN')
     or exists (select 1 from public.perfis where id = v_uid and agencia_id is not null) then
    raise exception using errcode = 'P0001', message = 'Seu perfil não pode vender passagens.';
  end if;
  select array_agg(x::uuid order by o) into v_viagens
  from jsonb_array_elements_text(coalesce(payload->'viagens', '[]'::jsonb)) with ordinality t(x, o);
  v_n := coalesce(array_length(v_viagens, 1), 0);
  if v_n not between 1 and 2 or (v_n = 2 and v_viagens[1] = v_viagens[2]) then
    raise exception using errcode = 'P0001', message = 'Escolha a ida, a volta ou as duas.';
  end if;
  -- Sempre na mesma ordem, para duas vendas ao mesmo tempo não ficarem uma esperando a outra
  perform 1 from public.viagens where id = any(v_viagens) and empresa_id = v_empresa order by id for update;
  if (select count(*) from public.viagens where id = any(v_viagens) and empresa_id = v_empresa) <> v_n then
    raise exception using errcode = 'P0001', message = 'Viagem não encontrada.';
  end if;
  if exists (select 1 from public.perfis_linhas where perfil_id = v_uid) and exists (
    select 1 from public.viagens v where v.id = any(v_viagens)
      and not exists (select 1 from public.perfis_linhas pl where pl.perfil_id = v_uid and pl.linha_id = v.linha_id)) then
    raise exception using errcode = 'P0001', message = 'Você não tem permissão para vender nesta viagem.';
  end if;
  if v_metodo not in ('PIX', 'DINHEIRO', 'CARTAO_CREDITO', 'CARTAO_DEBITO') then
    raise exception using errcode = 'P0001', message = 'Forma de pagamento inválida.';
  end if;
  if jsonb_typeof(payload->'passageiros') is distinct from 'array' or jsonb_array_length(payload->'passageiros') not between 1 and 100 then
    raise exception using errcode = 'P0001', message = 'Informe os passageiros (até 100 por pedido).';
  end if;
  if v_caravana is not null and not exists (select 1 from public.caravanas where id = v_caravana and empresa_id = v_empresa and ativa) then
    raise exception using errcode = 'P0001', message = 'Caravana não encontrada.';
  end if;
  if nullif(payload->>'pacote_id', '') is not null then
    select * into v_pacote from public.pacotes where id = (payload->>'pacote_id')::uuid and empresa_id = v_empresa and ativo;
    if not found then
      raise exception using errcode = 'P0001', message = 'Pacote não encontrado.';
    end if;
    if v_pacote.trechos <> v_n then
      raise exception using errcode = 'P0001',
        message = case when v_pacote.trechos = 2 then 'Este pacote inclui ida e volta: escolha as duas viagens.' else 'Este pacote vale para um trecho só.' end;
    end if;
  end if;

  for i in 1..v_n loop
    select max(pl.ordem) into v_ultima
    from public.viagens v join public.paradas_linha pl on pl.linha_id = v.linha_id where v.id = v_viagens[i];
    v_res := private.criar_pedido(jsonb_build_object(
      'viagem_id', v_viagens[i], 'origem_ordem', 0, 'destino_ordem', v_ultima,
      'comprador_nome', v_comprador->>'nome',
      'comprador_email', v_comprador->>'email',
      'comprador_telefone', case when length(trim(coalesce(v_comprador->>'telefone', ''))) < 5 then 'Não informado' else v_comprador->>'telefone' end,
      'metodo', v_metodo,
      'passageiros', (select jsonb_agg((p - 'assentos') || jsonb_build_object('assento_id', p->'assentos'->>(i - 1)) order by o)
                      from jsonb_array_elements(payload->'passageiros') with ordinality t(p, o))
    ), 'BALCAO', v_uid, null, v_pago);
    if i = 1 then
      v_prim := v_res;
      v_pedido := (v_res->>'id')::uuid;
    else
      update public.passagens set pedido_id = v_pedido where pedido_id = (v_res->>'id')::uuid;
      delete from public.pedidos where id = (v_res->>'id')::uuid;
    end if;
  end loop;

  -- Pacote: preço fechado por pessoa (com o desconto do tipo de passageiro), dividido entre as viagens
  if v_pacote.id is not null then
    update public.passagens pas
    set taxa_embarque = 0,
        valor = case when pas.viagem_id = v_viagens[1] then t.pessoa - trunc(t.pessoa / v_n, 2) * (v_n - 1) else trunc(t.pessoa / v_n, 2) end
    from (
      select x.id, round(v_pacote.valor * (1 - coalesce(d.percentual, 0) / 100), 2) as pessoa
      from public.passagens x
      left join public.descontos_tipo_passageiro d on d.empresa_id = x.empresa_id and d.tipo = x.tipo
      where x.pedido_id = v_pedido
    ) t
    where t.id = pas.id;
  end if;

  update public.pedidos p
  set subtotal = s.sub, taxas = s.tx, total = s.sub + s.tx,
      caravana_id = v_caravana, pacote_id = v_pacote.id, pacote_nome = v_pacote.nome,
      comprador_documento = nullif(trim(coalesce(v_comprador->>'documento', '')), ''),
      expira_em = null -- reserva feita pela equipe não vence sozinha
  from (select sum(valor) sub, sum(taxa_embarque) tx from public.passagens where pedido_id = v_pedido) s
  where p.id = v_pedido;
  update public.pagamentos pg set valor = p.total from public.pedidos p where p.id = v_pedido and pg.pedido_id = p.id;
  if payload ? 'desconto_livre' then
    perform private.ajustar_pedido_balcao(v_pedido, jsonb_build_object('desconto_livre', payload->'desconto_livre'));
  end if;

  if v_pago then
    select id into v_caixa from public.caixa_sessoes where usuario_id = v_uid and fechado_em is null;
    update public.pagamentos set caixa_id = v_caixa where pedido_id = v_pedido;
  end if;

  -- Quem comprou fica inscrito no evento (ou tem o cadastro atualizado)
  insert into public.passageiros as c (empresa_id, documento, documento_original, nome, telefone, nascimento)
  select distinct on (upper(regexp_replace(documento, '[^0-9A-Za-z]', '', 'g')))
    v_empresa, upper(regexp_replace(documento, '[^0-9A-Za-z]', '', 'g')), documento, nome, telefone, nascimento::date
  from public.passagens
  where pedido_id = v_pedido and regexp_replace(documento, '[^0-9A-Za-z]', '', 'g') <> ''
  on conflict (empresa_id, documento) do update
  set nome = excluded.nome, telefone = coalesce(excluded.telefone, c.telefone), nascimento = coalesce(excluded.nascimento, c.nascimento);
  update public.passagens pas set passageiro_id = c.id
  from public.passageiros c
  where pas.pedido_id = v_pedido and c.empresa_id = v_empresa and c.documento = upper(regexp_replace(pas.documento, '[^0-9A-Za-z]', '', 'g'));

  return (select jsonb_build_object('id', p.id, 'codigo', p.codigo, 'numero', p.numero, 'total', p.total) from public.pedidos p where p.id = v_pedido);
end $$;

/* Recebe um pedido que ficou "a pagar" e emite os bilhetes */
create function public.receber_pedido(p_codigo text, p_metodo text) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare
  v public.pedidos%rowtype;
  v_uid uuid := (select auth.uid());
  v_metodo text := upper(trim(coalesce(p_metodo, '')));
begin
  if not private.tem_papel('VENDEDOR', 'GERENTE', 'ADMIN') then
    raise exception using errcode = 'P0001', message = 'Seu perfil não pode receber pagamentos.';
  end if;
  if v_metodo not in ('PIX', 'DINHEIRO', 'CARTAO_CREDITO', 'CARTAO_DEBITO') then
    raise exception using errcode = 'P0001', message = 'Forma de pagamento inválida.';
  end if;
  select * into v from public.pedidos where codigo = upper(trim(p_codigo)) and empresa_id = private.empresa_atual() for update;
  if not found or (not private.tem_papel('GERENTE', 'ADMIN') and v.vendedor_id is distinct from v_uid) then
    raise exception using errcode = 'P0001', message = 'Pedido não encontrado.';
  end if;
  if v.status <> 'AGUARDANDO_PAGAMENTO' then
    raise exception using errcode = 'P0001', message = 'Este pedido não está aguardando pagamento.';
  end if;
  update public.pagamentos
  set metodo = v_metodo::public.metodo_pagamento,
      caixa_id = (select id from public.caixa_sessoes where usuario_id = v_uid and fechado_em is null)
  where pedido_id = v.id;
  return public.confirmar_pagamento(p_codigo => v.codigo);
end $$;

/* Troca a poltrona de uma passagem na mesma viagem. O valor pago não muda. */
create function public.trocar_poltrona(p_passagem_id uuid, p_assento_id uuid) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare
  r record;
  v_codigo text;
begin
  if not private.tem_papel('VENDEDOR', 'GERENTE', 'ADMIN') then
    raise exception using errcode = 'P0001', message = 'Seu perfil não pode trocar poltronas.';
  end if;
  select pas.id, pas.tipo, pas.status, v.embarcacao_id, v.status as viagem_status, ped.vendedor_id, e.assento_livre
  into r
  from public.passagens pas
  join public.viagens v on v.id = pas.viagem_id
  join public.embarcacoes e on e.id = v.embarcacao_id
  join public.pedidos ped on ped.id = pas.pedido_id
  where pas.id = p_passagem_id and pas.empresa_id = private.empresa_atual()
  for update of pas;
  if not found or (not private.tem_papel('GERENTE', 'ADMIN') and r.vendedor_id is distinct from (select auth.uid())) then
    raise exception using errcode = 'P0001', message = 'Passagem não encontrada.';
  end if;
  if r.status not in ('RESERVADA', 'EMITIDA') or r.viagem_status not in ('PROGRAMADA', 'EMBARQUE') then
    raise exception using errcode = 'P0001', message = 'Esta passagem não pode mais trocar de poltrona.';
  end if;
  if r.tipo = 'COLO' or r.assento_livre then
    raise exception using errcode = 'P0001', message = 'Esta passagem não tem poltrona marcada.';
  end if;
  select codigo into v_codigo from public.assentos where id = p_assento_id and embarcacao_id = r.embarcacao_id and ativo;
  if not found then
    raise exception using errcode = 'P0001', message = 'Poltrona inválida para esta lancha.';
  end if;
  begin
    update public.passagens set assento_id = p_assento_id where id = r.id;
  exception when exclusion_violation then
    raise exception using errcode = 'P0001', message = format('A poltrona %s já está ocupada nesta viagem.', v_codigo);
  end;
  return jsonb_build_object('ok', true, 'assento', v_codigo);
end $$;

-- ─── Resultado ─────────────────────────────────────────────────────────────────
-- Vendido, a receber e despesas de cada viagem. Roda com as permissões de quem chama: a RLS separa os clientes.
create function public.resultado_evento() returns jsonb
language sql stable security invoker set search_path to '' as $$
  with vendas as (
    select viagem_id,
      sum(valor + taxa_embarque) filter (where status in ('EMITIDA', 'EMBARCADA', 'NAO_COMPARECEU')) as vendido,
      sum(valor + taxa_embarque) filter (where status = 'RESERVADA') as a_receber,
      count(*) filter (where status in ('RESERVADA', 'EMITIDA', 'EMBARCADA', 'NAO_COMPARECEU')) as passageiros
    from public.passagens group by viagem_id
  ), gastos as (
    select viagem_id, sum(valor) as valor from public.despesas where viagem_id is not null group by viagem_id
  )
  select jsonb_build_object(
    'multas', coalesce((select sum(multa) from public.cancelamentos), 0),
    'despesas_gerais', coalesce((select sum(valor) from public.despesas where viagem_id is null), 0),
    'viagens', coalesce((select jsonb_agg(jsonb_build_object(
        'id', v.id, 'nome', l.nome, 'partida', v.partida, 'status', v.status, 'lancha', e.nome,
        'vendido', coalesce(x.vendido, 0), 'a_receber', coalesce(x.a_receber, 0),
        'passageiros', coalesce(x.passageiros, 0), 'despesas', coalesce(g.valor, 0)) order by v.partida)
      from public.viagens v
      join public.linhas l on l.id = v.linha_id
      join public.embarcacoes e on e.id = v.embarcacao_id
      left join vendas x on x.viagem_id = v.id
      left join gastos g on g.viagem_id = v.id), '[]'::jsonb)
  )
  where (select private.tem_papel('ADMIN', 'GERENTE'));
$$;

revoke all on function public.criar_pedido_evento(jsonb), public.receber_pedido(text, text), public.trocar_poltrona(uuid, uuid), public.resultado_evento() from public, anon;
grant execute on function public.criar_pedido_evento(jsonb), public.receber_pedido(text, text), public.trocar_poltrona(uuid, uuid), public.resultado_evento() to authenticated, service_role;
