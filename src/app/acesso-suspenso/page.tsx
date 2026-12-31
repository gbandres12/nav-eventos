import { Clock, ShieldAlert } from "lucide-react";
import { logoutAction } from "@/app/login/actions";
import { contaAguardando } from "@/lib/data/clientes";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Acesso ao sistema" };

export default async function AcessoSuspenso() {
  const { data } = await (await createClient()).auth.getClaims();
  const aguardando = !!data?.claims?.sub && (await contaAguardando(data.claims.sub));
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <div className="card max-w-md p-8 text-center">
        {aguardando ? <Clock className="mx-auto text-rio-600" size={40} /> : <ShieldAlert className="mx-auto text-amber-500" size={40} />}
        <h1 className="mt-4 text-xl font-bold">{aguardando ? "Conta criada!" : "Acesso suspenso"}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {aguardando
            ? "Falta só a liberação do seu acesso. Depois disso, entre com o mesmo e-mail e a mesma senha."
            : "Seu usuário ou a conta da sua empresa não está ativa. Fale com quem liberou o seu acesso."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          {/* <a>, e não <Link>: recarrega de verdade, sem o cache do navegador */}
          {aguardando && <a href="/admin" className="btn-primary">Já fui liberado</a>}
          <form action={logoutAction}><button className={aguardando ? "btn border border-slate-300 bg-white" : "btn-primary"}>Sair</button></form>
        </div>
      </div>
    </main>
  );
}
