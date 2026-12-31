"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Estado } from "./admin-actions";
import * as dados from "./data/eventos";
import { exigirPapel } from "./sessao";
import type { PapelUsuario } from "./types";

const VENDE = ["ADMIN", "GERENTE", "VENDEDOR"] as const;
const GESTAO = ["ADMIN", "GERENTE"] as const;

async function bloqueio(papeis: readonly PapelUsuario[]): Promise<{ erro: string } | null> {
  const a = await exigirPapel(...papeis);
  return a.erro !== undefined ? { erro: a.erro } : null;
}

const texto = (form: FormData, k: string) => String(form.get(k) ?? "").trim();
/** "1.234,50" ou "1234.5" */
const numero = (v: string) => (v ? Number(v.includes(",") ? v.replace(/\./g, "").replace(",", ".") : v) : NaN);

function concluir(r: { ok: true } | { ok: false; erro: string }, ok: string): Estado {
  if (!r.ok) return { erro: r.erro };
  revalidatePath("/admin", "layout");
  return { ok };
}

export async function venderEventoAction(d: dados.VendaEvento): Promise<{ erro: string }> {
  const b = await bloqueio(VENDE);
  if (b) return b;
  const r = await dados.criarPedidoEvento(d);
  if (!r.ok) return { erro: r.erro };
  revalidatePath("/admin", "layout");
  redirect(`/admin/pedidos/${r.codigo}?novo=1`);
}

export async function buscarInscritosAction(busca: string): Promise<dados.Inscrito[]> {
  return (await bloqueio(VENDE)) ? [] : dados.buscarInscritos(busca);
}

export async function receberPedidoAction(_: Estado, form: FormData): Promise<Estado> {
  return (await bloqueio(VENDE)) ?? concluir(await dados.receberPedido(texto(form, "codigo"), texto(form, "metodo")), "Pagamento recebido. Os bilhetes já podem ser impressos.");
}

export async function trocarPoltronaAction(codigo: string, passagemId: string, assentoId: string): Promise<{ erro: string }> {
  const b = await bloqueio(VENDE);
  if (b) return b;
  const r = await dados.trocarPoltrona(passagemId, assentoId);
  if (!r.ok) return { erro: r.erro };
  revalidatePath("/admin", "layout");
  redirect(`/admin/pedidos/${encodeURIComponent(codigo)}`);
}

export async function salvarPacoteAction(_: Estado, form: FormData): Promise<Estado> {
  return (
    (await bloqueio(GESTAO)) ??
    concluir(
      await dados.salvarPacote({
        id: texto(form, "id") || undefined, nome: texto(form, "nome"), descricao: texto(form, "descricao"), valor: numero(texto(form, "valor")),
        trechos: texto(form, "trechos") === "1" ? 1 : 2, ativo: form.get("ativo") === "on",
      }),
      "Pacote salvo.",
    )
  );
}

export async function salvarCaravanaAction(_: Estado, form: FormData): Promise<Estado> {
  const b = await bloqueio(VENDE);
  if (b) return b;
  const id = texto(form, "id") || undefined;
  const r = await dados.salvarCaravana({
    id, nome: texto(form, "nome"), responsavelNome: texto(form, "responsavelNome"), responsavelDocumento: texto(form, "responsavelDocumento"),
    responsavelTelefone: texto(form, "responsavelTelefone"), pagamento: texto(form, "pagamento") === "INDIVIDUAL" ? "INDIVIDUAL" : "GRUPO",
    observacao: texto(form, "observacao"), ativa: !id || form.get("ativa") === "on",
  });
  if (r.ok && !id) {
    revalidatePath("/admin", "layout");
    redirect(`/admin/caravanas/${r.id}`);
  }
  return concluir(r, "Caravana salva.");
}

export async function salvarInscritoAction(_: Estado, form: FormData): Promise<Estado> {
  return (
    (await bloqueio(VENDE)) ??
    concluir(
      await dados.salvarInscrito({
        id: texto(form, "id") || undefined, nome: texto(form, "nome"), documento: texto(form, "documento"), telefone: texto(form, "telefone"),
        nascimento: texto(form, "nascimento"), observacao: texto(form, "observacao"),
      }),
      "Inscrição salva.",
    )
  );
}

export async function salvarDespesaAction(_: Estado, form: FormData): Promise<Estado> {
  return (
    (await bloqueio(GESTAO)) ??
    concluir(
      await dados.salvarDespesa({
        id: texto(form, "id") || undefined, viagemId: texto(form, "viagemId"), descricao: texto(form, "descricao"), categoria: texto(form, "categoria") || "OUTROS",
        fornecedor: texto(form, "fornecedor"), valor: numero(texto(form, "valor")), data: texto(form, "data"),
      }),
      "Despesa salva.",
    )
  );
}

export async function apagarDespesaAction(_: Estado, form: FormData): Promise<Estado> {
  return (await bloqueio(GESTAO)) ?? concluir(await dados.apagarDespesa(texto(form, "id")), "Despesa apagada.");
}
