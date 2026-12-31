"use client";

import Link from "next/link";
import { useActionState } from "react";
import { criarContaAction } from "./actions";

const CAMPOS = [
  { name: "nome", label: "Nome do evento", placeholder: "Ex.: Festa do Boi 2027", autoComplete: "off" },
  { name: "empresa", label: "Nome da empresa que organiza", placeholder: "Ex.: Expresso Turismo (ou o seu nome)", autoComplete: "organization" },
  { name: "responsavel", label: "Seu nome", placeholder: "Nome e sobrenome", autoComplete: "name" },
  { name: "telefone", label: "WhatsApp", type: "tel", placeholder: "(92) 99999-9999", autoComplete: "tel" },
  { name: "email", label: "E-mail", type: "email", placeholder: "voce@email.com", autoComplete: "email" },
] as const;

export function CriarContaForm() {
  const [state, formAction, isPending] = useActionState(criarContaAction, null);
  return (
    <form action={formAction} className="space-y-4">
      {state?.erro && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{state.erro}</div>}
      {CAMPOS.map(({ label, ...c }) => (
        <label key={c.name} className="block">
          <span className="label mb-1.5 block font-semibold text-slate-700">{label}</span>
          <input {...c} required maxLength={120} defaultValue={state?.valores[c.name] ?? ""} className="input text-base" />
        </label>
      ))}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="label mb-1.5 block font-semibold text-slate-700">Crie uma senha</span>
          <input name="senha" type="password" required minLength={8} maxLength={72} autoComplete="new-password" placeholder="8 ou mais letras e números" className="input text-base" />
        </label>
        <label className="block">
          <span className="label mb-1.5 block font-semibold text-slate-700">Repita a senha</span>
          <input name="confirmar" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className="input text-base" />
        </label>
      </div>
      <input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={isPending} className="btn btn-primary w-full py-3.5 text-base font-bold shadow-md hover:shadow-lg disabled:opacity-50">
        {isPending ? "Criando..." : "Criar minha conta"}
      </button>
      <p className="border-t border-slate-100 pt-3 text-center text-sm text-slate-600">
        Já tem conta? <Link href="/login" className="font-semibold text-rio-700 hover:underline">Entrar</Link>
      </p>
    </form>
  );
}
