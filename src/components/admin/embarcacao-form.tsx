import { ActionForm, Campo } from "./action-form";
import { salvarEmbarcacaoAction } from "@/lib/admin-actions";
import type { Embarcacao } from "@/lib/types";

/** Edição dos dados da lancha (o cadastro novo, já com as poltronas, é LanchaNovaForm) */
export function EmbarcacaoForm({ e }: { e: Embarcacao }) {
  return (
    <ActionForm action={salvarEmbarcacaoAction} submit="Salvar dados" manterValores>
      <input type="hidden" name="id" value={e.id} />
      <input type="hidden" name="tipo" value={e.tipo} />
      <input type="hidden" name="capacidadeCargaKg" value={e.capacidadeCargaKg} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Campo label="Nome" className="sm:col-span-2"><input name="nome" required defaultValue={e.nome} className="input" /></Campo>
        <Campo label="Situação">
          <select name="status" defaultValue={e.status} className="input">
            <option value="ATIVA">Ativa</option>
            <option value="MANUTENCAO">Em manutenção</option>
            <option value="INATIVA">Inativa</option>
          </select>
        </Campo>
        <Campo label="Lotação (passageiros)" dica="Conta também criança de colo">
          <input name="capacidadePassageiros" type="number" min={1} required defaultValue={e.capacidadePassageiros} className="input" />
        </Campo>
        <Campo label="Inscrição na Capitania (opcional)" className="sm:col-span-2"><input name="inscricaoCapitania" defaultValue={e.inscricaoCapitania} className="input" /></Campo>
        <Campo label="Ano (opcional)"><input name="ano" type="number" min={1950} max={2100} defaultValue={e.ano} className="input" /></Campo>
        <Campo label="Comprimento em metros (opcional)"><input name="comprimentoM" type="number" min={0} step="0.1" defaultValue={e.comprimentoM} className="input" /></Campo>
        <Campo label="Descrição da lancha (opcional)" className="sm:col-span-2 lg:col-span-4" dica="Sai no bilhete, para o passageiro reconhecer a lancha"><input name="descricao" maxLength={120} defaultValue={e.descricao} className="input" placeholder="Ex.: Lancha expressa azul e branca, com ar-condicionado" /></Campo>
        <Campo label="Observação interna (não sai no bilhete)" className="sm:col-span-2 lg:col-span-4"><input name="observacao" defaultValue={e.observacao} className="input" /></Campo>
      </div>
      <label className="mt-5 flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm">
        <input type="checkbox" name="assentoLivre" defaultChecked={e.assentoLivre} className="mt-0.5 size-4" />
        <span>
          <span className="font-semibold">Assento livre</span>
          <span className="block text-xs text-slate-500">Sem poltrona numerada: cada um senta onde quiser. Deixe desmarcado para escolher a poltrona na venda.</span>
        </span>
      </label>
    </ActionForm>
  );
}
