# Nav Eventos

Sistema para organizadores de evento venderem passagens de lancha: ida, volta ou ida e volta, com mapa de poltronas,
recibo e bilhete em PDF, embarque por QR Code, despesas e resultado. Cada cliente tem sua marca e só vê os próprios dados.

"Nav Eventos" é um nome provisório: troque em `NEXT_PUBLIC_PLATAFORMA_NOME`.

## Caminho do organizador

1. O dono da plataforma cria o cliente em **Plataforma > Clientes** (logo, emissor, setores) e envia o link de acesso.
2. O cliente entra, confere sua marca, cadastra a lancha e cria a ida e a volta de uma vez.
3. Vende em **Vender passagens** (poltrona por viagem, pacote, caravana, pago agora ou depois).
4. No dia, clica em **Abrir embarque** na viagem e lê o QR Code de cada bilhete.
5. Lança os gastos em **Despesas e resultado**.

## Rodar no computador

```bash
npm install
npx supabase start -x realtime,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor
cp .env.local.example .env.local   # preencha com as chaves que o comando acima mostra
npx tsx --env-file=.env.local scripts/criar-dono.ts --email voce@exemplo.com --nome "Seu nome" --empresa "Plataforma" --site http://localhost:3000 --confirmar
npm run dev
```

`npx supabase test db` roda os testes do banco (venda, poltronas e separação entre clientes).

## Onde fica cada coisa

```
supabase/migrations/      banco: tabelas, permissões (RLS) e funções de venda
supabase/tests/           testes do banco
src/lib/setores.ts        o que cada cliente contrata; o pacote "Evento" esconde o que não usa
src/lib/plataforma.ts     nome da plataforma
src/lib/data/eventos.ts   pedido de evento, pacotes, caravanas, inscrição, despesas
src/lib/recibo-pdf.ts     recibo e bilhetes em PDF
src/app/admin/            painel
```

O site público de vendas herdado continua no código, desligado. `SITE_PUBLICO=true` o religa.
`docs/banco-de-dados.md` e `prisma/` descrevem a base herdada, sem as tabelas de evento.
