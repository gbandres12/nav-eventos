# Publicar

1. **GitHub:** Settings > General > Danger Zone > Change visibility > Private.
2. **Vercel:** https://vercel.com/new, importar `nav-eventos` e preencher as variáveis antes de clicar em Deploy:

   | Nome | Valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://yspqjyheeunyyahnpxfs.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase > Settings > API Keys > Publishable key |
   | `SUPABASE_SECRET_KEY` | Supabase > Settings > API Keys > Secret key (nunca em outro lugar) |
   | `NEXT_PUBLIC_PLATAFORMA_NOME` | nome da plataforma |

   Não criar `SITE_PUBLICO`, `PAGAMENTO_SIMULADO` nem `AGENCIA_SESSAO_SECRET`: ausentes, essas partes ficam desligadas.
3. **Supabase > Authentication:** em URL Configuration, pôr o endereço da Vercel em Site URL e `<endereço>/**` em Redirect
   URLs; em Sign In / Providers, desligar "Allow new users to sign up".
4. **Dono:** criar a conta em `/criar-conta` (ou Authentication > Users > Add user) e depois rodar
   `supabase/scripts/tornar-dono.sql` (se a conta veio de `/criar-conta`, ela já tem perfil: basta ativar a empresa e marcar `dono_plataforma`).

## Aviso por e-mail de conta nova

Criar conta no https://resend.com **com o mesmo e-mail do dono da plataforma** (sem domínio próprio, o Resend só entrega
para o e-mail da própria conta), gerar uma API key com permissão "Sending access" e cadastrar `RESEND_API_KEY` na Vercel
(Secret). Fazer Redeploy.
