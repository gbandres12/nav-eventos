import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "../supabase/admin";
import { PACOTES, setoresValidos, type Setor } from "../setores";
import { salvarLogo } from "./logo";
import { criarUsuarioComConvite } from "./usuarios";

// Clientes da plataforma (cada um é uma linha de `empresas`). Usa a chave do servidor, porque a RLS só mostra a
// cada usuário a própria empresa: quem chama precisa ter passado por garantirAcesso("/admin/clientes") ou exigirDono().

export type Cliente = {
  id: string;
  nome: string;
  emissor: string;
  documento: string;
  endereco: string;
  logoUrl?: string;
  email: string;
  telefone: string;
  ativa: boolean;
  /** Criou a própria conta e ninguém liberou ainda (com o acesso fechado, ninguém consegue ter entrado) */
  aguardando: boolean;
  sitePublico: boolean;
  setores: Setor[];
  criadoEm: string;
  administradores: { id: string; nome: string; ultimoAcesso?: string }[];
};

type Linha = {
  id: string; nome_fantasia: string; razao_social: string; endereco: string | null; logo_url: string | null; cnpj: string | null; email: string; telefone: string; ativa: boolean;
  site_publico: boolean; setores: string[]; created_at: string;
  perfis: { id: string; nome: string; papel: string; ultimo_acesso: string | null }[];
};

const banco = () => createAdminClient() as unknown as SupabaseClient;
const SELECT = "id, nome_fantasia, razao_social, endereco, logo_url, cnpj, email, telefone, ativa, site_publico, setores, created_at, perfis(id, nome, papel, ultimo_acesso)";

const mapCliente = (e: Linha): Cliente => ({
  id: e.id,
  nome: e.nome_fantasia,
  emissor: e.razao_social,
  documento: e.cnpj ?? "",
  endereco: e.endereco ?? "",
  logoUrl: e.logo_url ?? undefined,
  email: e.email,
  telefone: e.telefone,
  ativa: e.ativa,
  aguardando: !e.ativa && e.perfis.every((p) => !p.ultimo_acesso),
  sitePublico: e.site_publico,
  setores: setoresValidos(e.setores),
  criadoEm: e.created_at,
  administradores: e.perfis.filter((p) => p.papel === "ADMIN").map((p) => ({ id: p.id, nome: p.nome, ultimoAcesso: p.ultimo_acesso ?? undefined })),
});

export async function clientes(): Promise<Cliente[]> {
  const { data, error } = await banco().from("empresas").select(SELECT).order("created_at");
  if (error) throw new Error(`Não foi possível listar os clientes: ${error.message}`);
  return (data as unknown as Linha[]).map(mapCliente);
}

export async function cliente(id: string): Promise<Cliente | null> {
  const { data } = await banco().from("empresas").select(SELECT).eq("id", id).maybeSingle();
  return data ? mapCliente(data as unknown as Linha) : null;
}

type Dados = { nome: string; emissor: string; documento: string; endereco: string; logo: string; email: string; telefone: string; setores: string[] };

function campos(d: Dados) {
  const nome = d.nome.trim();
  const email = d.email.trim().toLowerCase();
  const setores = setoresValidos(d.setores);
  if (nome.length < 3) return { erro: "Informe o nome do cliente." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { erro: "E-mail inválido." };
  if (!setores.length) return { erro: "Escolha ao menos um setor." };
  return { campos: { nome_fantasia: nome, razao_social: d.emissor.trim() || nome, endereco: d.endereco.trim() || null, cnpj: d.documento.trim() || null, email, telefone: d.telefone.trim(), setores } };
}

export async function criarCliente(d: Dados & { responsavel: string }) {
  const c = campos(d);
  if (c.erro !== undefined) return { ok: false as const, erro: c.erro };
  if (d.responsavel.trim().length < 3) return { ok: false as const, erro: "Informe o nome do responsável." };
  const { data, error } = await banco().from("empresas").insert(c.campos).select("id").single();
  if (error) return { ok: false as const, erro: error.message };
  const u = await criarUsuarioComConvite({
    nome: d.responsavel, email: c.campos.email, papel: "ADMIN", linhasPermitidas: [], telefone: c.campos.telefone, empresaId: data.id,
  });
  if (!u.ok) {
    // Sem administrador ninguém entraria: desfaz a empresa criada agora há pouco (ainda vazia)
    await banco().from("empresas").delete().eq("id", data.id);
    return { ok: false as const, erro: u.erro };
  }
  const logo = await salvarLogo(data.id, d.logo);
  return { ok: true as const, id: data.id as string, linkAtivacao: u.data.linkAtivacao, avisoLogo: logo.ok ? undefined : logo.erro };
}

/**
 * Conta criada pela própria pessoa em /criar-conta. Nasce fechada (ativa = false): a RLS não devolve nada para ela até o
 * dono da plataforma liberar. O e-mail não é conferido, por isso a liberação é que garante quem é.
 */
export async function cadastrarConta(d: { nome: string; empresa: string; responsavel: string; email: string; telefone: string; senha: string }) {
  const c = campos({ ...d, emissor: d.empresa, documento: "", endereco: "", logo: "", setores: PACOTES[0].setores });
  if (c.erro !== undefined) return { ok: false as const, erro: c.erro === "Informe o nome do cliente." ? "Informe o nome do evento." : c.erro };
  const responsavel = d.responsavel.trim();
  if (d.empresa.trim().length < 3) return { ok: false as const, erro: "Informe o nome da empresa que organiza (ou o seu nome)." };
  if (responsavel.length < 3) return { ok: false as const, erro: "Informe o seu nome." };
  if (d.telefone.replace(/\D/g, "").length < 10) return { ok: false as const, erro: "Informe o telefone com DDD." };
  if ([d.nome, d.empresa, d.responsavel, d.email, d.telefone].some((v) => v.length > 120)) return { ok: false as const, erro: "Algum campo ficou grande demais." };
  if (d.senha.length < 8 || d.senha.length > 72) return { ok: false as const, erro: "A senha precisa ter de 8 a 72 caracteres." };

  const falha = { ok: false as const, erro: "Não foi possível criar a conta agora. Tente de novo em alguns minutos." };
  const admin = createAdminClient();
  const u = await admin.auth.admin.createUser({ email: c.campos.email, password: d.senha, email_confirm: true, user_metadata: { nome: responsavel } });
  if (u.error) {
    if (u.error.code === "email_exists") return { ok: false as const, erro: "Já existe uma conta com este e-mail. Entre com a sua senha ou use “Esqueceu a senha?”." };
    if (u.error.code === "weak_password") return { ok: false as const, erro: "Escolha uma senha mais forte." };
    console.error("[criar-conta] usuário:", u.error.message);
    return falha;
  }
  const id = u.data.user.id;
  const e = await banco().from("empresas").insert({ ...c.campos, ativa: false }).select("id").single();
  const p = e.error ? e : await banco().from("perfis").insert({ id, empresa_id: e.data.id, nome: responsavel, papel: "ADMIN", ativo: true });
  if (p.error) {
    // Desfaz só o que acabou de ser criado aqui, para a pessoa poder tentar de novo com o mesmo e-mail
    console.error("[criar-conta] cadastro:", p.error.message);
    if (e.data) await banco().from("empresas").delete().eq("id", e.data.id);
    await admin.auth.admin.deleteUser(id);
    return falha;
  }
  return { ok: true as const };
}

/** A conta da pessoa logada ainda espera a primeira liberação? */
export async function contaAguardando(usuarioId: string) {
  const { data } = await banco().from("perfis").select("ultimo_acesso, empresa:empresas(ativa)").eq("id", usuarioId).maybeSingle();
  const l = data as unknown as { ultimo_acesso: string | null; empresa: { ativa: boolean } | null } | null;
  return !!l?.empresa && !l.empresa.ativa && !l.ultimo_acesso;
}

export type NumerosCliente = { lanchas: number; viagens: number; proximaSaida?: string; passagens: number; vendido: number; ultimaVenda?: string };

/** Totais de cada cliente para a visão master, por id da empresa */
export async function numerosDosClientes(): Promise<Map<string, NumerosCliente>> {
  const { data, error } = await banco().rpc("resumo_plataforma");
  if (error) throw new Error(`Não foi possível somar os clientes: ${error.message}`);
  type L = { empresa_id: string; lanchas: number; viagens: number; proxima_saida: string | null; passagens: number; vendido: number; ultima_venda: string | null };
  return new Map((data as L[]).map((l) => [l.empresa_id, {
    lanchas: Number(l.lanchas), viagens: Number(l.viagens), proximaSaida: l.proxima_saida ?? undefined,
    passagens: Number(l.passagens), vendido: Number(l.vendido), ultimaVenda: l.ultima_venda ?? undefined,
  }]));
}

/** Recusa um pedido de acesso: apaga a conta, que nunca foi usada. Quem já foi liberado um dia só pode ser suspenso. */
export async function recusarConta(id: string) {
  const c = await cliente(id);
  const { count, error } = await banco().from("embarcacoes").select("id", { count: "exact", head: true }).eq("empresa_id", id);
  if (!c?.aguardando || error || count) return { ok: false as const, erro: "Esta conta não está aguardando liberação." };
  const { data: perfis } = await banco().from("perfis").select("id").eq("empresa_id", id);
  // ativa = false de novo no filtro: se alguém liberar no mesmo instante, nada é apagado
  const r = await banco().from("empresas").delete().eq("id", id).eq("ativa", false).select("id");
  if (r.error || !r.data.length) return { ok: false as const, erro: "Não foi possível recusar a conta." };
  for (const p of perfis ?? []) await createAdminClient().auth.admin.deleteUser(p.id as string);
  return { ok: true as const };
}

export async function contasAguardando() {
  return (await clientes()).filter((c) => c.aguardando).length;
}

export async function atualizarCliente(id: string, d: Dados) {
  const c = campos(d);
  if (c.erro !== undefined) return { ok: false as const, erro: c.erro };
  const { data, error } = await banco().from("empresas").update(c.campos).eq("id", id).select("id");
  if (error) return { ok: false as const, erro: error.message };
  if (!data.length) return { ok: false as const, erro: "Cliente não encontrado." };
  return salvarLogo(id, d.logo);
}

export async function alterarSituacaoCliente(id: string, ativa: boolean) {
  const { data, error } = await banco().from("empresas").update({ ativa }).eq("id", id).select("id");
  if (error) return { ok: false as const, erro: error.message };
  return data.length ? { ok: true as const } : { ok: false as const, erro: "Cliente não encontrado." };
}
