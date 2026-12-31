-- Com ida e volta no mesmo pedido, o QR Code da volta podia ser aceito por engano na ida. Agora só embarca nas 12 horas
-- antes da saída, ou quando a equipe clicou em "Abrir embarque" naquela viagem.
CREATE OR REPLACE FUNCTION public.validar_embarque(qr_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_pas record;
  v_agora timestamptz;
  v_linha_nome text;
  v_assento_codigo text;
  v_origem_cidade text;
  v_origem_porto text;
  v_destino_cidade text;
  v_destino_porto text;
  v_empresa_solicitante uuid;
begin
  -- 1. Validação de papéis de acesso
  if not (select private.tem_papel('CONFERENTE'::public.papel_usuario, 'GERENTE'::public.papel_usuario, 'ADMIN'::public.papel_usuario)) then
    raise exception using errcode = 'P0001', message = 'Acesso não autorizado para validação de embarque.';
  end if;

  if validar_embarque.qr_token is null or length(trim(validar_embarque.qr_token)) = 0 then
    raise exception using errcode = 'P0001', message = 'Token QR do bilhete é obrigatório.';
  end if;

  -- 2. Localização do bilhete e dados da viagem associada
  select pas.*,
         v.linha_id,
         v.embarcacao_id,
         v.partida as viagem_partida,
         v.status as viagem_status,
         v.empresa_id as viagem_empresa_id
  into v_pas
  from public.passagens pas
  join public.viagens v on v.id = pas.viagem_id
  where upper(trim(pas.qr_token)) = upper(trim(validar_embarque.qr_token))
  for update of pas;

  if not found then
    raise exception using errcode = 'P0001', message = 'Bilhete não encontrado.';
  end if;

  v_empresa_solicitante := (select private.empresa_atual());
  if v_empresa_solicitante is not null and v_pas.viagem_empresa_id <> v_empresa_solicitante then
    raise exception using errcode = 'P0001', message = 'Bilhete pertence a outra empresa.';
  end if;

  -- 3. Validação do status do bilhete
  if v_pas.status = 'CANCELADA' then
    raise exception using errcode = 'P0001', message = 'Bilhete cancelado. Embarque não permitido.';
  end if;

  if v_pas.status = 'RESERVADA' then
    raise exception using errcode = 'P0001', message = 'Bilhete com pagamento pendente. Embarque não permitido.';
  end if;

  if v_pas.status = 'EMBARCADA' then
    raise exception using errcode = 'P0001',
      message = 'Bilhete já utilizado. Embarque realizado em ' ||
                to_char(v_pas.embarcado_em at time zone 'America/Manaus', 'DD/MM/YYYY às HH24:MI') || '.';
  end if;

  if v_pas.viagem_status = 'CANCELADA' then
    raise exception using errcode = 'P0001', message = 'A viagem associada a este bilhete foi cancelada.';
  end if;

  if v_pas.viagem_status = 'CONCLUIDA' then
    raise exception using errcode = 'P0001', message = 'A viagem associada a este bilhete já foi concluída.';
  end if;

  if v_pas.viagem_status = 'PROGRAMADA' and v_pas.viagem_partida > now() + interval '12 hours' then
    raise exception using errcode = 'P0001',
      message = 'Este bilhete é da viagem de ' || to_char(v_pas.viagem_partida at time zone 'America/Manaus', 'DD/MM "às" HH24:MI') || '. Confira se não é o da volta.';
  end if;

  if v_pas.status <> 'EMITIDA' then
    raise exception using errcode = 'P0001', message = 'Status do bilhete inválido para embarque: ' || v_pas.status::text || '.';
  end if;

  -- 4. Atualização de status e carimbo de validação
  v_agora := now();
  update public.passagens
  set status = 'EMBARCADA',
      embarcado_em = v_agora,
      validado_por_id = (select auth.uid()),
      updated_at = v_agora
  where passagens.id = v_pas.id;

  -- 5. Recuperação dos dados legíveis para o terminal do conferente
  select l.nome into v_linha_nome
  from public.linhas l
  where l.id = v_pas.linha_id;

  select a.codigo into v_assento_codigo
  from public.assentos a
  where a.id = v_pas.assento_id;

  select c.nome, p.nome
  into v_origem_cidade, v_origem_porto
  from public.paradas_linha pl
  join public.portos p on p.id = pl.porto_id
  join public.cidades c on c.id = p.cidade_id
  where pl.linha_id = v_pas.linha_id and pl.ordem = v_pas.origem_ordem;

  select c.nome, p.nome
  into v_destino_cidade, v_destino_porto
  from public.paradas_linha pl
  join public.portos p on p.id = pl.porto_id
  join public.cidades c on c.id = p.cidade_id
  where pl.linha_id = v_pas.linha_id and pl.ordem = v_pas.destino_ordem;

  return jsonb_build_object(
    'ok', true,
    'passagem_id', v_pas.id,
    'status', 'EMBARCADA',
    'embarcado_em', v_agora,
    'embarcado_em_manaus', to_char(v_agora at time zone 'America/Manaus', 'DD/MM/YYYY HH24:MI'),
    'passageiro', jsonb_build_object(
      'nome', v_pas.nome,
      'documento', v_pas.documento,
      'tipo', v_pas.tipo
    ),
    'assento', coalesce(v_assento_codigo, 'Livre'),
    'linha', v_linha_nome,
    'partida', v_pas.viagem_partida,
    'trecho', jsonb_build_object(
      'origem_ordem', v_pas.origem_ordem,
      'origem_cidade', v_origem_cidade,
      'origem_porto', v_origem_porto,
      'destino_ordem', v_pas.destino_ordem,
      'destino_cidade', v_destino_cidade,
      'destino_porto', v_destino_porto
    )
  );
end;
$function$;
