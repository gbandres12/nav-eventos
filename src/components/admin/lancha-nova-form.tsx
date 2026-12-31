"use client";

import { useState } from "react";
import { ActionForm, Campo } from "./action-form";
import { criarLanchaAction } from "@/lib/admin-actions";

const limite = (v: string, max: number) => Math.min(max, Math.max(0, Math.round(Number(v)) || 0));

export function LanchaNovaForm() {
  const [livre, setLivre] = useState(false);
  const [fileiras, setFileiras] = useState("10");
  const [esq, setEsq] = useState("2");
  const [dir, setDir] = useState("2");
  const [f, e, d] = [limite(fileiras, 60), limite(esq, 4), limite(dir, 4)];
  const total = f * (e + d);

  return (
    <div className="card max-w-3xl p-6">
      <ActionForm action={criarLanchaAction} submit="Cadastrar lancha" manterValores>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Nome da lancha"><input name="nome" required minLength={2} className="input" /></Campo>
          <Campo label="Inscrição na Capitania (opcional)"><input name="inscricaoCapitania" className="input" /></Campo>
          <Campo label="Descrição da lancha (opcional)" className="sm:col-span-2" dica="Sai no bilhete, para o passageiro reconhecer a lancha"><input name="descricao" maxLength={120} className="input" placeholder="Ex.: Lancha expressa azul e branca, com ar-condicionado" /></Campo>
        </div>
        <fieldset className="mt-5">
          <legend className="label">Poltronas</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              [false, "Numeradas", "Você escolhe a poltrona de cada passageiro"],
              [true, "Assento livre", "Cada um senta onde quiser"],
            ].map(([v, t, desc]) => (
              <label key={String(v)} className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${livre === v ? "border-rio-600 bg-rio-50" : "border-slate-200"}`}>
                <input type="radio" name="poltronas" value={v ? "livre" : "numeradas"} checked={livre === v} onChange={() => setLivre(v as boolean)} className="mt-0.5 h-4 w-4 accent-rio-700" />
                <span><span className="block text-sm font-semibold">{t}</span><span className="block text-xs text-slate-500">{desc}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        {!livre && (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <Campo label="Fileiras"><input name="fileiras" type="number" min={1} max={60} required value={fileiras} onChange={(x) => setFileiras(x.target.value)} className="input" /></Campo>
              <Campo label="Poltronas à esquerda"><input name="esquerda" type="number" min={1} max={4} required value={esq} onChange={(x) => setEsq(x.target.value)} className="input" /></Campo>
              <Campo label="Poltronas à direita"><input name="direita" type="number" min={1} max={4} required value={dir} onChange={(x) => setDir(x.target.value)} className="input" /></Campo>
            </div>
            <div className="mt-4 rounded-xl bg-rio-50 p-4">
              <p className="mb-3 text-sm font-semibold text-rio-900">{total} poltronas. Cada fileira fica assim:</p>
              <div className="flex gap-1.5">
                {Array.from({ length: e + 1 + d }, (_, c) =>
                  c === e ? <span key={c} className="grid h-9 w-12 place-items-center text-[11px] text-slate-500">corredor</span> : <span key={c} className="grid h-9 w-9 place-items-center rounded-md border border-rio-300 bg-white text-xs font-bold text-rio-800">1{"ABCDEFGH"[c < e ? c : c - 1]}</span>,
                )}
              </div>
            </div>
          </>
        )}
        <Campo label={livre ? "Quantos passageiros leva" : "Lotação (opcional)"} className="mt-5 sm:max-w-xs" dica={livre ? undefined : `Em branco, vale o número de poltronas (${total}). A lotação conta também criança de colo.`}>
          <input name="lotacao" type="number" min={1} max={1000} required={livre} className="input" />
        </Campo>
      </ActionForm>
    </div>
  );
}
