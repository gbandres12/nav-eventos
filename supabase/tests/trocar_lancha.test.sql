-- Troca de lancha: mantém poltrona de mesmo código, remaneja o resto, respeita lotação, agenda e separação entre empresas.
begin;
create extension if not exists pgtap;
select plan(15);

insert into auth.users (id, email, aud, role) values
  ('f0000000-0000-0000-0000-00000000000a', 'tl_a@teste.com', 'authenticated', 'authenticated'),
  ('f0000000-0000-0000-0000-00000000000b', 'tl_b@teste.com', 'authenticated', 'authenticated'),
  ('f0000000-0000-0000-0000-00000000000c', 'tl_c@teste.com', 'authenticated', 'authenticated');
insert into public.empresas (id, razao_social, nome_fantasia, email, telefone) values
  ('f1000000-0000-0000-0000-00000000000a', 'A', 'A', 'a@a.com', '1'), ('f1000000-0000-0000-0000-00000000000b', 'B', 'B', 'b@b.com', '2');
insert into public.perfis (id, empresa_id, nome, papel, ativo) values
  ('f0000000-0000-0000-0000-00000000000a', 'f1000000-0000-0000-0000-00000000000a', 'Admin A', 'ADMIN', true),
  ('f0000000-0000-0000-0000-00000000000b', 'f1000000-0000-0000-0000-00000000000b', 'Admin B', 'ADMIN', true),
  ('f0000000-0000-0000-0000-00000000000c', 'f1000000-0000-0000-0000-00000000000a', 'Gerente A', 'GERENTE', true);
insert into public.embarcacoes (id, empresa_id, nome, capacidade_passageiros, colunas_mapa, assento_livre, status)
select ('f4000000-0000-0000-0000-00000000000' || n)::uuid, ('f1000000-0000-0000-0000-00000000000' || emp)::uuid, 'L' || n, cap, 4, livre, st::public.status_embarcacao
from (values (1, 'a', 10, false, 'ATIVA'), (2, 'a', 10, false, 'ATIVA'), (3, 'a', 2, false, 'ATIVA'), (4, 'a', 10, true, 'ATIVA'), (5, 'a', 10, false, 'MANUTENCAO'), (6, 'b', 10, false, 'ATIVA')) x(n, emp, cap, livre, st);
-- Lancha 1: 1A 1B 1C 1D. Lancha 2: 1A 2A 2B (sem 1B 1C 1D). Lancha 3: só lotação 2.
insert into public.assentos (embarcacao_id, codigo, fileira, coluna)
select ('f4000000-0000-0000-0000-00000000000' || l)::uuid, c, left(c, 1)::int, ascii(right(c, 1)) - 64
from (values (1, '1A'), (1, '1B'), (1, '1C'), (1, '1D'), (2, '1A'), (2, '2A'), (2, '2B'), (3, '1A'), (3, '1B')) x(l, c);

create temp table t (chave text primary key, v jsonb) on commit drop;
grant all on t to authenticated;
create function pg_temp.id(c text) returns uuid language sql as $$ select (v #>> '{}')::uuid from t where chave = c $$;
create function pg_temp.poltronas() returns text language sql security definer as $$
  select string_agg(p.nome || ':' || coalesce(a.codigo, '-'), ' ' order by p.nome) from public.passagens p left join public.assentos a on a.id = p.assento_id where p.viagem_id = (select (v #>> '{}')::uuid from t where chave = 'ida') $$;
create function pg_temp.lancha(n int) returns uuid language sql as $$ select ('f4000000-0000-0000-0000-00000000000' || n)::uuid $$;
create function pg_temp.criar(l int, d int) returns jsonb language sql as $$
  select public.criar_viagens_evento(jsonb_build_object('embarcacao_id', pg_temp.lancha(l), 'duracao_min', 480,
    'origem', jsonb_build_object('cidade', 'Manaus', 'uf', 'AM', 'local', 'P1'), 'destino', jsonb_build_object('cidade', 'Parintins', 'uf', 'AM', 'local', 'P2'),
    'ida', jsonb_build_object('partida', date_trunc('hour', now()) + d * interval '1 day', 'valor', 100))) $$;

set local role authenticated;
set local "request.jwt.claims" = '{"sub": "f0000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
insert into t select 'ida', pg_temp.criar(1, 10)->'ida';
insert into t select 'venda', public.criar_pedido_evento(jsonb_build_object('viagens', jsonb_build_array(pg_temp.id('ida')), 'metodo', 'PIX', 'pago', true, 'comprador', jsonb_build_object('nome', 'Maria'),
  'passageiros', (select jsonb_agg(jsonb_build_object('nome', n, 'documento', '123' || n, 'tipo', tp, 'assentos', jsonb_build_array((select id from public.assentos where embarcacao_id = pg_temp.lancha(1) and codigo = c))))
    from (values ('Ana', '1A', 'INTEIRA'), ('Bia', '1B', 'INTEIRA'), ('Caio', '1D', 'INTEIRA'), ('Colo', null, 'COLO')) x(n, c, tp))));
select is(pg_temp.poltronas(), 'Ana:1A Bia:1B Caio:1D Colo:-', 'venda de partida');

select throws_ok(format('select public.trocar_lancha_viagem(%L, %L)', pg_temp.id('ida'), pg_temp.lancha(3)), 'P0001', 'Não cabe: há 4 passageiros e a lotação da L3 é 2.', 'respeita a lotação');
select throws_ok(format('select public.trocar_lancha_viagem(%L, %L)', pg_temp.id('ida'), pg_temp.lancha(5)), 'P0001', 'Escolha uma lancha ativa.', 'recusa lancha em manutenção');
select throws_ok(format('select public.trocar_lancha_viagem(%L, %L)', pg_temp.id('ida'), pg_temp.lancha(6)), 'P0001', 'Escolha uma lancha ativa.', 'recusa lancha de outra empresa');
select throws_ok(format('select public.trocar_lancha_viagem(%L, %L)', pg_temp.id('ida'), pg_temp.lancha(1)), 'P0001', 'Esta já é a lancha da viagem.', 'recusa a mesma lancha');

insert into t select 'troca', public.trocar_lancha_viagem(pg_temp.id('ida'), pg_temp.lancha(2));
select is(pg_temp.poltronas(), 'Ana:1A Bia:2A Caio:2B Colo:-', 'mesmo código fica, os outros vão para as livres');
select is((select v->'mudaram' from t where chave = 'troca'), '[{"nome":"Bia","de":"1B","para":"2A"},{"nome":"Caio","de":"1D","para":"2B"}]'::jsonb, 'informa quem mudou');
select is((select embarcacao_id from public.viagens where id = pg_temp.id('ida')), pg_temp.lancha(2), 'viagem passa para a lancha nova');
select is(cardinality(public.assentos_ocupados(pg_temp.id('ida'), 0, 1)), 3, 'a empresa vê as poltronas ocupadas');

select public.trocar_lancha_viagem(pg_temp.id('ida'), pg_temp.lancha(4));
select is(pg_temp.poltronas(), 'Ana:- Bia:- Caio:- Colo:-', 'para assento livre tira a poltrona');
select public.trocar_lancha_viagem(pg_temp.id('ida'), pg_temp.lancha(1));
select is(pg_temp.poltronas() ~ 'Ana:1[ABC] Bia:1[ABC] Caio:1[ABC] Colo:-', true, 'de assento livre para numerada dá poltrona a todos');

insert into t select 'outra', pg_temp.criar(2, 10)->'ida';
select throws_like(format('select public.trocar_lancha_viagem(%L, %L)', pg_temp.id('ida'), pg_temp.lancha(2)), 'Esta lancha já tem viagem nesse período%', 'respeita a agenda da lancha');

set local "request.jwt.claims" = '{"sub": "f0000000-0000-0000-0000-00000000000c", "role": "authenticated"}';
select throws_ok(format('select public.trocar_lancha_viagem(%L, %L)', pg_temp.id('ida'), pg_temp.lancha(4)), 'P0001', 'Só o administrador troca a lancha.', 'gerente não troca');
set local "request.jwt.claims" = '{"sub": "f0000000-0000-0000-0000-00000000000b", "role": "authenticated"}';
select throws_ok(format('select public.trocar_lancha_viagem(%L, %L)', pg_temp.id('ida'), pg_temp.lancha(6)), 'P0001', 'Viagem não encontrada.', 'outra empresa não troca');
select is(cardinality(public.assentos_ocupados(pg_temp.id('ida'), 0, 1)), 0, 'outra empresa não vê as poltronas ocupadas');
select * from finish();
rollback;
