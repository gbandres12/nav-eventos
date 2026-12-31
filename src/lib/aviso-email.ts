import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PLATAFORMA } from "./plataforma";
import { createAdminClient } from "./supabase/admin";

// Aviso por e-mail pelo Resend. Sem RESEND_API_KEY fica desligado; falha no envio nunca atrapalha quem está se cadastrando.

const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function emailsDosDonos() {
  const admin = createAdminClient();
  const { data } = await (admin as unknown as SupabaseClient).from("perfis").select("id").eq("dono_plataforma", true).eq("ativo", true);
  const contas = await Promise.all((data ?? []).map((p) => admin.auth.admin.getUserById(p.id as string)));
  return contas.flatMap((c) => c.data.user?.email ?? []);
}

/** Conta a quem é dono da plataforma que há uma conta esperando liberação */
export async function avisarContaNova(d: { nome: string; empresa: string; responsavel: string; email: string; telefone: string }, origem: string) {
  const chave = process.env.RESEND_API_KEY;
  if (!chave) return;
  try {
    const para = await emailsDosDonos();
    if (!para.length) return;
    const linhas = [["Evento", d.nome], ["Empresa", d.empresa], ["Nome", d.responsavel], ["WhatsApp", d.telefone], ["E-mail", d.email]];
    const link = `${origem}/admin/clientes`;
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        // Sem domínio próprio, o Resend só entrega para o e-mail da própria conta Resend
        from: process.env.EMAIL_REMETENTE || `${PLATAFORMA} <onboarding@resend.dev>`,
        to: para,
        subject: `Conta nova esperando liberação: ${d.nome.replace(/\s+/g, " ")}`,
        text: `${linhas.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nFale com a pessoa antes de liberar. Para liberar: ${link}`,
        html: `<p>Uma pessoa criou uma conta e espera a sua liberação.</p><p>${linhas.map(([k, v]) => `<strong>${k}:</strong> ${escapar(v)}`).join("<br>")}</p><p>Fale com a pessoa antes de liberar.</p><p><a href="${escapar(link)}">Aprovar ou recusar</a></p>`,
      }),
    });
    if (!r.ok) console.error("[aviso-email] recusado:", r.status, (await r.text()).slice(0, 300));
  } catch (e) {
    console.error("[aviso-email] falhou:", e instanceof Error ? e.message : e);
  }
}
