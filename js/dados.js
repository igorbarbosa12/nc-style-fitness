/* NC Style Fitness — DADOS DA LOJA
   Aqui você muda WhatsApp, horário, avisos e categorias.
   Os produtos vêm do banco (painel admin.html).
*/

/* ============================================================
   CONFIGURAÇÃO
   ============================================================ */
const WHATSAPP  = "5592994529440";            // 55 + DDD + número
const INSTAGRAM = "https://instagram.com/nc_stylefitness";

/* Informações do rodapé e da faixa de números.
   Deixe "" (vazio) pra esconder o que não quiser mostrar. */
const LOJA = {
  horario:   "",
  pagamento: "Pix, cartão de crédito e débito, e dinheiro",
  anos:      "",         // anos de loja
  clientes:  "",         // clientes atendidas
  demo:      false       // true = mostra no rodapé que é site de demonstração
};

/* Mensagens da faixa do topo (vão alternando) */
const AVISOS = [
  "Faça seu pedido direto pelo WhatsApp",
  "Moda fitness feminina e masculina",
  "Do treino ao look casual"
];

/* Áreas da loja e as categorias de cada uma. O painel também usa essa lista. */
const GRUPOS = {
  feminino:   { nome:"Fitness Feminino",   foto:"img/fotos/cat-feminino.webp",
                cats:["Conjunto de Leg","Conjunto de Short","Macaquinho","Macacão","Cropped","Blusa Feminina","Blusa de Tule"] },
  masculino:  { nome:"Fitness Masculino",  foto:"img/fotos/cat-masculino.webp",
                cats:["Camisa Masculina","Short Masculino"] },
  /* moda casual: separada do fitness. O site separa pela área, então o mesmo nome
     de categoria (ex.: "Calça") pode existir em mais de uma área sem misturar */
  "casual-feminino":  { nome:"Casual Feminino",
                cats:["Vestido","Blusa","Calça","Saia","Short","Conjunto de Calça","Conjunto de Short","Conjunto de Saia",
                       "Conjunto","Macaquinho","Macacão"] },   // "Conjunto" fica até a tia passar as peças antigas pros novos
  "casual-masculino": { nome:"Casual Masculino",
                cats:["Camisa","Camiseta","Bermuda","Calça"] },
  praia:      { nome:"Moda Praia", foto:"img/fotos/cat-moda-praia.webp",
                cats:["Biquíni"] },
  acessorios: { nome:"Acessórios", foto:"img/fotos/cat-acessorios.webp",
                cats:["Garrafas","Meias","Boné"] }
};

/* "Navegue pelas categorias" na página inicial.
   Com 6 itens vira mosaico (o 1º e o 4º ficam altos). Item sem peça no site some sozinho.
   A foto de cada quadro é a capa da peça mais nova daquela categoria (muda sozinha).
   foto: opcional, pra fixar uma foto no quadro em vez de usar a das peças
   link: área (feminino, masculino, casual-feminino, casual-masculino, praia, acessorios) ou "área/Categoria" (igual à lista acima)
   pos:  que parte da foto aparece no quadro ("50% 20%" = meio, mais pra cima) */
const CATEGORIAS_INICIO = [
  { nome:"Conjuntos de leg",   link:"feminino/Conjunto de Leg",   pos:"50% 30%" },
  { nome:"Conjuntos de short", link:"feminino/Conjunto de Short", pos:"50% 62%" },
  { nome:"Cropped",            link:"feminino/Cropped",           pos:"50% 30%" },
  { nome:"Macaquinhos",        link:"feminino/Macaquinho",        pos:"50% 30%" },
  { nome:"Masculino",          link:"masculino",                  pos:"50% 22%", foto:"img/fotos/masculino.webp" },
  { nome:"Acessórios",         link:"acessorios",                 pos:"50% 50%" }
];

/* "Veja no corpo" na página inicial: vídeos da loja (fora os das peças).
   Os vídeos que você coloca em cada peça pelo painel aparecem primeiro, com o preço.
   src: vídeo .mp4 (leve: uns 10 s, sem som)   capa: imagem antes de tocar
   link: área ou "área/Categoria" (igual à lista acima) */
const VIDEOS_INICIO = [
  { titulo:"Macacão com jaqueta",  src:"video/look-1.mp4", capa:"video/look-1.webp", link:"feminino/Macacão" },
  { titulo:"Conjuntos no treino",  src:"video/look-2.mp4", capa:"video/look-2.webp", link:"feminino/Conjunto de Short" },
  { titulo:"Conjunto short preto", src:"video/look-3.mp4", capa:"video/look-3.webp", link:"feminino/Conjunto de Short" }
];

/* Avaliações de clientes (a seção só aparece quando tiver pelo menos uma).
   Só avaliação de verdade, com autorização da cliente (ex.: print do WhatsApp).
   nota é opcional (1 a 5). Exemplo:
   { nome:"Ana Paula", cidade:"Nhamundá", texto:"Amei o conjunto, o tecido é ótimo!", nota:5 }, */
const AVALIACOES = [
];

/* Até quantas peças no estoque aparece o selo "Últimas peças" */
const POUCAS_PECAS = 3;

/* ============================================================
   PRODUTOS — vêm do banco (cadastrados no painel admin.html)
   ============================================================ */
let PRODUTOS = [];

async function carregarProdutosDoBanco(){
  const { data, error } = await sb
    .from("produtos")
    .select("*, variacoes(*)")
    .eq("ativo", true)
    .order("criado_em", { ascending:false });
  if(error) throw error;

  /* O que acabou não aparece no site: peça sem nenhuma unidade sai da lista, e cor ou
     tamanho que acabou some da peça. No painel tudo continua guardado pra repor depois. */
  PRODUTOS = data.map(p => {
    const cores = [], tams = [], esgotado = [], precos = {}, livre = new Set();
    let total = 0;
    p.variacoes.sort((a,b) => a.id - b.id).forEach(v => {
      if(v.estoque <= 0) return;
      if(!cores.some(c => c[0] === v.cor)) cores.push([v.cor, v.cor_hex]);
      if(!tams.includes(v.tamanho)) tams.push(v.tamanho);
      if(v.preco != null) precos[v.tamanho] = Number(v.preco);
      livre.add(v.cor + "|" + v.tamanho);
      total += v.estoque;
    });
    /* tamanho que ainda tem em outra cor, mas acabou nessa */
    cores.forEach(([c]) => tams.forEach(t => { if(!livre.has(c + "|" + t)) esgotado.push(c + "|" + t); }));
    return {
      id: p.id, nome: p.nome, descricao: p.descricao || "", cat: p.categoria, grupo: p.grupo,
      preco: Number(p.preco), precoAntigo: p.preco_antigo ? Number(p.preco_antigo) : null,
      foto: p.fotos[0] || "", fotos: p.fotos, fotoCores: p.foto_cores || {}, video: p.video || "",
      novo: p.novo, maisVendido: p.mais_vendido,
      cores, tams, esgotado,
      precos: Object.keys(precos).length ? precos : null,
      semEstoque: total === 0,
      poucas: total > 0 && total <= POUCAS_PECAS
    };
  }).filter(p => !p.semEstoque);
}

/* Desenhos provisórios por categoria (aparecem só em produto sem foto) */
const ICONES = {
  "Conjunto de Leg":"M36 10h6q8 10 16 0h6l2 22q-16 5-32 0Z M34 38H66L69 92H56L50 58L44 92H31Z",
  "Conjunto de Short":"M36 14h6q8 10 16 0h6l2 22q-16 5-32 0Z M30 46H70L75 80H56L50 64L44 80H25Z",
  "Conjunto de Calça":"M36 10h6q8 10 16 0h6l2 22q-16 5-32 0Z M34 38H66L69 92H56L50 58L44 92H31Z",
  "Conjunto de Saia":"M36 12h6q8 10 16 0h6l2 22q-16 5-32 0Z M35 42H65L76 86H24Z",
  "Macaquinho":"M36 12H44Q50 22 56 12H64L66 44L74 80H54L50 62L46 80H26L34 44Z",
  "Macacão":"M37 8H44Q50 17 56 8H63L65 38L69 92H56L50 56L44 92H31L35 38Z",
  "Cropped":"M30 22L38 22Q50 36 62 22L70 22L74 62Q50 70 26 62Z",
  "Blusa Feminina":"M38 18L24 26L16 42L28 47L32 40V84H68V40L72 47L84 42L76 26L62 18Q50 28 38 18Z",
  "Blusa de Tule":"M38 14L22 20L8 62L18 65L32 36V86H68V36L82 65L92 62L78 20L62 14Q50 24 38 14Z",
  "Camisa Masculina":"M35 16L20 24L12 42L25 48L29 40V86H71V40L75 48L88 42L80 24L65 16Q50 26 35 16Z",
  "Short Masculino":"M26 24H74L80 74H56L50 50L44 74H20Z M26 32H74",
  "Biquíni":"M28 20L48 23L38 42Z M52 23L72 20L62 42Z M48 23Q50 21 52 23 M26 58H74L58 80H42Z",
  "Garrafas":"M42 8H58V18H42Z M38 20H62Q66 24 66 30V86Q66 90 62 90H38Q34 90 34 86V30Q34 24 38 20Z M34 42H66",
  "Meias":"M40 12H60V58L74 70Q80 78 72 84L50 88Q36 88 40 76Z M40 22H60",
  "Boné":"M20 62Q22 30 50 28Q78 30 80 62Z M20 62Q8 64 6 70Q30 72 50 62 M50 28V62"
};
