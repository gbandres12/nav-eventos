import { lerLogo } from "@/lib/data/logo";
import { lanchasDoPedido, origemDoPedido, pedidoCompleto } from "@/lib/data/pedidos";
import { configDaEmpresa } from "@/lib/data/utils";
import { gerarRecibo } from "@/lib/recibo-pdf";
import { createClient } from "@/lib/supabase/server";

const mascarar = (d: string) => {
  const n = d.replace(/\W/g, "");
  return n.length > 4 ? `***${n.slice(-3)}` : "***";
};

/** PDF do pedido. Abre pelo link, sem login, como o bilhete; nesse caso os documentos saem mascarados. */
export async function GET(_: Request, { params }: RouteContext<"/recibo/[codigo]">) {
  const { codigo } = await params;
  const [pedido, origem] = await Promise.all([pedidoCompleto(codigo), origemDoPedido(codigo)]);
  if (!pedido || !origem) return aviso("Pedido não encontrado.", 404);
  if (pedido.status !== "PAGO" && pedido.status !== "AGUARDANDO_PAGAMENTO") return aviso("Este pedido foi cancelado e não tem recibo.", 410);

  // A RLS só devolve as passagens para a equipe do próprio cliente: é ela que decide quem vê o documento inteiro
  const [config, lanchas, { data: daEquipe }] = await Promise.all([
    configDaEmpresa(origem.empresaId),
    lanchasDoPedido(pedido.id),
    (await createClient()).from("passagens").select("id, documento").eq("pedido_id", pedido.id),
  ]);
  const documentos = new Map((daEquipe ?? []).map((p) => [p.id, p.documento]));
  const pdf = await gerarRecibo({
    pedido: { ...pedido, passagens: pedido.passagens.map((p) => ({ ...p, documento: documentos.get(p.id) ?? p.documento })) },
    config,
    lanchas,
    logo: await lerLogo(config.empresa.logoUrl),
    compradorDocumento: origem.compradorDocumento && (documentos.size ? origem.compradorDocumento : mascarar(origem.compradorDocumento)),
    pacote: origem.pacote,
    caravana: origem.caravana,
  });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${pedido.status === "PAGO" ? "recibo" : "reserva"}-${pedido.numero.replace(/[^\w-]/g, "")}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

const aviso = (texto: string, status: number) => new Response(texto, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
