import Link from "next/link";
import { Building2, Clock, Plus, Ticket, Wallet } from "lucide-react";
import { ActionForm } from "@/components/admin/action-form";
import { Badge, Empty, PageHeader, Stat } from "@/components/ui";
import { recusarContaAction, situacaoClienteAction } from "@/lib/clientes-actions";
import { clientes, numerosDosClientes, type Cliente } from "@/lib/data/clientes";
import { dateTime, money, onlyDigits } from "@/lib/format";
import { garantirAcesso } from "@/lib/sessao";

export const metadata = { title: "Visão master" };

function linkWhatsApp(telefone: string) {
  const n = onlyDigits(telefone);
  return n.length >= 10 ? `https://wa.me/${n.length <= 11 ? `55${n}` : n}` : null;
}

const ultimoAcesso = (c: Cliente) => c.administradores.map((a) => a.ultimoAcesso ?? "").sort().at(-1) || undefined;

export default async function VisaoMaster() {
  await garantirAcesso("/admin/clientes");
  const [lista, numeros] = await Promise.all([clientes(), numerosDosClientes()]);
  const pedidos = lista.filter((c) => c.aguardando);
  const usando = lista.filter((c) => !c.aguardando);
  const suspensos = usando.filter((c) => !c.ativa).length;
  const soma = (k: "passagens" | "vendido") => usando.reduce((t, c) => t + (numeros.get(c.id)?.[k] ?? 0), 0);

  return (
    <>
      <PageHeader title="Visão master" subtitle="Quem usa a plataforma, quem pediu acesso e quanto cada um vendeu"
        actions={<Link href="/admin/clientes/novo" className="btn-primary"><Plus size={16} /> Novo cliente</Link>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Esperando aprovação" value={pedidos.length} icon={<Clock size={18} />} />
        <Stat label="Clientes ativos" value={usando.length - suspensos} hint={suspensos ? `${suspensos} com acesso suspenso` : undefined} icon={<Building2 size={18} />} />
        <Stat label="Passagens vendidas" value={soma("passagens")} hint="De todos os clientes" icon={<Ticket size={18} />} />
        <Stat label="Total vendido" value={money(soma("vendido"))} hint="Passagens pagas de todos os clientes" icon={<Wallet size={18} />} />
      </div>

      <h2 className="mt-8 mb-3 text-lg font-bold">Pedidos de acesso</h2>
      {!pedidos.length && <Empty>Ninguém esperando aprovação.</Empty>}
      <ul className="space-y-3">
        {pedidos.map((c) => {
          const wa = linkWhatsApp(c.telefone);
          return (
            <li key={c.id} className="card border-l-4 border-l-amber-400 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{c.nome}{c.emissor !== c.nome && <span className="font-normal text-slate-500"> · {c.emissor}</span>}</p>
                  <p className="text-sm break-words text-slate-600">{c.administradores[0]?.nome ?? "Sem administrador"} · {c.email}</p>
                  <p className="text-sm text-slate-500">{c.telefone && `${c.telefone} · `}pediu em {dateTime(c.criadoEm)}</p>
                </div>
                <div className="flex gap-4 text-sm font-semibold text-rio-700">
                  {wa && <a href={wa} target="_blank" rel="noreferrer" className="hover:underline">Chamar no WhatsApp</a>}
                  <Link href={`/admin/clientes/${c.id}`} className="hover:underline">Ver cadastro</Link>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-3">
                <ActionForm action={situacaoClienteAction} submit="Aprovar">
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="ativa" value="true" />
                </ActionForm>
                <ActionForm action={recusarContaAction} submit="Recusar" botaoClassName="btn border border-red-200 bg-white text-red-700 hover:bg-red-50"
                  confirmar={`Recusar o acesso de ${c.nome}? O cadastro é apagado.`}>
                  <input type="hidden" name="id" value={c.id} />
                </ActionForm>
              </div>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-8 mb-3 text-lg font-bold">Clientes</h2>
      <ul className="card divide-y divide-slate-100">
        {usando.map((c) => {
          const n = numeros.get(c.id);
          const acesso = ultimoAcesso(c);
          return (
            <li key={c.id}>
              <Link href={`/admin/clientes/${c.id}`} className="grid gap-x-6 gap-y-2 p-5 hover:bg-slate-50 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center">
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2"><strong className="font-semibold">{c.nome}</strong>{c.emissor !== c.nome && <span className="text-sm text-slate-500">{c.emissor}</span>}<Badge status={c.ativa ? "ATIVA" : "SUSPENSA"}>{c.ativa ? "Ativo" : "Suspenso"}</Badge></span>
                  <span className="block text-sm text-slate-500">{c.administradores[0]?.nome ?? "Sem administrador"} · {acesso ? `último acesso ${dateTime(acesso)}` : "ainda não entrou"}</span>
                </span>
                <span className="text-sm text-slate-500 lg:text-right">
                  {n?.lanchas ?? 0} {n?.lanchas === 1 ? "lancha" : "lanchas"} · {n?.viagens ?? 0} {n?.viagens === 1 ? "viagem" : "viagens"}
                  <span className="block">{n?.proximaSaida ? `próxima saída ${dateTime(n.proximaSaida)}` : "sem saída marcada"}</span>
                </span>
                <span className="text-sm text-slate-500 lg:w-40 lg:text-right">
                  <strong className="block text-base text-slate-900 tabular-nums">{money(n?.vendido ?? 0)}</strong>
                  {n?.passagens ?? 0} {n?.passagens === 1 ? "passagem" : "passagens"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
