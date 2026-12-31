import Link from "next/link";
import { Pencil, Search, Ticket } from "lucide-react";
import { ActionForm, Campo } from "@/components/admin/action-form";
import { Empty, PageHeader } from "@/components/ui";
import { inscrito, inscritos } from "@/lib/data/eventos";
import { salvarInscritoAction } from "@/lib/eventos-actions";
import { dateShort } from "@/lib/format";
import { garantirAcesso } from "@/lib/sessao";

export const metadata = { title: "Passageiros" };

export default async function Passageiros({ searchParams }: PageProps<"/admin/passageiros">) {
  await garantirAcesso("/admin/passageiros");
  const sp = await searchParams;
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const q = s("q");
  const pagina = Math.max(1, Number(s("p")) || 1);
  const [{ lista, total, paginas }, e] = await Promise.all([inscritos(q, pagina), /^[0-9a-f-]{36}$/i.test(s("editar")) ? inscrito(s("editar")) : null]);
  const link = (p: number) => `/admin/passageiros?${new URLSearchParams({ q, p: String(p) })}`;

  return (
    <>
      <PageHeader title="Passageiros" subtitle={`${total.toLocaleString("pt-BR")} ${total === 1 ? "inscrito" : "inscritos"}. Quem compra passagem entra aqui sozinho.`} />

      <details open={!!e || total === 0} className="card mb-6 p-5">
        <summary className="cursor-pointer font-bold">{e ? `Editar ${e.nome}` : "Nova inscrição"}</summary>
        <ActionForm key={e?.id ?? "nova"} action={salvarInscritoAction} submit={e ? "Salvar" : "Inscrever"} manterValores limparAoSalvar={!e} className="mt-4">
          {e && <input type="hidden" name="id" value={e.id} />}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Campo label="Nome completo" className="lg:col-span-2"><input name="nome" required minLength={2} defaultValue={e?.nome} className="input" /></Campo>
            <Campo label="CPF ou RG"><input name="documento" required minLength={3} defaultValue={e?.documento} className="input" /></Campo>
            <Campo label="Telefone"><input name="telefone" type="tel" defaultValue={e?.telefone} className="input" /></Campo>
            <Campo label="Nascimento"><input name="nascimento" type="date" defaultValue={e?.nascimento} className="input" /></Campo>
            <Campo label="Observação" className="sm:col-span-2 lg:col-span-3"><input name="observacao" defaultValue={e?.observacao} placeholder="Ex.: usa cadeira de rodas, contato de emergência" className="input" /></Campo>
          </div>
        </ActionForm>
        {e && <Link href="/admin/passageiros" className="mt-3 inline-block text-sm text-slate-500 hover:underline">Fechar</Link>}
      </details>

      <form className="mb-4 flex gap-2">
        <div className="relative flex-1 sm:max-w-md">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={q} aria-label="Buscar passageiro" placeholder="Nome ou documento" className="input pl-9" />
        </div>
        <button className="btn-ghost">Buscar</button>
      </form>

      {lista.length === 0 ? (
        <Empty>{q ? "Ninguém encontrado com essa busca." : "Nenhum passageiro inscrito ainda."}</Empty>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-base">
            <thead><tr><th>Passageiro</th><th>Telefone</th><th>Viagens</th><th><span className="sr-only">Ações</span></th></tr></thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id}>
                  <td><p className="font-semibold">{p.nome}</p><p className="text-xs text-slate-500">{p.documento}</p>{p.observacao && <p className="text-xs text-amber-800">{p.observacao}</p>}</td>
                  <td className="whitespace-nowrap">{p.telefone || "—"}</td>
                  <td>
                    {p.passagens.length === 0 && <span className="text-sm text-slate-500">Sem passagem</span>}
                    {p.passagens.map((x) => (
                      <p key={x.id} className="text-sm whitespace-nowrap">
                        <Link href={`/admin/pedidos/${x.pedido}`} className="font-medium text-rio-700 hover:underline">{dateShort(x.partida)} {x.viagem}</Link>
                        {x.poltrona && <> · {x.poltrona}</>}{!x.pago && <span className="ml-1 text-amber-800">a pagar</span>}
                      </p>
                    ))}
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/vender?passageiro=${p.id}`} className="btn-ghost py-1.5"><Ticket size={15} /> Vender</Link>
                      <Link href={`/admin/passageiros?editar=${p.id}`} aria-label={`Editar ${p.nome}`} className="btn-ghost py-1.5"><Pencil size={15} /></Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {paginas > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <span>Página {pagina} de {paginas}</span>
          <div className="flex gap-2">
            {pagina > 1 && <Link className="btn-ghost py-1.5" href={link(pagina - 1)}>Anterior</Link>}
            {pagina < paginas && <Link className="btn-ghost py-1.5" href={link(pagina + 1)}>Próxima</Link>}
          </div>
        </div>
      )}
    </>
  );
}
