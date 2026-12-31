import "server-only";
import { create as criarQr } from "qrcode";
import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import type { PedidoPublico } from "./data/pedidos";
import { date, dateTime, label, money, time, weekday } from "./format";
import type { Configuracao } from "./types";

// Recibo e bilhetes em A4, com a logo e o emissor do cliente. Pedido ainda não pago sai como comprovante de reserva,
// sem QR Code de embarque.

const [L, A, M] = [595.28, 841.89, 48]; // largura, altura e margem
const ESCURO = rgb(0.09, 0.13, 0.2);
const CINZA = rgb(0.4, 0.45, 0.52);
const LINHA = rgb(0.85, 0.88, 0.92);
const COR = rgb(0.05, 0.36, 0.53);

/** As fontes padrão do PDF só têm letras latinas: troca o que não existe nelas (emoji, setas) em vez de quebrar */
function limpo(t: string, f: PDFFont) {
  const aceitos = new Set(f.getCharacterSet());
  return [...t.normalize("NFC").replace(/\s+/g, " ")].map((c) => (aceitos.has(c.codePointAt(0)!) ? c : "")).join("").trim();
}

type Dados = {
  pedido: PedidoPublico;
  config: Configuracao;
  logo: Uint8Array | null;
  /** Descrição da lancha, por passagem */
  lanchas: Map<string, string>;
  compradorDocumento?: string;
  pacote?: string;
  caravana?: string;
};

export async function gerarRecibo({ pedido, config, logo, lanchas, compradorDocumento, pacote, caravana }: Dados): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const forte = await pdf.embedFont(StandardFonts.HelveticaBold);
  const imagem: PDFImage | null = logo ? await pdf.embedPng(logo).catch(() => null) : null;
  const pago = pedido.status === "PAGO";
  const e = config.empresa;
  pdf.setTitle(`${pago ? "Recibo" : "Reserva"} ${pedido.numero}`);
  pdf.setAuthor(e.nome);
  pdf.setLanguage("pt-BR");

  let pg: PDFPage = pdf.addPage([L, A]);
  let y = A - M;

  /** Escreve uma linha, cortando com reticências o que não couber */
  function texto(t: string, x: number, yy: number, { f = normal, s = 10, cor = ESCURO, fim = false, max = fim ? 200 : L - M - x }: { f?: PDFFont; s?: number; cor?: typeof ESCURO; fim?: boolean; max?: number } = {}) {
    let v = limpo(t, f);
    if (f.widthOfTextAtSize(v, s) > max) {
      while (v && f.widthOfTextAtSize(`${v}...`, s) > max) v = v.slice(0, -1);
      v = `${v.trimEnd()}...`;
    }
    pg.drawText(v, { x: fim ? x - f.widthOfTextAtSize(v, s) : x, y: yy, size: s, font: f, color: cor });
  }
  const regua = (yy: number) => pg.drawLine({ start: { x: M, y: yy }, end: { x: L - M, y: yy }, thickness: 0.8, color: LINHA });
  function espaco(altura: number) {
    if (y - altura >= M + 20) return;
    pg = pdf.addPage([L, A]);
    y = A - M;
  }
  function figura(img: PDFImage, x: number, topo: number, w: number, h: number) {
    const k = Math.min(w / img.width, h / img.height);
    pg.drawImage(img, { x, y: topo - (h + img.height * k) / 2, width: img.width * k, height: img.height * k });
  }

  // Cabeçalho: logo e emissor
  const xEmissor = imagem ? M + 92 : M;
  if (imagem) figura(imagem, M, y, 78, 70);
  const maxEmissor = L - M - 150 - xEmissor;
  texto(e.nome, xEmissor, y - 14, { f: forte, s: 15, max: maxEmissor });
  let ye = y - 30;
  for (const t of [e.razaoSocial !== e.nome ? e.razaoSocial : "", e.cnpj && `CPF/CNPJ ${e.cnpj}`, e.endereco, [e.telefone, e.email].filter(Boolean).join(" · ")]) {
    if (!t) continue;
    texto(t, xEmissor, ye, { s: 9, cor: CINZA, max: maxEmissor });
    ye -= 12;
  }
  texto(pago ? "RECIBO" : "RESERVA", L - M, y - 14, { f: forte, s: 15, cor: COR, fim: true, max: 140 });
  texto(`Pedido ${pedido.numero}`, L - M, y - 30, { s: 9, cor: CINZA, fim: true, max: 140 });
  texto(date(pedido.pagamento.pagoEm && pago ? pedido.pagamento.pagoEm : pedido.createdAt), L - M, y - 42, { s: 9, cor: CINZA, fim: true, max: 140 });
  y = Math.min(ye, y - 74) - 8;
  regua(y);
  y -= 24;

  // Quem pagou e quanto
  texto(pago ? "Recebemos de" : "Reserva em nome de", M, y, { s: 9, cor: CINZA });
  texto(pago ? "Valor recebido" : "Valor a pagar", L - M, y, { s: 9, cor: CINZA, fim: true });
  y -= 17;
  texto(pedido.compradorNome, M, y, { f: forte, s: 13, max: 330 });
  texto(money(pedido.total), L - M, y - 3, { f: forte, s: 18, cor: COR, fim: true });
  y -= 14;
  const telefone = /\d{8}/.test(pedido.compradorTelefone.replace(/\D/g, "")) ? pedido.compradorTelefone : "";
  texto([compradorDocumento && `CPF/CNPJ ${compradorDocumento}`, telefone].filter(Boolean).join(" · "), M, y, { s: 9, cor: CINZA, max: 330 });
  if (pago) texto(label(pedido.pagamento.metodo), L - M, y - 4, { s: 9, cor: CINZA, fim: true });
  y -= 24;
  const extra = [pacote && `Pacote: ${pacote}`, caravana && `Caravana: ${caravana}`].filter(Boolean).join(" · ");
  if (extra) {
    texto(extra, M, y, { s: 10 });
    y -= 18;
  }

  // Passagens
  const itens = pedido.passagens.filter((p) => p.status !== "CANCELADA").sort((a, b) => a.saida.localeCompare(b.saida));
  const cabecalho = () => {
    regua(y + 12);
    texto("Referente a", M, y, { f: forte, s: 9 });
    texto("Poltrona", 400, y, { f: forte, s: 9 });
    texto("Valor", L - M, y, { f: forte, s: 9, fim: true });
    y -= 18;
  };
  cabecalho();
  for (const p of itens) {
    const antes = pg;
    espaco(32);
    if (pg !== antes) cabecalho();
    texto(p.nome, M, y, { s: 10, max: 335 });
    texto(poltrona(p.assento), 400, y, { s: 10, max: 70 });
    texto(money(p.valor + p.taxaEmbarque), L - M, y, { s: 10, fim: true });
    texto(`${p.origemCidade} a ${p.destinoCidade}, ${weekday(p.saida)} ${date(p.saida)} às ${time(p.saida)} · ${label(p.tipo)} · doc. ${p.documento}`, M, y - 12, { s: 8.5, cor: CINZA, max: 340 });
    y -= 30;
  }
  espaco(60);
  regua(y + 12);
  texto("Total", 400, y - 4, { f: forte, s: 11 });
  texto(money(pedido.total), L - M, y - 4, { f: forte, s: 11, fim: true });
  y -= 34;
  texto(
    pago ? "Este recibo comprova o pagamento das passagens acima. Não é documento fiscal." : "Reserva ainda não paga. Os bilhetes de embarque são emitidos depois do pagamento.",
    M, y, { s: 9, cor: CINZA },
  );
  y -= 30;

  // Bilhetes de embarque
  const bilhetes = pago ? itens.filter((p) => p.status === "EMITIDA" || p.status === "EMBARCADA") : [];
  const ALTURA = 208;
  if (bilhetes.length) {
    pg = pdf.addPage([L, A]);
    y = A - M;
    texto("Bilhetes de embarque", M, y - 4, { f: forte, s: 14 });
    texto("Mostre o QR Code na entrada da lancha, no celular ou impresso.", M, y - 20, { s: 9, cor: CINZA });
    y -= 36;
  }
  for (const p of bilhetes) {
    espaco(ALTURA);
    const topo = y;
    pg.drawRectangle({ x: M, y: topo - ALTURA + 14, width: L - 2 * M, height: ALTURA - 14, borderColor: LINHA, borderWidth: 1 });
    pg.drawRectangle({ x: M, y: topo - 40, width: L - 2 * M, height: 40, color: COR });
    const empresa = e.razaoSocial && e.razaoSocial !== e.nome ? e.razaoSocial : "";
    if (imagem) {
      pg.drawRectangle({ x: M + 5, y: topo - 36, width: 42, height: 32, color: rgb(1, 1, 1) });
      figura(imagem, M + 7 + (38 - imagem.width * Math.min(38 / imagem.width, 28 / imagem.height)) / 2, topo - 6, 38, 28);
    }
    const xNome = imagem ? M + 56 : M + 12;
    texto(e.nome, xNome, topo - (empresa ? 18 : 24), { f: forte, s: 11.5, cor: rgb(1, 1, 1), max: 300 });
    if (empresa) texto(empresa, xNome, topo - 31, { s: 9, cor: rgb(1, 1, 1), max: 300 });
    texto(`Pedido ${pedido.numero}`, L - M - 12, topo - 24, { s: 9, cor: rgb(1, 1, 1), fim: true });
    const x = M + 12;
    const xQr = L - M - 116;
    texto(`${p.origemCidade} a ${p.destinoCidade}`, x, topo - 62, { f: forte, s: 14, max: xQr - x - 14 });
    texto(p.nome, x, topo - 82, { f: forte, s: 11, max: xQr - x - 14 });
    texto(`Doc. ${p.documento} · ${label(p.tipo)}`, x, topo - 95, { s: 9, cor: CINZA, max: xQr - x - 14 });
    const campo = (r: string, v: string, xx: number, yy: number, max: number) => {
      texto(r, xx, yy, { s: 8, cor: CINZA, max });
      texto(v, xx, yy - 13, { f: forte, s: 11, max });
    };
    campo("Data", `${weekday(p.saida)} ${date(p.saida)}`, x, topo - 116, 105);
    campo("Saída", time(p.saida), x + 112, topo - 116, 50);
    campo("Poltrona", poltrona(p.assento), x + 170, topo - 116, 65);
    campo("Lancha", p.embarcacao, x + 242, topo - 116, xQr - x - 254);
    campo("Local de embarque", p.portoEmbarque, x, topo - 144, xQr - x - 14);
    const sobre = lanchas.get(p.id);
    if (sobre) texto(`Sobre a lancha: ${sobre}`, x, topo - 183, { s: 8.5, cor: CINZA, max: L - 2 * M - 24 });
    // QR Code desenhado quadrado a quadrado, sem imagem
    const { modules } = criarQr(p.qrToken, { errorCorrectionLevel: "M" });
    const lado = 100 / modules.size;
    for (let l = 0; l < modules.size; l++)
      for (let c = 0; c < modules.size; c++)
        if (modules.get(l, c)) pg.drawRectangle({ x: xQr + c * lado, y: topo - 52 - (l + 1) * lado, width: lado + 0.15, height: lado + 0.15, color: rgb(0, 0, 0) });
    texto(p.qrToken, xQr, topo - 164, { s: 7, cor: CINZA, max: 104 });
    y -= ALTURA;
  }

  const paginas = pdf.getPages();
  paginas.forEach((q, i) => {
    pg = q;
    texto(`Emitido em ${dateTime(new Date())}`, M, 26, { s: 8, cor: CINZA });
    texto(`${i + 1} de ${paginas.length}`, L - M, 26, { s: 8, cor: CINZA, fim: true });
  });
  return pdf.save();
}

const poltrona = (a: string) => (a === "COLO" ? "Colo" : a === "LIVRE" ? "Livre" : a);
