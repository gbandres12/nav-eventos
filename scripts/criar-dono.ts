import { createClient } from "@supabase/supabase-js";
import { SETORES } from "../src/lib/setores";

/**
 * Cria a conta do DONO DA PLATAFORMA (quem cadastra os clientes) e mostra o link para ele criar a senha.
 * Rodar uma vez, num banco novo. Não cria viagem, lancha nem cliente.
 *
 *   npx tsx --env-file=.env.local scripts/criar-dono.ts --email voce@exemplo.com --nome "Seu Nome" \
 *     --empresa "Nome da plataforma" --site http://localhost:3000 [--confirmar]
 *
 * Sem --confirmar, só mostra o que seria feito.
 */

// Banco da São Tomé Expresso (sistema original, em produção): este projeto nunca pode gravar nele
const PROIBIDO = ["eoeoconepbwrj", "xjsymug"].join("");

const arg = (nome: string) => {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? (process.argv[i + 1] ?? "").trim() : "";
};

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const chave = process.env.SUPABASE_SECRET_KEY ?? "";
  const email = arg("email").toLowerCase();
  const nome = arg("nome");
  const empresa = arg("empresa");
  const site = arg("site").replace(/\/$/, "");

  if (!url || !chave) throw new Error("Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY.");
  if (url.includes(PROIBIDO)) throw new Error("Este endereço é o do sistema original. Nada foi feito.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || nome.length < 3 || empresa.length < 3 || !/^https?:\/\//.test(site)) {
    throw new Error("Informe --email, --nome, --empresa e --site.");
  }

  console.log(`Banco: ${url}\nDono: ${nome} <${email}>\nEmpresa: ${empresa}`);
  if (!process.argv.includes("--confirmar")) return console.log("\nNada foi gravado. Rode de novo com --confirmar.");

  const sb = createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });

  const { count, error: erroDono } = await sb.from("perfis").select("id", { count: "exact", head: true }).eq("dono_plataforma", true);
  if (erroDono) throw new Error(erroDono.message);
  if (count) throw new Error("Este banco já tem um dono da plataforma. Nada foi feito.");

  // Primeiro o convite: se o e-mail já existir, para aqui sem deixar empresa sobrando
  const convite = await sb.auth.admin.generateLink({ type: "invite", email, options: { data: { nome }, redirectTo: `${site}/primeiro-acesso` } });
  if (convite.error) throw new Error(`Convite: ${convite.error.message}`);
  const id = convite.data.user.id;

  const e = await sb
    .from("empresas")
    .insert({ nome_fantasia: empresa, razao_social: empresa, email, telefone: "", setores: SETORES.map((s) => s.id) })
    .select("id")
    .single();
  if (e.error) {
    await sb.auth.admin.deleteUser(id);
    throw new Error(`Empresa: ${e.error.message}`);
  }
  const p = await sb.from("perfis").insert({ id, empresa_id: e.data.id, nome, papel: "ADMIN", ativo: true, dono_plataforma: true });
  if (p.error) {
    await sb.from("empresas").delete().eq("id", e.data.id);
    await sb.auth.admin.deleteUser(id);
    throw new Error(`Perfil: ${p.error.message}`);
  }

  const q = new URLSearchParams({ token_hash: convite.data.properties.hashed_token, type: "invite", next: "/primeiro-acesso" });
  console.log(`\nConta criada. Abra este link (vale uma vez) para criar a senha:\n${site}/auth/confirm?${q}`);
}

main().catch((e) => {
  console.error(`ERRO: ${e.message}`);
  process.exit(1);
});
