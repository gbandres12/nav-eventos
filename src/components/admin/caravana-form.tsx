import type { Caravana } from "@/lib/data/eventos";
import { salvarCaravanaAction } from "@/lib/eventos-actions";
import { ActionForm, Campo, Checkbox } from "./action-form";

export function CaravanaForm({ c }: { c?: Caravana }) {
  return (
    <ActionForm action={salvarCaravanaAction} submit={c ? "Salvar" : "Criar caravana"} manterValores className="mt-4">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Campo label="Nome da caravana"><input name="nome" required minLength={2} defaultValue={c?.nome} className="input" /></Campo>
        <Campo label="Quem paga" className="lg:col-span-2">
          <select name="pagamento" defaultValue={c?.pagamento ?? "GRUPO"} className="input">
            <option value="GRUPO">O responsável paga por todos (um recibo só)</option>
            <option value="INDIVIDUAL">Cada um paga o seu (um recibo por pessoa ou família)</option>
          </select>
        </Campo>
        <Campo label="Responsável"><input name="responsavelNome" required minLength={2} defaultValue={c?.responsavelNome} className="input" /></Campo>
        <Campo label="CPF ou CNPJ"><input name="responsavelDocumento" defaultValue={c?.responsavelDocumento} className="input" /></Campo>
        <Campo label="Telefone"><input name="responsavelTelefone" type="tel" defaultValue={c?.responsavelTelefone} className="input" /></Campo>
        <Campo label="Observação" className="sm:col-span-2 lg:col-span-3"><input name="observacao" defaultValue={c?.observacao} className="input" /></Campo>
      </div>
      {c && <div className="mt-4"><Checkbox name="ativa" label="Aceita novas vendas" defaultChecked={c.ativa} /></div>}
    </ActionForm>
  );
}
