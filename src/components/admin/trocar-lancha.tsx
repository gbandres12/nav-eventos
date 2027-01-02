import { ActionForm, Campo } from "./action-form";
import { trocarLanchaAction } from "@/lib/admin-actions";

export function TrocarLancha({ viagemId, atual, lanchas, vendidas }: { viagemId: string; atual: string; lanchas: { id: string; nome: string; lugares: number }[]; vendidas: number }) {
  return (
    <details className="no-print card mt-6 p-5">
      <summary className="cursor-pointer font-bold">Trocar a lancha desta viagem</summary>
      <p className="mt-2 mb-4 text-sm text-slate-500">
        Para pane ou manutenção da {atual}. Cada passageiro fica na poltrona de mesmo número; se ela não existir na outra lancha, vai para a primeira livre.
      </p>
      {lanchas.length === 0 ? (
        <p className="text-sm text-slate-500">Nenhuma outra lancha ativa. Cadastre a substituta em Lanchas.</p>
      ) : (
        <ActionForm action={trocarLanchaAction} submit="Trocar lancha" confirmar={vendidas ? `Há ${vendidas} passageiro(s) nesta viagem. Depois da troca, envie o bilhete de novo para eles. Trocar?` : undefined}>
          <input type="hidden" name="id" value={viagemId} />
          <Campo label="Nova lancha" className="sm:max-w-sm">
            <select name="embarcacaoId" required defaultValue="" className="input">
              <option value="" disabled>Escolha</option>
              {lanchas.map((l) => <option key={l.id} value={l.id}>{l.nome} · {l.lugares} lugares</option>)}
            </select>
          </Campo>
        </ActionForm>
      )}
    </details>
  );
}
