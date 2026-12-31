import Link from "next/link";
import { notFound } from "next/navigation";
import { BellRing, CircleCheck, ChevronLeft, FileText, Printer } from "lucide-react";
import { ActionForm, Campo } from "@/components/admin/action-form";
import { EnviarWhatsApp } from "@/components/admin/enviar-whatsapp";
import { PassagensPedido } from "@/components/admin/passagens-pedido";
import { CancelarPedido } from "@/components/admin/cancelar-pedido";
import { ConfirmarPagamento } from "@/components/admin/confirmar-pagamento";
import { Badge } from "@/components/ui";
import { poltronasDoPedido } from "@/lib/data/eventos";
import { receberPedidoAction } from "@/lib/eventos-actions";
import { origemDoPedido, pedidoCompleto, pedidoPorCodigo, viasImpressas } from "@/lib/data/pedidos";
import { getConfig } from "@/lib/data/utils";
import { agenciaDoPedido } from "@/lib/data/agencias-parceiras";
import { createClient } from "@/lib/supabase/server";
import { dateTime, label, money } from "@/lib/format";
import { garantirAcesso } from "@/lib/sessao";

export const metadata = { title: "Pedido" };

const horasAte = (instante: number) => Math.max(0, Math.floor((instante - Date.now()) / 3_600_000));

export default async function PedidoAdmin({ params, searchParams }: PageProps<"/admin/pedidos/[codigo]">) {
  const op = await garantirAcesso("/admin/pedidos");
  const { codigo } = await params;
  const [p, interno, config] = await Promise.all([pedidoCompleto(codigo), pedidoPorCodigo(codigo), getConfig()]);
  if (!p || !interno) notFound();
  const novo = (await searchParams).novo === "1";
  const [vias, origem, poltronas] = await Promise.all([viasImpressas(p.id), origemDoPedido(codigo), poltronasDoPedido(p.id)]);
  const jaImpresso = [...vias.values()].some((n) => n > 0);

  const vendedor = interno.vendedorId
    ? (await (await createClient()).from("perfis").select("nome").eq("id", interno.vendedorId).maybeSingle()).data?.nome
    : undefined;
  const viaAgencia = p.canal === "AGENCIA" ? await agenciaDoPedido(p.id) : undefined;
  const ativas = p.passagens.filter((x) => x.status === "EMITIDA" || x.status === "RESERVADA");
  const gestao = op.papel === "ADMIN" || op.papel === "GERENTE";
  // Mesma regra da função cancelar_pedido: vendedor só cancela o próprio pedido ainda não pago
  const podeCancelar =
    ativas.length > 0 &&
    (p.status === "PAGO" || p.status === "AGUARDANDO_PAGAMENTO") &&
    (gestao || (interno.vendedorId === op.id && p.status === "AGUARDANDO_PAGAMENTO"));

  const meu = gestao || interno.vendedorId === op.id;
  const vivo = p.status === "PAGO" || p.status === "AGUARDANDO_PAGAMENTO";

  const { multaCancelamentoPct, horasCancelamentoSemMulta } = config.valores;
  const primeiraSaida = Math.min(...p.passagens.map((x) => new Date(x.saida).getTime()));
  const horasAntes = horasAte(primeiraSaida);
  const regra =
    p.status !== "PAGO"
      ? "Pedido ainda não pago: o cancelamento só libera as poltronas."
      : p.pagamento.metodo === "FATURADO"
        ? "Pedido de convênio faturado: nada a reembolsar, a passagem sai da fatura."
        : `Saída em ${horasAntes} h. Até ${horasCancelamentoSemMulta} h antes o reembolso é integral; depois, retém-se ${multaCancelamentoPct}%. O reembolso é feito fora do sistema.`;

  return (
    <>
      <Link href="/admin/pedidos" className="no-print mb-4 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-rio-700">
        <ChevronLeft size={16} /> Pedidos
      </Link>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-mono text-2xl font-bold">{p.codigo}</h1>
          <Badge status={p.status} />
        </div>
        <div className="flex flex-wrap gap-2">
          {podeCancelar && (
            <CancelarPedido codigo={p.codigo} regra={regra} passagens={ativas.map((x) => ({ id: x.id, nome: x.nome, assento: x.assento, valor: money(x.valor + x.taxaEmbarque) }))} />
          )}
          {vivo && <EnviarWhatsApp codigo={p.codigo} telefone={p.compradorTelefone} evento={config.empresa.nome} pago={p.status === "PAGO"} />}
          {vivo && (
            <a href={`/recibo/${p.codigo}`} target="_blank" rel="noopener" className={p.status === "PAGO" ? "btn-primary" : "btn-ghost"}>
              <FileText size={16} /> {p.status === "PAGO" ? "Recibo e bilhetes (PDF)" : "Comprovante da reserva (PDF)"}
            </a>
          )}
          {p.status === "PAGO" && (
            <Link href={`/bilhete/${p.codigo}?imprimir=1&voltar=/admin/pedidos/${p.codigo}`} className="btn-ghost">
              <Printer size={16} /> {jaImpresso ? "Reimprimir (2ª via)" : `Bobina ${config.bilhete.larguraMm} mm`}
            </Link>
          )}
        </div>
      </div>

      {novo && (
        <p role="status" className="no-print mb-6 flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
          <CircleCheck size={18} /> {p.status === "PAGO" ? "Venda registrada. Os bilhetes estão prontos." : "Reserva feita. As poltronas estão guardadas até você receber ou cancelar."}
          <Link href="/admin/vender" className="ml-auto font-semibold underline">Nova venda</Link>
        </p>
      )}

      {p.status === "AGUARDANDO_PAGAMENTO" && p.canal === "BALCAO" && meu && (
        <div className="no-print card mb-6 border-amber-300 bg-amber-50 p-5">
          <h2 className="font-bold">A receber: {money(p.total)}</h2>
          <ActionForm action={receberPedidoAction} submit="Receber e emitir bilhetes" className="mt-3">
            <input type="hidden" name="codigo" value={p.codigo} />
            <Campo label="Forma de pagamento" className="max-w-xs">
              <select name="metodo" className="input" aria-label="Forma de pagamento">
                {["PIX", "DINHEIRO", "CARTAO_CREDITO", "CARTAO_DEBITO"].map((m) => <option key={m} value={m}>{label(m)}</option>)}
              </select>
            </Campo>
          </ActionForm>
        </div>
      )}

      {p.status === "AGUARDANDO_PAGAMENTO" && p.canal !== "BALCAO" && (
        <div className={`no-print mb-6 rounded-2xl border p-5 ${p.pagamentoInformadoEm ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"}`}>
          <p className="flex items-center gap-2 font-semibold">
            <BellRing size={18} />
            {p.pagamentoInformadoEm
              ? `Cliente informou o pagamento em ${dateTime(p.pagamentoInformadoEm)}`
              : "Aguardando o pagamento do cliente"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Confira no extrato um PIX de <strong>{money(p.total)}</strong>
            {" "}com identificador <span className="font-mono font-semibold">{p.codigo.replace(/[^A-Za-z0-9]/g, "")}</span>.
            {p.expiraEm && ` A reserva vale até ${dateTime(p.expiraEm)}.`}
          </p>
          {gestao ? (
            <div className="mt-3"><ConfirmarPagamento codigo={p.codigo} total={money(p.total)} /></div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">Só gerente ou administrador confirmam pagamentos.</p>
          )}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <PassagensPedido
          codigo={p.codigo}
          mapas={poltronas.mapas}
          itens={p.passagens.map((x) => {
            const d = poltronas.passagens[x.id];
            return {
              ...x,
              documento: d?.documento ?? x.documento,
              viagemId: d?.viagemId ?? "",
              assentoId: d?.assentoId ?? "",
              podeTrocar: meu && !!d?.aberta && !!d.assentoId && (x.status === "EMITIDA" || x.status === "RESERVADA"),
            };
          })}
        />
        <aside className="no-print h-fit space-y-6">
          <div className="card p-5 text-sm">
            <h2 className="mb-3 font-bold">Resumo</h2>
            <dl className="space-y-2">
              {[
                ["Nº do pedido", p.numero],
                ["Comprador", p.compradorNome],
                ...(origem?.compradorDocumento ? [["CPF/CNPJ", origem.compradorDocumento]] : []),
                ...(origem?.pacote ? [["Pacote", origem.pacote]] : []),
                ...(origem?.caravana ? [["Caravana", origem.caravana]] : []),
                ["Telefone", p.compradorTelefone],
                ["E-mail", p.compradorEmail ?? "—"],
                ["Canal", label(p.canal)],
                ["Vendedor", vendedor ?? "—"],
                ...(viaAgencia ? [["Agência parceira", viaAgencia]] : []),
                ["Criado em", dateTime(p.createdAt)],
                ["Pagamento", viaAgencia ? "Recebido pela agência (repasse a receber)" : `${label(p.pagamento.metodo)} · ${label(p.pagamento.status)}`],
                ["Vias impressas", String(Math.max(0, ...vias.values()))],
                ...(p.pagamento.pagoEm ? [["Pago em", dateTime(p.pagamento.pagoEm)]] : []),
              ].map(([k, val]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="text-right font-medium">{val}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 space-y-1.5 border-t border-slate-200 pt-4">
              <div className="flex justify-between"><span className="text-slate-500">Passagens</span><span className="tabular-nums">{money(p.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Taxas de embarque</span><span className="tabular-nums">{money(p.taxas)}</span></div>
              {interno.comissaoAgencia > 0 && <div className="flex justify-between"><span className="text-slate-500">Comissão agência</span><span className="tabular-nums">−{money(interno.comissaoAgencia)}</span></div>}
              <div className="flex justify-between text-base font-bold"><span>Total</span><span className="tabular-nums">{money(p.total)}</span></div>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
