"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function loginAction(
  _prevState: { erro?: string } | null,
  formData: FormData
) {
  const email = (formData.get("email") as string)?.trim();
  const password = formData.get("password") as string;
  const redirectTo = (formData.get("redirectTo") as string) || "/admin";

  if (!email || !password) {
    return { erro: "Por favor, preencha o e-mail e a senha." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { erro: "E-mail ou senha incorretos. Verifique suas credenciais." };
  }

  // O dono da plataforma começa pela visão master
  if (redirectTo === "/admin") {
    const { data: perfil } = await supabase.from("perfis").select("dono_plataforma").eq("id", data.user.id).maybeSingle();
    if ((perfil as { dono_plataforma?: boolean } | null)?.dono_plataforma) redirect("/admin/clientes");
  }

  redirect(/^\/(?![\/\\])/.test(redirectTo) ? redirectTo : "/admin");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
