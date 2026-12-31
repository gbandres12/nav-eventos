import "server-only";
import { createClient } from "../supabase/server";
import { embarcacoes as listarEmbarcacoes, linhas as listarLinhas } from "./catalogo";
import { mapViagem } from "./map";
import { taxaEmbarqueTrecho } from "./precos";
import { acrescimosEmbarcacao, lugaresLivres, paradaInfo, tarifaViagem } from "./utils";
import { assentosOcupados } from "./viagens";
import type { Assento, MetodoPagamento, TipoPassageiro } from "../types";

// Tudo do evento que não existia na venda por linha: pedido com ida e volta, pacotes, caravanas, inscrição do
// passageiro, despesas e resultado. Lê e grava com a sessão da pessoa: a RLS separa os clientes.

type Resultado<T = object> = ({ ok: true } & T) | { ok: false; erro: string };
const falha = (erro: string) => ({ ok: false as const, erro });
const semPermissao = falha("Seu perfil não pode alterar isto.");

// ─── Viagens à venda ───────────────────────────────────────────

export type ViagemVenda = {
  id: string;
  idaId?: string;
  nome: string;
  local: string;
  partida: string;
  lancha: string;
  preco: number;
  taxa: number;
  livres: number;
  assentoLivre: boolean;
  colunas: number;
  assentos: Assento[];
  ocupados: string[];
  acrescimos: Record<string, number>; // só as poltronas que custam mais
};

export async function viagensParaVenda(): Promise<ViagemVenda[]> {
  const supabase = await createClient();
  const [{ data }, linhas, lanchas] = await Promise.all([
    supabase.from("viagens").select("*").in("status", ["PROGRAMADA", "EMBARQUE"]).eq("vendas_abertas", true).gt("partida", new Date().toISOString()).order("partida").limit(60),
    listarLinhas(),
    listarEmbarcacoes(),
  ]);
  const lista = await Promise.all(
    (data ?? []).map(async (row): Promise<ViagemVenda | null> => {
      const v = mapViagem(row);
      const l = linhas.find((x) => x.id === v.linhaId);
      const e = lanchas.find((x) => x.id === v.embarcacaoId);
      if (!l || !e || l.paradas.length < 2) return null;
      const fim = l.paradas.length - 1;
      const origem = await paradaInfo(l.id, 0);
      const [preco, taxa, livres, ocupados, acr] = await Promise.all([
        tarifaViagem(v, 0, fim),
        taxaEmbarqueTrecho(l.id, 0, fim, origem.porto.taxaEmbarque),
        lugaresLivres(v, 0, fim),
        assentosOcupados(v.id, 0, fim),
        acrescimosEmbarcacao(e.id),
      ]);
      return {
        id: v.id, idaId: v.idaId, nome: l.nome, local: origem.porto.nome, partida: v.partida, lancha: e.nome, preco, taxa, livres,
        assentoLivre: !!e.assentoLivre, colunas: e.colunasMapa, assentos: e.assentos, ocupados: [...ocupados],
        acrescimos: Object.fromEntries(Object.entries(acr).filter(([, x]) => x > 0)),
      };
    }),
  );
  return lista.filter((x): x is ViagemVenda => !!x);
}

// ─── Pedido ────────────────────────────────────────────────────

export type VendaEvento = {
  viagens: string[]; // 1 ou 2: ida e/ou volta
  pacoteId?: string;
  caravanaId?: string;
  comprador: { nome: string; telefone: string; email: string; documento: string };
  metodo: MetodoPagamento;
  pago: boolean;
  desconto: number; // R$
  passageiros: { nome: string; documento: string; telefone: string; nascimento: string; tipo: TipoPassageiro; assentos: (string | null)[] }[];
};

export async function criarPedidoEvento(d: VendaEvento): Promise<Resultado<{ codigo: string }>> {
  const { data, error } = await (await createClient()).rpc("criar_pedido_evento", {
    payload: {
      viagens: d.viagens,
      pacote_id: d.pacoteId || null,
      caravana_id: d.caravanaId || null,
      comprador: d.comprador,
      metodo: d.metodo,
      pago: d.pago,
      ...(d.desconto > 0 ? { desconto_livre: { tipo: "VALOR", valor: d.desconto } } : {}),
      passageiros: d.passageiros,
    },
  });
  return error ? falha(error.message) : { ok: true, codigo: (data as { codigo: string }).codigo };
}

export async function receberPedido(codigo: string, metodo: string): Promise<Resultado> {
  const { error } = await (await createClient()).rpc("receber_pedido", { p_codigo: codigo, p_metodo: metodo });
  return error ? falha(error.message) : { ok: true };
}

export async function trocarPoltrona(passagemId: string, assentoId: string): Promise<Resultado<{ assento: string }>> {
  const { data, error } = await (await createClient()).rpc("trocar_poltrona", { p_passagem_id: passagemId, p_assento_id: assentoId });
  return error ? falha(error.message) : { ok: true, assento: (data as { assento: string }).assento };
}

// ─── Pacotes ───────────────────────────────────────────────────

export type Pacote = { id: string; nome: string; descricao: string; valor: number; trechos: number; ativo: boolean };

export async function pacotes(soAtivos = false): Promise<Pacote[]> {
  let q = (await createClient()).from("pacotes").select("id, nome, descricao, valor, trechos, ativo").order("nome");
  if (soAtivos) q = q.eq("ativo", true);
  return ((await q).data ?? []).map((p) => ({ ...p, valor: Number(p.valor) }));
}

export async function salvarPacote(d: Omit<Pacote, "id"> & { id?: string }): Promise<Resultado> {
  if (d.nome.length < 2) return falha("Informe o nome do pacote.");
  if (!(d.valor >= 0 && d.valor < 100_000)) return falha("Informe o preço por pessoa.");
  const { id, ...campos } = d;
  const t = (await createClient()).from("pacotes");
  const { data, error } = await (id ? t.update(campos).eq("id", id) : t.insert(campos)).select("id");
  if (error) return error.code === "42501" ? semPermissao : falha(error.message);
  return data.length ? { ok: true } : semPermissao;
}

// ─── Caravanas ─────────────────────────────────────────────────

export type Caravana = {
  id: string; nome: string; responsavelNome: string; responsavelDocumento: string; responsavelTelefone: string;
  pagamento: "GRUPO" | "INDIVIDUAL"; observacao: string; ativa: boolean;
};

const mapCaravana = (c: { id: string; nome: string; responsavel_nome: string; responsavel_documento: string | null; responsavel_telefone: string | null; pagamento: string; observacao: string | null; ativa: boolean }): Caravana => ({
  id: c.id, nome: c.nome, responsavelNome: c.responsavel_nome, responsavelDocumento: c.responsavel_documento ?? "", responsavelTelefone: c.responsavel_telefone ?? "",
  pagamento: c.pagamento === "INDIVIDUAL" ? "INDIVIDUAL" : "GRUPO", observacao: c.observacao ?? "", ativa: c.ativa,
});

export async function caravanas(soAtivas = false): Promise<Caravana[]> {
  let q = (await createClient()).from("caravanas").select("*").order("nome");
  if (soAtivas) q = q.eq("ativa", true);
  return ((await q).data ?? []).map(mapCaravana);
}

export async function salvarCaravana(d: Omit<Caravana, "id"> & { id?: string }): Promise<Resultado<{ id: string }>> {
  if (d.nome.length < 2) return falha("Informe o nome da caravana.");
  if (d.responsavelNome.length < 2) return falha("Informe o nome do responsável.");
  const campos = {
    nome: d.nome, responsavel_nome: d.responsavelNome, responsavel_documento: d.responsavelDocumento || null, responsavel_telefone: d.responsavelTelefone || null,
    pagamento: d.pagamento, observacao: d.observacao || null, ativa: d.ativa,
  };
  const t = (await createClient()).from("caravanas");
  const { data, error } = await (d.id ? t.update(campos).eq("id", d.id) : t.insert(campos)).select("id");
  if (error) return error.code === "42501" ? semPermissao : falha(error.message);
  return data.length ? { ok: true, id: data[0].id } : semPermissao;
}

/** Caravana com os pedidos e passageiros dela */
export async function caravanaDetalhe(id: string) {
  const supabase = await createClient();
  const [{ data: c }, { data: ps }] = await Promise.all([
    supabase.from("caravanas").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("pedidos")
      .select("id, codigo, status, comprador_nome, total, created_at, passagens(id, nome, documento, status, viagem:viagens(partida, linha:linhas(nome)), assento:assentos(codigo))")
      .eq("caravana_id", id)
      .in("status", ["PAGO", "AGUARDANDO_PAGAMENTO"])
      .order("created_at"),
  ]);
  if (!c) return null;
  type P = { id: string; codigo: string; status: "PAGO" | "AGUARDANDO_PAGAMENTO"; comprador_nome: string; total: number; passagens: { id: string; nome: string; documento: string; status: string; viagem: { partida: string; linha: { nome: string } } | null; assento: { codigo: string } | null }[] };
  return { ...mapCaravana(c), pedidos: ((ps ?? []) as unknown as P[]).map((p) => ({ ...p, total: Number(p.total), passagens: p.passagens.filter((x) => x.status !== "CANCELADA") })) };
}

// ─── Inscrição do passageiro ───────────────────────────────────

export type Inscrito = { id: string; nome: string; documento: string; telefone: string; nascimento: string; observacao: string };
export type InscritoComViagens = Inscrito & { passagens: { id: string; pedido: string; pago: boolean; viagem: string; partida: string; poltrona: string }[] };

const POR_PAGINA = 50;
const limparBusca = (b: string) => b.trim().replace(/[,()%*\\"]/g, " ").trim();

function mapInscrito(p: { id: string; nome: string; documento_original: string; telefone: string | null; nascimento: string | null; observacao: string | null }): Inscrito {
  return { id: p.id, nome: p.nome, documento: p.documento_original, telefone: p.telefone ?? "", nascimento: p.nascimento ?? "", observacao: p.observacao ?? "" };
}

/** Sugestões na hora da venda, pelo nome ou documento */
export async function buscarInscritos(busca: string): Promise<Inscrito[]> {
  const b = limparBusca(busca);
  if (b.length < 3) return [];
  const doc = b.replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  const { data } = await (await createClient())
    .from("passageiros").select("id, nome, documento_original, telefone, nascimento, observacao")
    .or(`nome.ilike.%${b}%,documento.ilike.${doc}%`).order("nome").limit(6);
  return (data ?? []).map(mapInscrito);
}

export async function inscrito(id: string): Promise<Inscrito | null> {
  const { data } = await (await createClient()).from("passageiros").select("id, nome, documento_original, telefone, nascimento, observacao").eq("id", id).maybeSingle();
  return data ? mapInscrito(data) : null;
}

export async function inscritos(busca: string, pagina: number): Promise<{ lista: InscritoComViagens[]; total: number; paginas: number }> {
  const b = limparBusca(busca);
  let q = (await createClient())
    .from("passageiros")
    .select("id, nome, documento_original, telefone, nascimento, observacao, passagens(id, status, pedido:pedidos(codigo, status), viagem:viagens(partida, linha:linhas(nome)), assento:assentos(codigo))", { count: "exact" });
  if (b) {
    const doc = b.replace(/[^0-9A-Za-z]/g, "").toUpperCase();
    q = q.or(`nome.ilike.%${b}%${doc ? `,documento.ilike.${doc}%` : ""}`);
  }
  const { data, count } = await q.order("nome").range((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA - 1);
  type Row = Parameters<typeof mapInscrito>[0] & {
    passagens: { id: string; status: string; pedido: { codigo: string; status: string } | null; viagem: { partida: string; linha: { nome: string } } | null; assento: { codigo: string } | null }[];
  };
  return {
    total: count ?? 0,
    paginas: Math.max(1, Math.ceil((count ?? 0) / POR_PAGINA)),
    lista: ((data ?? []) as unknown as Row[]).map((p) => ({
      ...mapInscrito(p),
      passagens: p.passagens
        .filter((x) => x.status !== "CANCELADA" && x.pedido && x.viagem)
        .map((x) => ({ id: x.id, pedido: x.pedido!.codigo, pago: x.pedido!.status === "PAGO", viagem: x.viagem!.linha.nome, partida: x.viagem!.partida, poltrona: x.assento?.codigo ?? "" }))
        .sort((a, z) => a.partida.localeCompare(z.partida)),
    })),
  };
}

export async function salvarInscrito(d: Omit<Inscrito, "id"> & { id?: string }): Promise<Resultado> {
  const documento = d.documento.replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  if (d.nome.length < 2) return falha("Informe o nome do passageiro.");
  if (documento.length < 3) return falha("Informe o CPF ou RG do passageiro.");
  if (d.nascimento && !/^(19|20)\d{2}-\d{2}-\d{2}$/.test(d.nascimento)) return falha("Data de nascimento inválida.");
  const campos = { nome: d.nome, documento, documento_original: d.documento, telefone: d.telefone || null, nascimento: d.nascimento || null, observacao: d.observacao || null };
  const t = (await createClient()).from("passageiros");
  const { data, error } = await (d.id ? t.update(campos).eq("id", d.id) : t.insert(campos)).select("id");
  if (error) return falha(error.code === "23505" ? "Já existe uma inscrição com este documento." : error.code === "42501" ? semPermissao.erro : error.message);
  return data.length ? { ok: true } : semPermissao;
}

// ─── Despesas e resultado ──────────────────────────────────────

export type Despesa = { id: string; viagemId: string; descricao: string; categoria: string; fornecedor: string; valor: number; data: string };

export async function despesas(): Promise<Despesa[]> {
  const { data } = await (await createClient())
    .from("despesas").select("id, viagem_id, descricao, categoria, fornecedor, valor, data").order("data", { ascending: false }).order("created_at", { ascending: false }).limit(1000);
  return (data ?? []).map((d) => ({ id: d.id, viagemId: d.viagem_id ?? "", descricao: d.descricao, categoria: d.categoria, fornecedor: d.fornecedor ?? "", valor: Number(d.valor), data: d.data }));
}

export async function salvarDespesa(d: Omit<Despesa, "id"> & { id?: string }): Promise<Resultado> {
  if (d.descricao.length < 2) return falha("Informe com o que foi o gasto.");
  if (!(d.valor > 0 && d.valor < 10_000_000)) return falha("Informe o valor da despesa.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.data)) return falha("Informe a data.");
  const campos = { viagem_id: d.viagemId || null, descricao: d.descricao, categoria: d.categoria, fornecedor: d.fornecedor || null, valor: Math.round(d.valor * 100) / 100, data: d.data };
  const t = (await createClient()).from("despesas");
  const { data, error } = await (d.id ? t.update(campos).eq("id", d.id) : t.insert(campos)).select("id");
  if (error) return error.code === "42501" ? semPermissao : falha(error.message);
  return data.length ? { ok: true } : semPermissao;
}

export async function apagarDespesa(id: string): Promise<Resultado> {
  const { data, error } = await (await createClient()).from("despesas").delete().eq("id", id).select("id");
  if (error) return falha(error.message);
  return data.length ? { ok: true } : semPermissao;
}

export type ResultadoViagem = { id: string; nome: string; partida: string; status: string; lancha: string; vendido: number; aReceber: number; passageiros: number; despesas: number };

export async function resultadoEvento() {
  const { data, error } = await (await createClient()).rpc("resultado_evento");
  if (error) throw new Error(`Não foi possível calcular o resultado: ${error.message}`);
  const r = (data ?? { multas: 0, despesas_gerais: 0, viagens: [] }) as { multas: number; despesas_gerais: number; viagens: (Omit<ResultadoViagem, "aReceber"> & { a_receber: number })[] };
  const viagens: ResultadoViagem[] = r.viagens.map(({ a_receber, ...v }) => ({ ...v, vendido: Number(v.vendido), aReceber: Number(a_receber), despesas: Number(v.despesas) }));
  const soma = (k: "vendido" | "aReceber" | "despesas") => viagens.reduce((s, v) => s + v[k], 0);
  const multas = Number(r.multas);
  const gerais = Number(r.despesas_gerais);
  const vendido = soma("vendido");
  const gasto = soma("despesas") + gerais;
  return { viagens, multas, gerais, vendido, aReceber: soma("aReceber"), gasto, resultado: vendido + multas - gasto };
}

// ─── Pedido no painel ──────────────────────────────────────────

export type MapaTroca = { colunas: number; assentos: Assento[]; ocupados: string[] };

/** Documento completo e poltrona de cada passagem do pedido, e o mapa de cada viagem para a troca. Só a equipe lê (RLS). */
export async function poltronasDoPedido(pedidoId: string) {
  const [{ data }, lanchas] = await Promise.all([
    (await createClient()).from("passagens").select("id, documento, assento_id, viagem:viagens(id, status, embarcacao_id, linha:linhas(paradas_linha(ordem)))").eq("pedido_id", pedidoId),
    listarEmbarcacoes(),
  ]);
  type Row = { id: string; documento: string; assento_id: string | null; viagem: { id: string; status: string; embarcacao_id: string; linha: { paradas_linha: { ordem: number }[] } } | null };
  const passagens: Record<string, { documento: string; assentoId: string; viagemId: string; aberta: boolean }> = {};
  const mapas: Record<string, MapaTroca> = {};
  for (const p of (data ?? []) as unknown as Row[]) {
    if (!p.viagem) continue;
    const { id, status, embarcacao_id, linha } = p.viagem;
    passagens[p.id] = { documento: p.documento, assentoId: p.assento_id ?? "", viagemId: id, aberta: status === "PROGRAMADA" || status === "EMBARQUE" };
    const e = lanchas.find((x) => x.id === embarcacao_id);
    if (mapas[id] || !e || e.assentoLivre) continue;
    const fim = Math.max(1, ...linha.paradas_linha.map((x) => x.ordem));
    mapas[id] = { colunas: e.colunasMapa, assentos: e.assentos, ocupados: [...(await assentosOcupados(id, 0, fim))] };
  }
  return { passagens, mapas };
}

/** O que já foi feito, para o roteiro de primeiros passos do painel */
export async function primeirosPassos() {
  const supabase = await createClient();
  const contar = async (t: "embarcacoes" | "viagens" | "pedidos") => ((await supabase.from(t).select("id", { count: "exact", head: true })).count ?? 0) > 0;
  const [lancha, viagem, venda] = await Promise.all([contar("embarcacoes"), contar("viagens"), contar("pedidos")]);
  return { lancha, viagem, venda };
}
