import { TelaEntrada } from "@/components/tela-entrada";
import { CriarContaForm } from "./criar-conta-form";

export const metadata = { title: "Criar conta" };

export default function CriarContaPage() {
  return (
    <TelaEntrada titulo="Criar conta" subtitulo="Cadastre o seu evento e crie a sua senha.">
      <CriarContaForm />
    </TelaEntrada>
  );
}
