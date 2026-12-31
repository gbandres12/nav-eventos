-- Projetos novos do Supabase não concedem acesso automático às tabelas do schema public.
-- Aqui as permissões ficam explícitas e mínimas, iguais em qualquer ambiente:
--   * service_role (servidor): tudo;
--   * authenticated: leitura (filtrada pelo RLS) e só as escritas que têm política;
--   * anon: só o que tem política para anon.
-- Tabela nova precisa trazer os próprios GRANTs na migration que a cria.

do $$
declare
  t record;
  p record;
begin
  for t in
    select c.oid::regclass as tab, c.relname from pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind = 'r'
  loop
    execute format('grant all on %s to service_role', t.tab);
    -- Estas já têm permissões por coluna definidas em migrations anteriores.
    continue when t.relname in ('empresas', 'perfis', 'agencias_parceiras', 'limites_requisicao');

    execute format('revoke all on %s from anon, authenticated', t.tab);
    execute format('grant select on %s to authenticated', t.tab);
    for p in
      select distinct r.papel, lower(c.cmd) as cmd
      from pg_policies pol
      cross join unnest(pol.roles) as r(papel)
      cross join unnest(case when pol.cmd = 'ALL' then array['SELECT', 'INSERT', 'UPDATE', 'DELETE'] else array[pol.cmd] end) as c(cmd)
      where pol.schemaname = 'public' and pol.tablename = t.relname and r.papel in ('anon', 'authenticated')
    loop
      execute format('grant %s on %s to %I', p.cmd, t.tab, p.papel);
    end loop;
  end loop;
end $$;

revoke all on public.perfis from anon;
revoke references, trigger on public.perfis, public.empresas from anon, authenticated;
grant select on public.perfis, public.empresas to authenticated;

revoke all on public.empresa_publica from anon, authenticated;
grant select on public.empresa_publica to anon, authenticated, service_role;

-- Os códigos e números são gerados dentro das funções; ninguém precisa mexer nas sequências direto.
revoke all on all sequences in schema public from anon, authenticated;
grant all on all sequences in schema public to service_role;

-- Funções do sistema (as das extensões ficam de fora).
do $$
declare
  f regprocedure;
begin
  for f in
    select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  loop
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
