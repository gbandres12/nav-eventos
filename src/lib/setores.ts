// Setores que cada cliente (empresa) contrata. Usado pelo menu, pelas páginas do painel e pela tela de clientes.
export const SETORES = [
  { id: "VENDAS", nome: "Vendas", descricao: "Vender passagens, pedidos, caixa e cancelamentos" },
  { id: "EMBARQUE", nome: "Embarque", descricao: "Leitura do QR Code na porta da lancha" },
  { id: "VIAGENS", nome: "Viagens", descricao: "Saídas, lista de passageiros e mapa de poltronas" },
  { id: "EMBARCACOES", nome: "Lanchas", descricao: "Cadastro da lancha, mapa de poltronas e cômodos" },
  { id: "ROTAS", nome: "Rotas e preços", descricao: "Linhas, preços por trecho e portos" },
  { id: "GRUPOS", nome: "Pacotes e caravanas", descricao: "Preço fechado por pessoa e grupos com responsável" },
  { id: "DESPESAS", nome: "Despesas", descricao: "Gastos do evento e de cada viagem, com o resultado" },
  { id: "RELATORIOS", nome: "Relatórios", descricao: "Vendas, por viagem, caixas e passageiros" },
  { id: "FINANCEIRO", nome: "Financeiro", descricao: "Resultado por canal, linha e vendedor" },
  { id: "EXTRAS", nome: "Viagens extras", descricao: "Acompanhamento de fretamentos avulsos" },
  { id: "FESTIVAIS", nome: "Festivais", descricao: "Páginas de festival com acréscimo de preço" },
  { id: "CONVENIOS", nome: "Convênios", descricao: "Descontos e faturamento por convênio" },
  { id: "AGENCIAS", nome: "Agências", descricao: "Agências internas e parceiras" },
  { id: "ENCOMENDAS", nome: "Encomendas", descricao: "Cadastro, etiqueta e rastreio" },
  { id: "TRIPULANTES", nome: "Tripulantes", descricao: "Equipe de bordo e escala" },
] as const;

export type Setor = (typeof SETORES)[number]["id"];

export const PACOTES: { id: string; nome: string; setores: Setor[] }[] = [
  { id: "EVENTO", nome: "Evento", setores: ["VENDAS", "EMBARQUE", "VIAGENS", "EMBARCACOES", "GRUPOS", "DESPESAS", "RELATORIOS"] },
  { id: "COMPLETO", nome: "Completo", setores: SETORES.map((s) => s.id) },
];

// O primeiro prefixo que casar vale: os mais específicos vêm antes. Rota fora da lista (painel, usuários,
// configurações) faz parte de qualquer pacote.
const ROTAS: [prefixo: string, setor: Setor][] = [
  ["/admin/relatorios/por-convenio", "CONVENIOS"],
  ["/admin/relatorios/encomendas", "ENCOMENDAS"],
  ["/admin/relatorios/porcentagem-sistema", "FINANCEIRO"],
  ["/admin/relatorios/fiscal", "FINANCEIRO"],
  ["/admin/relatorios/por-porto", "ROTAS"],
  ["/admin/relatorios/por-cidade", "ROTAS"],
  ["/admin/relatorios/por-horario", "ROTAS"],
  ["/admin/relatorios/taxa-embarque", "ROTAS"],
  ["/admin/relatorios", "RELATORIOS"],
  ["/admin/viagens/extras", "EXTRAS"],
  ["/admin/viagens", "VIAGENS"],
  ["/admin/mapa", "ROTAS"],
  ["/admin/vender/trechos", "ROTAS"],
  ["/admin/vender", "VENDAS"],
  ["/admin/passageiros", "VENDAS"],
  ["/admin/pacotes", "GRUPOS"],
  ["/admin/caravanas", "GRUPOS"],
  ["/admin/despesas", "DESPESAS"],
  ["/admin/pedidos", "VENDAS"],
  ["/admin/caixa", "VENDAS"],
  ["/admin/cancelamentos", "VENDAS"],
  ["/admin/embarque", "EMBARQUE"],
  ["/admin/embarcacoes", "EMBARCACOES"],
  ["/admin/comodos", "ROTAS"],
  ["/admin/linhas", "ROTAS"],
  ["/admin/trechos", "ROTAS"],
  ["/admin/portos", "ROTAS"],
  ["/admin/financeiro", "FINANCEIRO"],
  ["/admin/festivais", "FESTIVAIS"],
  ["/admin/convenios", "CONVENIOS"],
  ["/admin/agencias-parceiras", "AGENCIAS"],
  ["/admin/agencias", "AGENCIAS"],
  ["/admin/encomendas", "ENCOMENDAS"],
  ["/admin/tripulantes", "TRIPULANTES"],
];

export function setorDaRota(rota: string): Setor | null {
  return ROTAS.find(([p]) => rota === p || rota.startsWith(p + "/"))?.[1] ?? null;
}

export const setoresValidos = (lista: string[]): Setor[] => SETORES.map((s) => s.id).filter((id) => lista.includes(id));
