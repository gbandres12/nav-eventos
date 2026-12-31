import "server-only";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "../supabase/admin";

// Logo do cliente, no bucket público "logos" (<empresa>/<arquivo>.png). Grava com a chave do servidor: quem chama
// precisa ter conferido antes que a pessoa manda nesta empresa.

const BUCKET = "logos";
const PREFIXO = "data:image/png;base64,";
const TAMANHO_MAX = 1_000_000;
const LADO_MAX = 1200;

/** Confere que é mesmo um PNG de tamanho razoável (o navegador já manda reduzido e convertido) */
function lerPng(dataUrl: string): Buffer | null {
  if (!dataUrl.startsWith(PREFIXO)) return null;
  const b = Buffer.from(dataUrl.slice(PREFIXO.length), "base64");
  if (b.length < 33 || b.length > TAMANHO_MAX || b.toString("hex", 0, 8) !== "89504e470d0a1a0a" || b.toString("latin1", 12, 16) !== "IHDR") return null;
  const [l, a] = [b.readUInt32BE(16), b.readUInt32BE(20)];
  return l > 0 && a > 0 && l <= LADO_MAX && a <= LADO_MAX ? b : null;
}

/** `valor`: "" não mexe, "remover" tira a logo, ou a imagem em data URL */
export async function salvarLogo(empresaId: string, valor: string): Promise<{ ok: true } | { ok: false; erro: string }> {
  if (!valor) return { ok: true };
  const banco = createAdminClient();
  let url: string | null = null;
  let caminho = "";
  if (valor !== "remover") {
    const png = lerPng(valor);
    if (!png) return { ok: false, erro: "Não foi possível usar esta imagem como logo. Tente outra, em JPG ou PNG." };
    caminho = `${empresaId}/${randomUUID()}.png`;
    const { error } = await banco.storage.from(BUCKET).upload(caminho, png, { contentType: "image/png", cacheControl: "31536000" });
    if (error) return { ok: false, erro: `Não foi possível guardar a logo: ${error.message}` };
    url = banco.storage.from(BUCKET).getPublicUrl(caminho).data.publicUrl;
  }
  const { error } = await banco.from("empresas").update({ logo_url: url }).eq("id", empresaId);
  if (error) return { ok: false, erro: error.message };
  const { data: arquivos } = await banco.storage.from(BUCKET).list(empresaId);
  const antigos = (arquivos ?? []).map((a) => `${empresaId}/${a.name}`).filter((c) => c !== caminho);
  if (antigos.length) await banco.storage.from(BUCKET).remove(antigos);
  return { ok: true };
}

/** Bytes da logo para o PDF. Lê direto do bucket: nunca sai buscando um endereço qualquer. */
export async function lerLogo(logoUrl?: string): Promise<Uint8Array | null> {
  const caminho = logoUrl?.split(`/public/${BUCKET}/`)[1];
  if (!caminho) return null;
  const { data } = await createAdminClient().storage.from(BUCKET).download(caminho);
  return data ? new Uint8Array(await data.arrayBuffer()) : null;
}
