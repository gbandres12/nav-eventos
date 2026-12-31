import Link from "next/link";
import { ActionForm, Campo, Checkbox } from "@/components/admin/action-form";
import { LogoCampo } from "@/components/admin/logo-campo";
import { PageHeader } from "@/components/ui";
import { salvarBilheteAction, salvarEmpresaAction, salvarPixAction, salvarValoresAction } from "@/lib/precos-actions";
import { QR } from "@/components/qr";
import { configPix, type ConfigPix } from "@/lib/data/pix";
import { brCodePix, TIPOS_CHAVE_PIX } from "@/lib/pix";
import { historicoDescontos } from "@/lib/data/precos";
import { getConfig } from "@/lib/data/utils";
import { dateTime, label } from "@/lib/format";
import { garantirAcesso } from "@/lib/sessao";
import type { Configuracao, TipoPassageiro } from "@/lib/types";

export const metadata = { title: "Configurações" };

const ABAS = [
  ["empresa", "Marca e emissor"],
  ["valores", "Valores e regras"],
  ["bilhete", "Bilhete"],
  ["pagamento", "Pagamento (PIX)"],
] as const;

export default async function Configuracoes({ searchParams }: PageProps<"/admin/configuracoes">) {
  await garantirAcesso("/admin/configuracoes");
  const sp = await searchParams;
  const aba = ABAS.find(([k]) => k === sp.aba)?.[0] ?? "empresa";
  const cfg = await getConfig();
  return (
    <>
      <PageHeader title="Configurações" subtitle="Sua logo e seus dados, descontos, bilhete e PIX" />
      <div className="mb-6 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-200/60 p-1">
        {ABAS.map(([k, l]) => (
          <Link key={k} href={`/admin/configuracoes?aba=${k}`} className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap ${aba === k ? "bg-white text-rio-800 shadow" : "text-slate-500 hover:text-slate-800"}`}>{l}</Link>
        ))}
      </div>
      {aba === "empresa" && <Empresa e={cfg.empresa} />}
      {aba === "valores" && <Valores v={cfg.valores} historico={await historicoDescontos()} />}
      {aba === "bilhete" && <Bilhete b={cfg.bilhete} />}
      {aba === "pagamento" && <Pagamento pix={await configPix()} />}
    </>
  );
}

function Empresa({ e }: { e: Configuracao["empresa"] }) {
  return (
    <div className="card max-w-3xl p-6">
      <ActionForm action={salvarEmpresaAction} manterValores>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Nome do evento" dica="Ex.: Festival de Parintins 2027. Sai em destaque no bilhete"><input name="nome" required minLength={3} defaultValue={e.nome} className="input" /></Campo>
          <LogoCampo key={e.logoUrl} atual={e.logoUrl} />
          <div className="border-t border-slate-100 pt-4 sm:col-span-2">
            <h2 className="font-bold">Empresa que organiza</h2>
            <p className="text-sm text-slate-500">Quem vende a passagem. Sai no bilhete e assina o recibo.</p>
            {e.razaoSocial === e.nome && <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">O nome da empresa está igual ao do evento. Se a empresa tem outro nome, troque aqui embaixo.</p>}
          </div>
          <Campo label="Nome da empresa (ou da pessoa)"><input name="razaoSocial" required minLength={3} defaultValue={e.razaoSocial} className="input" /></Campo>
          <Campo label="CPF ou CNPJ"><input name="cnpj" defaultValue={e.cnpj} className="input" /></Campo>
          <Campo label="Telefone / WhatsApp"><input name="telefone" type="tel" defaultValue={e.telefone} className="input" /></Campo>
          <Campo label="E-mail"><input name="email" type="email" required defaultValue={e.email} className="input" /></Campo>
          <Campo label="Endereço" className="sm:col-span-2"><input name="endereco" defaultValue={e.endereco} className="input" placeholder="Rua, número, bairro, cidade/UF" /></Campo>
          <Campo label="O que tem a bordo (opcional, separado por vírgula)" className="sm:col-span-2" dica="Aparece no bilhete. Ex.: água, lanche, colete"><input name="beneficios" defaultValue={e.beneficios.join(", ")} className="input" /></Campo>
        </div>
      </ActionForm>
    </div>
  );
}

type Hist = Awaited<ReturnType<typeof historicoDescontos>>;

function Valores({ v, historico }: { v: Configuracao["valores"]; historico: Hist }) {
  const tipos: TipoPassageiro[] = ["INTEIRA", "CRIANCA", "IDOSO", "ESTUDANTE", "PCD", "COLO"];
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,48rem)_1fr]">
      <div className="card p-6">
        <ActionForm action={salvarValoresAction}>
          <h2 className="mb-1 font-bold">Descontos por tipo de passageiro</h2>
          <p className="mb-3 text-sm text-slate-500">O desconto incide sobre a tarifa de tabela, antes da taxa de embarque. Vale para vendas novas.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {tipos.map((t) => (
              <div key={t} className="rounded-xl border border-slate-200 p-3">
                <Campo label={`${label(t)}: desconto (%)`}>
                  <input name={`desc-${t}`} type="number" min={0} max={100} step="0.5" defaultValue={Math.round((v.descontos[t] ?? 0) * 1000) / 10} className="input" />
                </Campo>
                {t === "COLO" ? <p className="mt-2 text-xs text-slate-500">Sempre isento da taxa e sem poltrona.</p> :
                  <Checkbox name={`taxa-${t}`} label="Isento da taxa de embarque" defaultChecked={v.isentosTaxa[t]} />}
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            O preço da inteira fica em cada <Link href="/admin/viagens" className="font-semibold text-rio-700 hover:underline">viagem</Link>.
          </p>

          <h2 className="mt-6 mb-3 font-bold">Cancelamento</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Campo label="Sem multa até (horas antes da saída)"><input name="horasCancelamentoSemMulta" type="number" min={0} defaultValue={v.horasCancelamentoSemMulta} className="input" /></Campo>
            <Campo label="Multa depois desse prazo (%)"><input name="multaCancelamentoPct" type="number" min={0} max={100} step="0.5" defaultValue={v.multaCancelamentoPct} className="input" /></Campo>
          </div>

          <input type="hidden" name="taxaSistemaPct" value={v.taxaSistemaPct} />
        </ActionForm>
      </div>
      <div className="card h-fit overflow-x-auto">
        <h2 className="p-5 font-bold">Histórico de descontos</h2>
        {historico.length === 0 ? (
          <p className="px-5 pb-5 text-sm text-slate-500">Nenhuma alteração registrada.</p>
        ) : (
          <table className="table-base">
            <thead><tr><th>Quando</th><th>Tipo</th><th>De → para</th><th>Quem</th></tr></thead>
            <tbody>
              {historico.map((h, i) => (
                <tr key={i}>
                  <td className="whitespace-nowrap">{dateTime(h.alterado_em)}</td>
                  <td>{label(h.tipo)}</td>
                  <td className="whitespace-nowrap tabular-nums">{h.percentual_anterior ?? "—"}% → {h.percentual_novo}%</td>
                  <td>{h.perfis?.nome ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Bilhete({ b }: { b: Configuracao["bilhete"] }) {
  return (
    <div className="card max-w-3xl p-6">
      <ActionForm action={salvarBilheteAction} submit="Salvar modelo">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Largura da bobina">
            <select name="larguraMm" defaultValue={String(b.larguraMm)} className="input">
              <option value="80">80 mm (padrão)</option>
              <option value="58">58 mm (impressora compacta)</option>
            </select>
          </Campo>
          <Campo label="Título"><input name="titulo" defaultValue={b.titulo} className="input" /></Campo>
          <input type="hidden" name="localEmbarque" value={b.localEmbarque} />
          <Campo label="Horário de embarque: minutos antes da saída"><input name="antecedenciaEmbarqueMin" type="number" min={0} max={240} defaultValue={b.antecedenciaEmbarqueMin} className="input" /></Campo>
        </div>
        <fieldset className="mt-4 grid gap-2 sm:grid-cols-2">
          <legend className="label">Mostrar no bilhete</legend>
          <Checkbox name="mostrarLogo" label="Logo da empresa" defaultChecked={b.mostrarLogo} />
          <Checkbox name="mostrarValores" label="Valores (total, passagem, taxa)" defaultChecked={b.mostrarValores} />
          <Checkbox name="mostrarQr" label="QR Code de embarque" defaultChecked={b.mostrarQr} />
          <Checkbox name="mostrarBeneficios" label="Benefícios a bordo" defaultChecked={b.mostrarBeneficios} />
        </fieldset>
        <Campo label="Mensagens do rodapé (uma por linha, até 6)" className="mt-4">
          <textarea name="mensagens" rows={4} defaultValue={b.mensagens.join("\n")} className="input" />
        </Campo>
        <p className="mt-3 text-xs text-slate-500">
          Reimpressões feitas pelo balcão saem marcadas como “2ª VIA”. O QR Code é o que o conferente lê no embarque: desligue só se o embarque for conferido por lista.
        </p>
      </ActionForm>
    </div>
  );
}

function Pagamento({ pix }: { pix: ConfigPix }) {
  const r = pix.recebedor;
  const teste = r ? brCodePix(r, { valor: 1, txid: "TESTE" }) : null;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,40rem)_1fr]">
      <div className="card p-6">
        <h2 className="mb-1 font-bold">Chave PIX que recebe as vendas</h2>
        <p className="mb-4 text-sm text-slate-500">
          Na venda por PIX, o sistema mostra um QR Code com o valor exato para o cliente pagar na hora.
        </p>
        <ActionForm action={salvarPixAction} submit="Salvar dados do PIX">
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo label="Tipo de chave">
              <select name="pixTipo" defaultValue={r?.tipo ?? "CNPJ"} className="input">
                {TIPOS_CHAVE_PIX.map((t) => <option key={t.valor} value={t.valor}>{t.rotulo}</option>)}
              </select>
            </Campo>
            <Campo label="Chave PIX" dica="Ex.: 00.000.000/0001-00, (92) 99999-9999 ou e-mail">
              <input name="pixChave" required defaultValue={r?.chave} className="input" />
            </Campo>
            <Campo label="Nome do recebedor" dica="Como aparece no banco. Até 25 letras, sem acento.">
              <input name="pixNome" required maxLength={60} defaultValue={r?.nome} className="input" placeholder="NOME COMO NO BANCO" />
            </Campo>
            <Campo label="Cidade do recebedor" dica="Até 15 letras.">
              <input name="pixCidade" required maxLength={40} defaultValue={r?.cidade} className="input" placeholder="MANAUS" />
            </Campo>
            <input type="hidden" name="horasConfirmacao" value={pix.horasConfirmacao} />
          </div>
        </ActionForm>
      </div>
      <div className="card h-fit p-6 text-center">
        {teste ? (
          <>
            <h2 className="font-bold">Teste antes de abrir as vendas</h2>
            <p className="mt-1 text-sm text-slate-500">Pague R$ 1,00 com este QR e confira se caiu na conta certa, com o nome certo.</p>
            <div className="mx-auto mt-4 w-fit rounded-2xl border border-slate-200 p-3"><QR value={teste} size={180} /></div>
            <p className="mt-3 font-mono text-[10px] break-all text-slate-500">{teste}</p>
          </>
        ) : (
          <p className="text-sm text-slate-500">
            Sem chave cadastrada, a venda por PIX funciona, mas sem o QR Code com o valor.
          </p>
        )}
      </div>
    </div>
  );
}
