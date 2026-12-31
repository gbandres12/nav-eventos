import { Suspense } from "react";
import { Armchair, Receipt, Ship, Wallet } from "lucide-react";
import { Logo } from "@/components/ui";
import { PLATAFORMA } from "@/lib/plataforma";
import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar" };

const O_QUE_FAZ = [
  { i: Ship, t: "Lanchas e viagens, com ida e volta criadas juntas" },
  { i: Armchair, t: "Mapa de poltronas em cada viagem" },
  { i: Receipt, t: "Bilhetes e recibo em PDF com a sua marca" },
  { i: Wallet, t: "Despesas e resultado do evento" },
];

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="wave-bg hidden flex-col justify-between bg-rio-950 p-12 text-white lg:flex">
        <p className="text-xl font-extrabold">{PLATAFORMA}</p>
        <div>
          <h2 className="max-w-md text-4xl leading-tight font-extrabold">Passagens de lancha para o seu evento</h2>
          <ul className="mt-8 space-y-4">
            {O_QUE_FAZ.map(({ i: Icone, t }) => (
              <li key={t} className="flex items-center gap-3 text-rio-100">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10"><Icone size={20} /></span> {t}
              </li>
            ))}
          </ul>
        </div>
        <span />
      </section>
      <section className="flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="inline-flex justify-center"><Logo /></div>
            <h1 className="mt-4 text-2xl font-black tracking-tight text-rio-950">Entrar</h1>
            <p className="mt-1 text-sm text-slate-500">Use o e-mail e a senha do seu cadastro.</p>
          </div>
          <div className="card border border-slate-200/80 bg-white p-6 shadow-xl sm:p-8">
            <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-slate-100" />}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </section>
    </main>
  );
}
