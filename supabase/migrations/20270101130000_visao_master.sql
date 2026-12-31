-- Visão master: números de cada cliente para o dono da plataforma. Só o servidor chama, depois de conferir quem é.
-- Só totais: nenhum nome, documento ou pedido de passageiro sai daqui.
create function public.resumo_plataforma()
returns table (empresa_id uuid, lanchas bigint, viagens bigint, proxima_saida timestamptz, passagens bigint, vendido numeric, ultima_venda timestamptz)
language sql stable security definer set search_path to '' as $$
  select e.id,
    (select count(*) from public.embarcacoes b where b.empresa_id = e.id),
    (select count(*) from public.viagens v where v.empresa_id = e.id and v.status <> 'CANCELADA'),
    (select min(v.partida) from public.viagens v where v.empresa_id = e.id and v.partida > now() and v.status <> 'CANCELADA'),
    coalesce(p.quantidade, 0), coalesce(p.valor, 0), p.ultima
  from public.empresas e
  left join (
    select x.empresa_id, count(*) as quantidade, sum(x.valor + x.taxa_embarque) as valor, max(x.created_at) as ultima
    from public.passagens x where x.status in ('EMITIDA', 'EMBARCADA', 'NAO_COMPARECEU') group by x.empresa_id
  ) p on p.empresa_id = e.id;
$$;
revoke all on function public.resumo_plataforma() from public, anon, authenticated;
grant execute on function public.resumo_plataforma() to service_role;
