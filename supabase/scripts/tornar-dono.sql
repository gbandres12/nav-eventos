-- Transforma um usuário já criado no Supabase (Authentication > Users > Add user) no dono da plataforma.
-- Troque os três valores marcados. Não mexe em nada se o banco já tiver um dono ou se o e-mail não existir.
do $$
declare
  v_email text := 'EMAIL_DE_LOGIN';
  v_nome text := 'SEU NOME';
  v_plataforma text := 'NOME DA PLATAFORMA';
  v_id uuid;
  v_empresa uuid;
begin
  if exists (select 1 from public.perfis where dono_plataforma) then
    raise exception 'Este banco já tem um dono da plataforma.';
  end if;
  select id into v_id from auth.users where lower(email) = lower(trim(v_email));
  if v_id is null then
    raise exception 'Crie antes o usuário % em Authentication > Users.', v_email;
  end if;
  insert into public.empresas (nome_fantasia, razao_social, email, telefone, setores)
  values (v_plataforma, v_plataforma, lower(trim(v_email)), '',
    array['VENDAS','EMBARQUE','VIAGENS','EMBARCACOES','GRUPOS','DESPESAS','RELATORIOS'])
  returning id into v_empresa;
  insert into public.perfis (id, empresa_id, nome, papel, ativo, dono_plataforma)
  values (v_id, v_empresa, v_nome, 'ADMIN', true, true);
end $$;
