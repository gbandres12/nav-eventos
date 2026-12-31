import type { Configuracao, StatusEncomenda } from "./types";

/** Valem enquanto o cliente não cadastrar os dele. Sempre em branco ou neutros: nada de um cliente aparece para outro. */
export const CONFIG_PADRAO: Configuracao = {
  empresa: {
    nome: "Minha empresa",
    razaoSocial: "",
    cnpj: "",
    telefone: "",
    endereco: "",
    whatsapps: [],
    whatsapp: "",
    email: "",
    tipoServico: "",
    beneficios: [],
    minutosReservaSite: 30,
  },
  valores: {
    descontos: { INTEIRA: 0, CRIANCA: 0.5, COLO: 1, IDOSO: 0.5, ESTUDANTE: 0.5, PCD: 1 },
    isentosTaxa: { INTEIRA: false, CRIANCA: true, COLO: true, IDOSO: true, ESTUDANTE: false, PCD: true },
    multaCancelamentoPct: 10,
    horasCancelamentoSemMulta: 24,
    taxaSistemaPct: 3,
  },
  bilhete: {
    larguraMm: 80,
    titulo: "CARTÃO DE EMBARQUE",
    mostrarLogo: true,
    mostrarValores: true,
    mostrarQr: true,
    mostrarBeneficios: true,
    localEmbarque: "A confirmar",
    antecedenciaEmbarqueMin: 60,
    mensagens: [
      "Para o embarque, apresente este bilhete impresso ou digital.",
      "Chegue com pelo menos 1 hora de antecedência ao local de embarque.",
    ],
  },
};

export const FLUXO_ENCOMENDA: StatusEncomenda[] = ["RECEBIDA", "EMBARCADA", "EM_TRANSITO", "DISPONIVEL_RETIRADA", "ENTREGUE"];
