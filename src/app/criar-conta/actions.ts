"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { avisarContaNova } from "@/lib/aviso-email";
import { cadastrarConta } from "@/lib/data/clientes";
import { dentroDoLimite, LIMITES, MSG_LIMITE } from "@/lib/limite";
import { origemDoSite } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

export type EstadoConta = { erro: string; valores: { nome: string; empresa: string; responsavel: string; email: string; telefone: string } } | null;

export async function criarContaAction(_: EstadoConta, form: FormData): Promise<EstadoConta> {
  const s = (k: string) => String(form.get(k) ?? "").trim();
  const valores = { nome: s("nome"), empresa: s("empresa"), responsavel: s("responsavel"), email: s("email"), telefone: s("telefone") };
  const senha = String(form.get("senha") ?? "");

  // Campo escondido: gente não vê, robô preenche
  if (s("site")) return { erro: "Não foi possível criar a conta.", valores };
  if (senha !== String(form.get("confirmar") ?? "")) return { erro: "As duas senhas não são iguais.", valores };
  if (!(await dentroDoLimite(LIMITES.criarConta))) return { erro: MSG_LIMITE, valores };

  const r = await cadastrarConta({ ...valores, senha });
  if (!r.ok) return { erro: r.erro, valores };

  const origem = await origemDoSite();
  after(() => avisarContaNova(valores, origem)); // depois da resposta: a pessoa não espera o envio

  const { error } = await (await createClient()).auth.signInWithPassword({ email: valores.email.toLowerCase(), password: senha });
  redirect(error ? "/login" : "/acesso-suspenso");
}
