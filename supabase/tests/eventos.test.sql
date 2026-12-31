-- Evento: ida e volta, pacote, caravana, troca de poltrona, a receber, despesas e separação entre organizadores.
begin;
create extension if not exists pgtap;
select plan(42);

insert into auth.users (id, email, aud, role) values
  ('e0000000-0000-0000-0000-00000000000a', 'ev_a@teste.com', 'authenticated', 'authenticated'),
  ('e0000000-0000-0000-0000-00000000000b', 'ev_b@teste.com', 'authenticated', 'authenticated'),
  ('e0000000-0000-0000-0000-00000000000c', 'ev_vend@teste.com', 'authenticated', 'authenticated');
insert into public.empresas (id, razao_social, nome_fantasia, email, telefone) values
  ('e1000000-0000-0000-0000-00000000000a', 'Evento A', 'Evento A', 'a@a.com', '1'),
  ('e1000000-0000-0000-0000-00000000000b', 'Evento B', 'Evento B', 'b@b.com', '2');
insert into public.perfis (id, empresa_id, nome, papel, ativo) values
  ('e0000000-0000-0000-0000-00000000000a', 'e1000000-0000-0000-0000-00000000000a', 'Admin A', 'ADMIN', true),
  ('e0000000-0000-0000-0000-00000000000b', 'e1000000-0000-0000-0000-00000000000b', 'Admin B', 'ADMIN', true),
  ('e0000000-0000-0000-0000-00000000000c', 'e1000000-0000-0000-0000-00000000000a', 'Vendedor A', 'VENDEDOR', true);
update public.descontos_tipo_passageiro set percentual = 50 where empresa_id = 'e1000000-0000-0000-0000-00000000000a' and tipo = 'CRIANCA';
insert into public.embarcacoes (id, empresa_id, nome, capacidade_passageiros, colunas_mapa) values
  ('e4000000-0000-0000-0000-00000000000a', 'e1000000-0000-0000-0000-00000000000a', 'Lancha A', 6, 4);
insert into public.assentos (id, embarcacao_id, codigo, fileira, coluna)
select ('e4100000-0000-0000-0000-00000000000' || n)::uuid, 'e4000000-0000-0000-0000-00000000000a', '1' || chr(64 + n), 1, n from generate_series(1, 4) n;

create temp table t (chave text primary key, v jsonb) on commit drop;
grant all on t to authenticated;
create function pg_temp.pessoa(nome text, doc text, assentos jsonb default '[null,null]', tipo text default 'INTEIRA') returns jsonb language sql as
  $$ select jsonb_build_object('nome', nome, 'documento', doc, 'tipo', tipo, 'assentos', assentos) $$;
create function pg_temp.venda(viagens jsonb, pessoas jsonb, extra jsonb default '{}') returns jsonb language sql as
  $$ select jsonb_build_object('viagens', viagens, 'passageiros', pessoas, 'metodo', 'PIX', 'comprador', jsonb_build_object('nome', 'Maria')) || extra $$;
create function pg_temp.viagens() returns jsonb language sql as
  $$ select jsonb_build_array(v->'ida', v->'volta') from t where chave = 'viagens' $$;
create function pg_temp.criar(volta interval) returns jsonb language sql as $$
  select jsonb_build_object('embarcacao_id', 'e4000000-0000-0000-0000-00000000000a', 'duracao_min', 480,
    'origem', jsonb_build_object('cidade', 'Manaus', 'uf', 'AM', 'local', 'Porto do Ceasa'),
    'destino', jsonb_build_object('cidade', 'Parintins', 'uf', 'AM', 'local', 'Porto de Parintins'),
    'ida', jsonb_build_object('partida', now() + interval '10 days', 'valor', 200),
    'volta', jsonb_build_object('partida', now() + volta, 'valor', 150)) $$;

set local role authenticated;
set local "request.jwt.claims" = '{"sub": "e0000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

-- Viagens
select throws_ok($$select public.criar_viagens_evento(pg_temp.criar('10 days 2 hours'))$$, 'P0001', 'A volta precisa sair depois da chegada da ida.', 'volta antes da chegada é recusada');
insert into t select 'viagens', public.criar_viagens_evento(pg_temp.criar('13 days'));
select is((select count(*)::int from public.viagens), 2, 'cria ida e volta de uma vez');
select is((select ida_id::text from public.viagens where id = (select (v->>'volta')::uuid from t)), (select v->>'ida' from t), 'a volta aponta para a ida');
select throws_ok($$select public.criar_viagens_evento(pg_temp.criar('14 days'))$$, 'P0001', null, 'a mesma lancha não sai duas vezes no mesmo horário');

-- Pedido com ida e volta
insert into t select 'p1', public.criar_pedido_evento(pg_temp.venda(pg_temp.viagens(),
  jsonb_build_array(pg_temp.pessoa('Maria', '111.111.111-11', '["e4100000-0000-0000-0000-000000000001","e4100000-0000-0000-0000-000000000002"]'),
                    pg_temp.pessoa('Joao', '222', '["e4100000-0000-0000-0000-000000000002","e4100000-0000-0000-0000-000000000001"]', 'CRIANCA'))));
select is((select (v->>'total')::numeric from t where chave = 'p1'), 525::numeric, 'soma ida e volta com o desconto da criança (350 + 175)');
select is((select count(*)::int from public.pedidos), 1, 'num pedido só');
select is((select count(*)::int from public.passagens where status = 'EMITIDA'), 4, 'com uma passagem por pessoa em cada viagem');
select is((select count(*)::int from public.pagamentos where valor = 525), 1, 'e um pagamento do valor total');
select is((select string_agg(a.codigo, ',' order by v.partida) from public.passagens p join public.viagens v on v.id = p.viagem_id join public.assentos a on a.id = p.assento_id where p.nome = 'Maria'), '1A,1B', 'poltrona diferente em cada viagem');
select is((select count(*)::int from public.passageiros), 2, 'quem comprou fica inscrito');
select throws_ok($$select public.criar_pedido_evento(pg_temp.venda(pg_temp.viagens(), jsonb_build_array(pg_temp.pessoa('Ana', '333', '["e4100000-0000-0000-0000-000000000003","e4100000-0000-0000-0000-000000000001"]'))))$$, 'P0001', null, 'poltrona ocupada na volta recusa o pedido');
select is((select count(*)::int from public.pedidos), 1, 'e não sobra meio pedido');

-- Troca de poltrona
select throws_ok(format($$select public.trocar_poltrona(%L, 'e4100000-0000-0000-0000-000000000002')$$, (select p.id from public.passagens p join public.viagens v on v.id = p.viagem_id where p.nome = 'Maria' and v.ida_id is null)), 'P0001', 'A poltrona 1B já está ocupada nesta viagem.', 'não troca para poltrona ocupada');
select lives_ok(format($$select public.trocar_poltrona(%L, 'e4100000-0000-0000-0000-000000000004')$$, (select p.id from public.passagens p join public.viagens v on v.id = p.viagem_id where p.nome = 'Maria' and v.ida_id is null)), 'troca para poltrona livre');
select is((select count(*)::int from public.passagens where assento_id = 'e4100000-0000-0000-0000-000000000001'), 1, 'a antiga fica livre só naquela viagem');

-- Pacote, caravana, a receber
insert into public.pacotes (nome, valor, trechos) values ('Completo', 299.99, 2);
insert into public.caravanas (nome, responsavel_nome) values ('Galera', 'Zeca');
select throws_ok($$select public.criar_pedido_evento(pg_temp.venda(jsonb_build_array(pg_temp.viagens()->0), jsonb_build_array(pg_temp.pessoa('Ana', '333')), jsonb_build_object('pacote_id', (select id from public.pacotes))))$$, 'P0001', 'Este pacote inclui ida e volta: escolha as duas viagens.', 'pacote de ida e volta exige as duas');
insert into t select 'p2', public.criar_pedido_evento(pg_temp.venda(pg_temp.viagens(), jsonb_build_array(pg_temp.pessoa('Ana', '333')),
  jsonb_build_object('pago', false, 'pacote_id', (select id from public.pacotes), 'caravana_id', (select id from public.caravanas))));
select is((select (v->>'total')::numeric from t where chave = 'p2'), 299.99, 'pacote cobra o preço fechado, sem perder centavo');
select is((select sum(valor + taxa_embarque) from public.passagens where nome = 'Ana'), 299.99, 'dividido entre as duas viagens');
select ok((select expira_em is null and status = 'AGUARDANDO_PAGAMENTO' from public.pedidos where codigo = (select v->>'codigo' from t where chave = 'p2')), 'reserva da equipe não vence');
select is((select count(*)::int from public.passagens where nome = 'Ana' and assento_id is not null and status = 'RESERVADA'), 2, 'e já segura poltrona nas duas');
insert into public.despesas (viagem_id, descricao, valor) select (v->>'ida')::uuid, 'Diesel', 100 from t where chave = 'viagens';
insert into public.despesas (descricao, valor) values ('Divulgação', 30);
insert into t select 'r1', public.resultado_evento();
select is((select sum((x->>'a_receber')::numeric) from t, jsonb_array_elements(v->'viagens') x where chave = 'r1'), 299.99, 'reserva aparece como a receber');
select lives_ok(format('select public.receber_pedido(%L, %L)', (select v->>'codigo' from t where chave = 'p2'), 'DINHEIRO'), 'recebe em dinheiro sem caixa aberto');
select throws_ok(format('select public.receber_pedido(%L, %L)', (select v->>'codigo' from t where chave = 'p2'), 'PIX'), 'P0001', 'Este pedido não está aguardando pagamento.', 'não recebe duas vezes');
insert into t select 'r2', public.resultado_evento();
select is((select sum((x->>'vendido')::numeric) from t, jsonb_array_elements(v->'viagens') x where chave = 'r2'), 824.99, 'vendido soma os pedidos pagos');
select is((select (v->>'despesas_gerais')::numeric from t where chave = 'r2'), 30::numeric, 'despesa do evento separada');
select is((select sum((x->>'despesas')::numeric) from t, jsonb_array_elements(v->'viagens') x where chave = 'r2'), 100::numeric, 'despesa da viagem na viagem');

-- Embarque: o QR da volta não vale na ida
select throws_like(format('select public.validar_embarque(%L)', (select p.qr_token from public.passagens p join public.viagens v on v.id = p.viagem_id where p.nome = 'Ana' and v.ida_id is not null)), 'Este bilhete é da viagem de %', 'bilhete da volta é recusado na ida');
select public.alterar_status_viagem((select (v->>'ida')::uuid from t where chave = 'viagens'), 'EMBARQUE');
select lives_ok(format('select public.validar_embarque(%L)', (select p.qr_token from public.passagens p join public.viagens v on v.id = p.viagem_id where p.nome = 'Ana' and v.ida_id is null)), 'com o embarque aberto, o da ida entra');
select is((select count(*)::int from public.passagens where status = 'EMBARCADA'), 1, 'e só ele fica embarcado');

-- Vendedor
reset role; set local role authenticated;
set local "request.jwt.claims" = '{"sub": "e0000000-0000-0000-0000-00000000000c", "role": "authenticated"}';
select is((select count(*)::int from public.despesas), 0, 'vendedor não vê despesas');
select is(public.resultado_evento(), null, 'nem o resultado');
select throws_ok($$select public.criar_viagens_evento('{}')$$, 'P0001', 'Só o administrador cria viagens.', 'nem cria viagem');
select throws_ok(format('select public.trocar_poltrona(%L, %L)', (select id from public.passagens where nome = 'Ana' limit 1), 'e4100000-0000-0000-0000-000000000004'), 'P0001', 'Passagem não encontrada.', 'nem mexe em venda de outro');

-- Outro organizador
reset role; set local role authenticated;
set local "request.jwt.claims" = '{"sub": "e0000000-0000-0000-0000-00000000000b", "role": "authenticated"}';
select is((select (select count(*) from public.pacotes) + (select count(*) from public.caravanas) + (select count(*) from public.despesas) + (select count(*) from public.passageiros))::int, 0, 'B não vê pacotes, caravanas, despesas nem inscritos de A');
select throws_ok($$select public.criar_pedido_evento(pg_temp.venda(pg_temp.viagens(), jsonb_build_array(pg_temp.pessoa('X', '999'))))$$, 'P0001', 'Viagem não encontrada.', 'B não vende viagem de A');
select throws_ok(format('select public.receber_pedido(%L, %L)', (select v->>'codigo' from t where chave = 'p1'), 'PIX'), 'P0001', 'Pedido não encontrado.', 'B não recebe pedido de A');
select throws_ok(format($$insert into public.despesas (viagem_id, descricao, valor) values (%L, 'Invasão', 1)$$, (select v->>'ida' from t where chave = 'viagens')), '42501', null, 'B não lança despesa em viagem de A');
select throws_ok($$insert into public.pacotes (empresa_id, nome, valor) values ('e1000000-0000-0000-0000-00000000000a', 'Falso', 1)$$, '42501', null, 'B não cria pacote para A');
select throws_ok('select * from public.resumo_plataforma()', '42501', null, 'cliente não chama o resumo da plataforma');

reset role;
set local role anon;
set local "request.jwt.claims" = '{"role": "anon"}';
select throws_ok($$select public.criar_pedido_evento('{}')$$, '42501', null, 'visitante não chama a venda');

select throws_ok('select * from public.resumo_plataforma()', '42501', null, 'visitante não chama o resumo da plataforma');
reset role;
select is((select vendido from public.resumo_plataforma() where empresa_id = 'e1000000-0000-0000-0000-00000000000a'),
  (select sum(valor + taxa_embarque) from public.passagens where empresa_id = 'e1000000-0000-0000-0000-00000000000a' and status in ('EMITIDA', 'EMBARCADA', 'NAO_COMPARECEU')), 'resumo soma só as passagens pagas do cliente');

select * from finish();
rollback;
