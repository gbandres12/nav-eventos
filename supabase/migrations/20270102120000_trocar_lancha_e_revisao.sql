-- Revisão: troca de lancha de uma viagem, poltronas ocupadas só da própria empresa e limpeza do histórico de tarefas.

/* Troca a lancha de uma viagem (pane, manutenção). Quem tem poltrona com o mesmo código na lancha nova fica nela;
   os demais vão para a primeira livre. Devolve quem mudou, para avisar o passageiro e emitir o bilhete de novo. */
create function public.trocar_lancha_viagem(p_viagem_id uuid, p_embarcacao_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v public.viagens%rowtype;
  e public.embarcacoes%rowtype;
  r record;
  v_dur integer;
  v_pico integer;
  v_novo uuid;
  v_codigo text;
  v_mudou jsonb := '[]';
begin
  if not private.tem_papel('ADMIN') then
    raise exception using errcode = 'P0001', message = 'Só o administrador troca a lancha.';
  end if;
  select * into v from public.viagens where id = p_viagem_id and empresa_id = private.empresa_atual() for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'Viagem não encontrada.';
  end if;
  if v.status not in ('PROGRAMADA', 'EMBARQUE') then
    raise exception using errcode = 'P0001', message = 'Só dá para trocar a lancha antes da saída.';
  end if;
  select * into e from public.embarcacoes where id = p_embarcacao_id and empresa_id = v.empresa_id and status = 'ATIVA' for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'Escolha uma lancha ativa.';
  end if;
  if e.id = v.embarcacao_id then
    raise exception using errcode = 'P0001', message = 'Esta já é a lancha da viagem.';
  end if;
  select coalesce(max(minutos_desde_origem), 0) into v_dur from public.paradas_linha where linha_id = v.linha_id;
  perform private.conferir_agenda(e.id, v.partida, v.partida + v_dur * interval '1 minute', v.id);

  select coalesce(max(n), 0) into v_pico from (
    select count(*) n from public.passagens p, generate_series(p.origem_ordem, p.destino_ordem - 1) s
    where p.viagem_id = v.id and p.status in ('RESERVADA', 'EMITIDA', 'EMBARCADA') group by s
  ) x;
  if v_pico > e.capacidade_passageiros then
    raise exception using errcode = 'P0001', message = format('Não cabe: há %s passageiros e a lotação da %s é %s.', v_pico, e.nome, e.capacidade_passageiros);
  end if;

  update public.viagens set embarcacao_id = e.id where id = v.id;

  -- Primeiro quem mantém o código, depois quem precisa de outra poltrona
  for r in
    select p.id, p.nome, p.trecho, a.codigo, n.id as mesma
    from public.passagens p
    left join public.assentos a on a.id = p.assento_id
    left join public.assentos n on n.embarcacao_id = e.id and n.codigo = a.codigo and n.ativo
    where p.viagem_id = v.id and p.status in ('RESERVADA', 'EMITIDA', 'EMBARCADA') and p.tipo <> 'COLO'
    order by (n.id is null), a.fileira, a.coluna, p.created_at, p.id
  loop
    v_novo := null;
    v_codigo := 'Livre';
    if not e.assento_livre then
      select a.id, a.codigo into v_novo, v_codigo from public.assentos a
      where a.embarcacao_id = e.id and a.ativo and (r.mesma is null or a.id = r.mesma)
        and not exists (select 1 from public.passagens p where p.viagem_id = v.id and p.assento_id = a.id and p.trecho && r.trecho
          and p.status in ('RESERVADA', 'EMITIDA', 'EMBARCADA'))
      order by a.fileira, a.coluna limit 1;
      if not found then
        raise exception using errcode = 'P0001', message = format('A %s não tem poltronas suficientes para os passageiros desta viagem.', e.nome);
      end if;
    end if;
    update public.passagens set assento_id = v_novo where id = r.id;
    if v_codigo is distinct from coalesce(r.codigo, 'Livre') then
      v_mudou := v_mudou || jsonb_build_object('nome', r.nome, 'de', coalesce(r.codigo, 'Livre'), 'para', v_codigo);
    end if;
  end loop;
  return jsonb_build_object('ok', true, 'mudaram', v_mudou);
end $$;
revoke all on function public.trocar_lancha_viagem(uuid, uuid) from public, anon;
grant execute on function public.trocar_lancha_viagem(uuid, uuid) to authenticated, service_role;

-- Antes respondia sobre a viagem de qualquer empresa a quem tivesse o código dela
create or replace function public.assentos_ocupados(viagem_id uuid, origem integer, destino integer) returns uuid[]
language plpgsql security definer set search_path = '' as $$
declare
  v_ocupados uuid[];
begin
  perform private.expirar_pedidos();
  select coalesce(array_agg(distinct p.assento_id), array[]::uuid[]) into v_ocupados
  from public.passagens p
  where p.viagem_id = assentos_ocupados.viagem_id
    and (coalesce((select auth.role()), '') = 'service_role'
      or p.empresa_id = coalesce((select private.empresa_atual()), (select private.empresa_do_site())))
    and p.assento_id is not null
    and p.status in ('RESERVADA', 'EMITIDA', 'EMBARCADA')
    and p.trecho && int4range(assentos_ocupados.origem, assentos_ocupados.destino);
  return v_ocupados;
end $$;

create index if not exists idx_descontos_historico_empresa_id on public.descontos_historico (empresa_id);

-- A tarefa de liberar reservas roda a cada minuto e guarda uma linha por vez: são 500 mil por ano sem limpeza
select cron.schedule('limpar-historico-tarefas', '40 7 * * *', $$delete from cron.job_run_details where end_time < now() - interval '7 days'$$);
