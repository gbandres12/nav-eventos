-- Descrição que sai no bilhete (a "observacao" continua sendo anotação interna da equipe)
alter table public.embarcacoes add column descricao text check (length(descricao) <= 120);
comment on column public.embarcacoes.descricao is 'Impressa no bilhete. Ex.: Lancha expressa azul e branca, com ar-condicionado';
