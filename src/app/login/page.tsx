import { Suspense } from "react";
import { TelaEntrada } from "@/components/tela-entrada";
import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <TelaEntrada titulo="Entrar" subtitulo="Use o e-mail e a senha do seu cadastro.">
      <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-slate-100" />}>
        <LoginForm />
      </Suspense>
    </TelaEntrada>
  );
}
