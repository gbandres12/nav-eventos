import { ActionForm, Campo, Checkbox } from "@/components/admin/action-form";
import { Empty, PageHeader } from "@/components/ui";
import { pacotes, type Pacote } from "@/lib/data/eventos";
import { salvarPacoteAction } from "@/lib/eventos-actions";
import { money } from "@/lib/format";
import { garantirAcesso } from "@/lib/sessao";

export const metadata = { title: "Pacotes" };

function Formulario({ p }: { p?: Pacote }) {
  return (
    <ActionForm action={salvarPacoteAction} submit={p ? "Salvar" : "Criar pacote"} manterValores limparAoSalvar={!p} className="mt-4">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Campo label="Nome do pacote" className="lg:col-span-2"><input name="nome" required minLength={2} defaultValue={p?.nome} placeholder="Ex.: Ida e volta com camisa" className="input" /></Campo>
        <Campo label="Preço por pessoa (R$)"><input name="valor" required inputMode="decimal" defaultValue={p?.valor.toFixed(2).replace(".", ",")} placeholder="0,00" className="input" /></Campo>
        <Campo label="Inclui">
          <select name="trechos" defaultValue={p?.trechos ?? 2} className="input"><option value={2}>Ida e volta</option><option value={1}>Um trecho só</option></select>
        </Campo>
        <Campo label="O que vem no pacote" className="sm:col-span-2 lg:col-span-4"><input name="descricao" defaultValue={p?.descricao} placeholder="Ex.: transporte, camisa e café da manhã" className="input" /></Campo>
      </div>
      <div className="mt-4"><Checkbox name="ativo" label="À venda" defaultChecked={p?.ativo ?? true} /></div>
    </ActionForm>
  );
}

export default async function Pacotes() {
  await garantirAcesso("/admin/pacotes");
  const lista = await pacotes();
  return (
    <>
      <PageHeader title="Pacotes" subtitle="Preço fechado por pessoa. Na venda, o pacote substitui o preço das passagens." />
      <details open={lista.length === 0} className="card mb-6 p-5">
        <summary className="cursor-pointer font-bold">Novo pacote</summary>
        <Formulario />
      </details>
      {lista.length === 0 && <Empty>Nenhum pacote ainda.</Empty>}
      <div className="space-y-3">
        {lista.map((p) => (
          <details key={p.id} className="card p-5">
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1">
              <span className="flex-1"><strong>{p.nome}</strong>{!p.ativo && <span className="ml-2 text-xs text-slate-500">fora de venda</span>}<span className="block text-sm text-slate-500">{p.trechos === 2 ? "Ida e volta" : "Um trecho"}{p.descricao && `, ${p.descricao}`}</span></span>
              <span className="font-bold tabular-nums">{money(p.valor)}</span>
              <span className="text-sm font-semibold text-rio-700">Editar</span>
            </summary>
            <Formulario p={p} />
          </details>
        ))}
      </div>
    </>
  );
}
