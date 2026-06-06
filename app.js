const pixIcon = "https://cdn.centralcart.io/public/gateway-icons/icon-pix.svg";

const supportUrl = "https://wa.me/93728959768";
const redemptionSupportUrl = `${supportUrl}?text=${encodeURIComponent("Ola! Quero resgatar meu jogo da PRIME PIXEL. Usei este email na compra: ")}`;
const legoBatmanImage = "https://www.lego.com/cdn/cs/set/assets/blt18519b2b57cf2876/02_LEGO_Dinner-dark_Hero-Standard_Desktop_v02.jpg?format=webply&fit=crop&quality=75&width=1600&height=500&dpr=1";

const categoryOrder = [
  "novidades",
  "mais-vendidos",
  "ofertas",
  "corrida",
  "esportes",
  "acao",
  "rpg",
  "mundo-aberto",
  "steam",
];

const categoryProductSlugs = {
  novidades: ["crimson-desert", "forza-horizon-6", "pragmata", "lego-batman", "007-first-light"],
  "mais-vendidos": ["god-of-war", "god-of-war-ragnarok", "elden-ring", "the-last-of-us-part-i", "last-of-us-part-ii"],
  ofertas: ["persona-5-royal", "efootball-pes-2021", "guardians-of-the-galaxy", "lies-of-p", "gamebox-deluxe-1"],
  corrida: ["forza-horizon-6", "forza-horizon-5", "need-for-speed-most-wanted", "the-crew-2", "dirt-rally-2"],
  esportes: ["ea-sports-fc-25", "efootball-pes-2021", "nba-2k25", "tekken-8", "mortal-kombat-1"],
  acao: ["black-myth-wukong", "sekiro", "monster-hunter-wilds", "hades", "hollow-knight"],
  rpg: ["baldurs-gate-3", "the-witcher-3", "stardew-valley", "elden-ring", "persona-5-royal"],
  "mundo-aberto": ["cyberpunk-2077", "red-dead-redemption-2", "death-stranding-2", "mafia-the-old-country", "crimson-desert"],
  steam: ["last-of-us-part-ii", "elden-ring-nightreign", "tekken-8", "assetto-corsa-competizione", "baldurs-gate-3"],
};

const primePixelReviews = [
  {
    name: "Carlos Henrique",
    product: "Forza Horizon 6",
    time: "2 dias atras",
    title: "Forza novo ficou absurdo",
    text: "Comprei o Forza Horizon 6 e recebi tudo certinho. O jogo esta incrivel, rodou sem dor de cabeca e o suporte me respondeu rapido quando chamei no WhatsApp.",
  },
  {
    name: "Bianca Torres",
    product: "God of War Ragnarok",
    time: "4 dias atras",
    title: "Loja confiavel demais",
    text: "Primeira compra na PRIME PIXEL e deu tudo certo. Paguei no Pix, acompanhei o pedido e a entrega apareceu como prometido. Voltarei para pegar mais jogos.",
  },
  {
    name: "Rafael Nunes",
    product: "GameBox Aleatoria - Deluxe",
    time: "1 semana atras",
    title: "Surpresa boa de verdade",
    text: "Peguei a GameBox sem esperar muito e veio um jogo muito bom para minha biblioteca. Processo simples, preco justo e atendimento bem direto.",
  },
  {
    name: "Mariana Costa",
    product: "Black Myth Wukong",
    time: "1 semana atras",
    title: "Atendimento salvou",
    text: "Tive uma duvida na ativacao e o suporte explicou passo a passo. Compra tranquila, produto funcionando e a loja passou bastante confianca.",
  },
  {
    name: "Joao Vitor",
    product: "Red Dead Redemption 2",
    time: "2 semanas atras",
    title: "Preco muito bom",
    text: "Ja queria esse jogo fazia tempo e encontrei por um valor bem melhor. Pedido aprovado rapido e tudo chegou organizado na area da conta.",
  },
  {
    name: "Larissa Mendes",
    product: "Elden Ring",
    time: "2 semanas atras",
    title: "Recomendo sem medo",
    text: "Comprei Elden Ring, recebi as instrucoes direitinho e consegui jogar no mesmo dia. Site bonito, simples de usar e com suporte humano quando precisa.",
  },
];

const defaultStore = {
  version: 2,
  categories: [
    { id: "gamebox", name: "GameBox Aleatoria", description: "Pacotes surpresa com jogos para biblioteca Steam.", featured: true },
    { id: "novidades", name: "Novidades", description: "Lancamentos e titulos recentes com curadoria PRIME PIXEL.", featured: true },
    { id: "mais-vendidos", name: "Mais vendidos", description: "Jogos com maior procura entre clientes.", featured: true },
    { id: "pacotes", name: "Pacotes de jogos", description: "Combos selecionados para ampliar sua biblioteca.", featured: false },
    { id: "steam", name: "Jogos Steam", description: "Titulos digitais para ativacao e uso em conta propria.", featured: true },
    { id: "ofertas", name: "Ofertas especiais", description: "Promocoes por tempo limitado.", featured: true },
    { id: "corrida", name: "Corrida", description: "Velocidade, simulacao e experiencias arcade para jogar no PC.", featured: true },
    { id: "acao", name: "Acao", description: "Campanhas intensas, combate direto e grandes franquias digitais.", featured: true },
    { id: "rpg", name: "RPG", description: "Progressao, exploracao e narrativas longas para biblioteca Steam.", featured: true },
    { id: "esportes", name: "Esportes", description: "Futebol, luta, competicao e jogos para partidas rapidas.", featured: true },
    { id: "mundo-aberto", name: "Mundo Aberto", description: "Jogos com mapas amplos, liberdade de exploracao e alto replay.", featured: true },
  ],
  products: [
    product("gamebox-deluxe-1", "1x GameBox Aleatoria - Deluxe", "gamebox", 4, 19.9, 80, "https://cdn.centralcart.io/stores/21227/packages/e3683c95-f963-4ec1-8c17-4779fec8ff4e.png", "Receba um jogo surpresa selecionado pela equipe PRIME PIXEL. Ideal para descobrir novos titulos com baixo investimento.", 705),
    product("gamebox-deluxe-3", "3x GameBox Aleatoria - Deluxe", "gamebox", 9.9, 12, 18, "https://cdn.centralcart.io/stores/21227/packages/19c4f0f9-2a6c-454a-b098-e442d623a80d.png", "Tres selecoes surpresa com entrega automatica e melhor custo por unidade.", 765),
    product("007-first-light", "007 First Light", "novidades", 49.9, 299.9, 83, "https://cdn.centralcart.io/stores/21227/packages/faf035d3-0ef8-446f-98f5-0a295247d334.jpg", "Acao cinematografica com progressao moderna, ideal para quem busca uma campanha de alto impacto.", 3),
    product("black-myth-wukong", "Black Myth Wukong", "acao", 49.9, 279.9, 82, "https://cdn.centralcart.io/stores/21227/packages/727d9da5-a456-48a1-a4ee-9d59ae047577.jpeg", "RPG de acao com combate tecnico, ambientacao mitologica e producao premium.", 9),
    product("pragmata", "Pragmata", "novidades", 49.9, 299.9, 83, "https://cdn.centralcart.io/stores/21227/packages/768b79c6-8678-433c-a394-1b590fe8f5d2.jpeg", "Ficcao cientifica com exploracao, narrativa e visual futurista.", 12),
    product("forza-horizon-6", "Forza Horizon 6", "novidades", 49.9, 299.9, 83, "https://cdn.centralcart.io/stores/21227/packages/3323c0e8-f6cd-4ac1-8615-74bf4e94441c.jpeg", "Corridas em mundo aberto com foco em velocidade, colecao e experiencia visual.", 15),
    product("crimson-desert", "Crimson Desert", "novidades", 34.9, 349.9, 90, "https://cdn.centralcart.io/stores/21227/packages/a9318fdd-602e-4753-8347-c700626e08ad.jpeg", "Aventura de acao em mundo aberto com combates intensos e narrativa expansiva.", 6),
    product("god-of-war", "God of War", "mais-vendidos", 9.9, 199.9, 95, "https://cdn.centralcart.io/stores/21227/packages/3b08e7a2-29dd-47f5-9da3-a99d6e05a519.png", "Uma jornada narrativa com combate refinado, progressao solida e alto valor de replay.", 52),
    product("elden-ring", "Elden Ring", "mais-vendidos", 14.9, 274.9, 95, "https://cdn.centralcart.io/stores/21227/packages/7a603bc6-ed82-452f-b635-e20f3759aa60.png", "RPG de mundo aberto desafiador, com exploracao livre e direcao de arte marcante.", 41),
    product("red-dead-redemption-2", "Red Dead Redemption 2", "mais-vendidos", 14.9, 299.9, 95, "https://cdn.centralcart.io/stores/21227/packages/c42dd400-e882-4e87-8054-dd5b15c2a0cf.jpeg", "Narrativa imersiva, mundo vivo e uma das experiencias mais completas de aventura.", 30),
    product("the-last-of-us-part-i", "The Last of Us Part I", "mais-vendidos", 19.9, 249.9, 92, "https://cdn.centralcart.io/stores/21227/packages/733c65fb-f5f2-4419-8215-94c616052125.jpeg", "Drama de sobrevivencia com foco narrativo, tensao e apresentacao cinematografica.", 17),
    product("god-of-war-ragnarok", "God of War Ragnarok", "mais-vendidos", 19.9, 249.9, 92, "https://cdn.centralcart.io/stores/21227/packages/19d272c8-f61a-41f2-b066-7b7f4d6a85c0.jpeg", "Sequencia de alto impacto com combate expandido e narrativa emocional.", 21),
    product("resident-evil-requiem", "Resident Evil Requiem", "pacotes", 34.9, 349.9, 90, "https://cdn.centralcart.io/stores/21227/packages/e0dd6106-4762-4a87-a343-110d1310e2e6.jpeg", "Terror de sobrevivencia com atmosfera premium e foco em investigacao.", 8),
    product("lego-batman", "LEGO® Batman™: Legacy of the Dark Knight", "novidades", 49.9, 299.9, 83, legoBatmanImage, "Aventura LEGO em mundo aberto por Gotham City, com combate renovado, veiculos iconicos e a jornada do Batman da origem a lenda.", 11),
    product("mafia-the-old-country", "Mafia: The Old Country", "pacotes", 29.9, 299.9, 90, "https://cdn.centralcart.io/stores/21227/packages/cb04ad77-317c-4b01-94ca-fc93fdb3da0e.jpeg", "Narrativa criminal com ambientacao historica, acao e foco cinematografico.", 10),
    product("death-stranding-2", "DEATH STRANDING 2: ON THE BEACH", "pacotes", 34.9, 399.9, 91, "https://cdn.centralcart.io/stores/21227/packages/25b0ee96-acc4-460a-bef1-bac52e714979.jpeg", "Experiencia autoral com exploracao, gestao de recursos e narrativa singular.", 4),
    product("mortal-kombat-1", "Mortal Kombat 1", "pacotes", 29.9, 199.9, 85, "https://cdn.centralcart.io/stores/21227/packages/5994d5c5-b044-48fb-889a-cecf06d616f6.jpeg", "Luta competitiva com elenco forte, modos variados e apresentacao intensa.", 29),
    product("last-of-us-part-ii", "The Last of Us Part II", "steam", 24.9, 199.9, 88, "https://cdn.centralcart.io/stores/21227/packages/72c8373e-a1fb-41f9-a17c-217d463e3ba4.jpeg", "Historia madura com furtividade, acao e alto padrao tecnico.", 14),
    product("elden-ring-nightreign", "ELDEN RING NIGHTREIGN", "steam", 19.9, 199.9, 90, "https://cdn.centralcart.io/stores/21227/packages/d185f275-5598-40a3-bf7c-890445bde490.png", "Experiencia de combate e progressao focada em desafio e cooperacao.", 18),
    product("need-for-speed-most-wanted", "Need for Speed Most Wanted", "steam", 9.9, 79.9, 88, "https://cdn.centralcart.io/stores/21227/packages/b226b4de-4b8f-4657-a60e-257d6fd12697.png", "Corrida arcade com perseguicoes, velocidade e progressao acessivel.", 45),
    product("forza-horizon-5", "Forza Horizon 5", "steam", 19.9, 249.9, 92, "https://cdn.centralcart.io/stores/21227/packages/eb0e3965-129e-4ebd-8874-b8d280c8731b.png", "Mundo aberto de corrida com conteudo extenso e experiencia visual de ponta.", 37),
    product("tekken-8", "TEKKEN 8", "steam", 14.9, 299.9, 95, "https://cdn.centralcart.io/stores/21227/packages/33ad4ca8-6c7c-4a26-8d9b-973339a490e5.jpeg", "Jogo de luta tecnico, competitivo e com otima resposta de combate.", 26),
    product("persona-5-royal", "Persona 5 Royal", "ofertas", 9.9, 249.9, 96, "https://cdn.centralcart.io/stores/21227/packages/a01601c5-1f92-46b6-a5c2-bcb848eebc98.png", "JRPG estiloso com narrativa longa, personagens memoraveis e trilha marcante.", 42),
    product("efootball-pes-2021", "eFootball PES 2021", "ofertas", 14.9, 119.9, 88, "https://cdn.centralcart.io/stores/21227/packages/898f614e-9536-4bff-aee8-6b6926185d6e.png", "Futebol digital com simulacao direta e elenco amplo.", 33),
    product("guardians-of-the-galaxy", "Marvel's Guardians of the Galaxy", "ofertas", 19.9, 249.9, 92, "https://cdn.centralcart.io/stores/21227/packages/8c8fd358-31e7-4aea-b2b7-83a150be8b90.png", "Acao narrativa com humor, equipe carismatica e campanha objetiva.", 20),
    product("the-crew-2", "THE CREW 2", "ofertas", 14.9, 149.9, 90, "https://cdn.centralcart.io/stores/21227/packages/80d388be-5690-4966-bffe-d461568d8211.png", "Corridas com carros, motos, barcos e avioes em mapa aberto.", 19),
    product("lies-of-p", "Lies of P", "ofertas", 14.9, 249.9, 94, "https://cdn.centralcart.io/stores/21227/packages/2f40bc59-c017-45f2-8995-63a487b15e90.png", "Acao soulslike com combate preciso, atmosfera sombria e progressao recompensadora.", 13),
    product("cyberpunk-2077", "Cyberpunk 2077", "mundo-aberto", 24.9, 199.9, 88, steamImage(1091500), "RPG de mundo aberto com narrativa adulta, personalizacao e ambientacao futurista.", 24),
    product("the-witcher-3", "The Witcher 3: Wild Hunt", "rpg", 14.9, 129.9, 89, steamImage(292030), "RPG aclamado com campanha extensa, escolhas narrativas e exploracao densa.", 31),
    product("stardew-valley", "Stardew Valley", "rpg", 9.9, 49.9, 80, steamImage(413150), "Simulacao rural com progressao leve, cooperacao e rotina relaxante.", 44),
    product("hollow-knight", "Hollow Knight", "acao", 9.9, 46.99, 79, steamImage(367520), "Aventura metroidvania com combate preciso, exploracao e atmosfera marcante.", 39),
    product("hades", "Hades", "acao", 12.9, 73.99, 83, steamImage(1145360), "Roguelike de acao com ritmo rapido, progressao forte e excelente replay.", 28),
    product("sekiro", "Sekiro Shadows Die Twice", "acao", 19.9, 199.9, 90, steamImage(814380), "Acao tecnica com combate baseado em postura, reflexo e chefes memoraveis.", 16),
    product("baldurs-gate-3", "Baldur's Gate 3", "rpg", 34.9, 199.9, 83, steamImage(1086940), "RPG tatico com escolhas profundas, cooperacao e campanha de alto escopo.", 11),
    product("monster-hunter-wilds", "Monster Hunter Wilds", "acao", 49.9, 299.9, 83, steamImage(2246340), "Caca cooperativa com monstros, equipamentos e progressao por dominio de combate.", 8),
    product("ea-sports-fc-25", "EA Sports FC 25", "esportes", 24.9, 299.9, 92, steamImage(2669320), "Futebol digital para partidas competitivas, temporadas e modos online.", 22),
    product("nba-2k25", "NBA 2K25", "esportes", 19.9, 199.9, 90, steamImage(2878980), "Basquete digital com modos de carreira, partidas rapidas e competicao online.", 14),
    product("assetto-corsa-competizione", "Assetto Corsa Competizione", "corrida", 14.9, 149.9, 90, steamImage(805550), "Simulador de corrida com foco em GT, fisica consistente e competicao.", 25),
    product("dirt-rally-2", "DiRT Rally 2.0", "corrida", 9.9, 99.9, 90, steamImage(690790), "Rally com pistas tecnicas, controle exigente e variedade de superficies.", 27),
  ],
  coupons: [
    { code: "PRIMEPIXEL30", discountPercent: 30, active: true },
    { code: "PIX10", discountPercent: 10, active: true },
  ],
  orders: [
    { id: "PX-1092", customer: "Marcos Lima", total: 49.9, status: "Pago", date: "2026-06-01" },
    { id: "PX-1093", customer: "Ana Costa", total: 34.9, status: "Entregue", date: "2026-06-01" },
    { id: "PX-1094", customer: "Rafael Nunes", total: 14.9, status: "Pago", date: "2026-06-02" },
  ],
  gameKeys: [],
};

const state = {
  store: loadStore(),
  cart: loadJson("prime-pixel-cart-v2", []),
  localOrderIds: loadJson("prime-pixel-local-orders-v1", []),
  localOrders: [],
  customer: null,
  loading: false,
  adminAuthenticated: false,
  adminChecked: false,
  appliedCoupon: null,
  checkoutCoupon: "",
  checkoutQuote: null,
  pixPayment: null,
  orderStatus: null,
  orderPollTimer: null,
  purchasePopupOrderId: null,
  metaPixelPageKey: `${window.location.pathname}${window.location.search}${window.location.hash}`,
  metaPixelViewContentId: "",
  metaPixelCheckoutKey: "",
  metaPixelPurchases: loadJson("prime-pixel-meta-purchases-v1", []),
};

const api = {
  ready: false,
};

function product(id, name, categoryId, price, oldPrice, discountPercent, image, description, stock) {
  return {
    id,
    name,
    categoryId,
    price,
    oldPrice,
    discountPercent,
    image,
    description,
    stock,
    active: true,
    delivery: "Entrega digital imediata",
  };
}

function steamImage(appId) {
  return `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`;
}

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadStore() {
  const saved = loadJson("prime-pixel-store", null);
  return saved?.version === 2 ? saved : structuredClone(defaultStore);
}

function saveStore() {
  saveJson("prime-pixel-store", state.store);
}

async function apiRequest(path, options = {}) {
  try {
    const response = await fetch(path, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
      body: options.body && typeof options.body !== "string" ? JSON.stringify(options.body) : options.body,
    });
    const payload = response.status === 204 ? true : await response.json().catch(() => null);
    if (!response.ok) {
      api.ready = response.status !== 503;
      return { ok: false, status: response.status, error: payload?.error || "Nao foi possivel concluir a operacao." };
    }
    api.ready = true;
    return { ok: true, data: payload };
  } catch {
    api.ready = false;
    return { ok: false, status: 0, error: "Servidor indisponivel no momento." };
  }
}

async function checkAdminSession() {
  const session = await apiRequest("/api/admin/session");
  state.adminAuthenticated = Boolean(session?.data?.authenticated);
  state.adminChecked = true;
  updateAuthLink();
  return state.adminAuthenticated;
}

async function checkCustomerSession() {
  const session = await apiRequest("/api/customer/session");
  state.customer = session?.data?.customer || null;
  updateAuthLink();
  return state.customer;
}

async function syncFromApi() {
  const remote = await apiRequest("/api/bootstrap");
  if (remote?.data?.products?.length) {
    state.store = remote.data;
    state.customer = remote.data.customer || state.customer;
    await refreshLocalOrders();
    saveStore();
    renderCart();
    render();
    return;
  }
  const seeded = await apiRequest("/api/bootstrap", { method: "PUT", body: state.store });
  if (seeded?.data?.products?.length) {
    state.store = seeded.data;
    await refreshLocalOrders();
    saveStore();
    renderCart();
    render();
  }
}

function saveLocalOrderIds() {
  state.localOrderIds = [...new Set(state.localOrderIds.filter(Boolean))].slice(0, 30);
  saveJson("prime-pixel-local-orders-v1", state.localOrderIds);
}

function rememberLocalOrder(orderId) {
  if (!orderId) return;
  state.localOrderIds = [orderId, ...state.localOrderIds.filter((id) => id !== orderId)];
  saveLocalOrderIds();
}

async function refreshLocalOrders() {
  const ids = [...new Set(state.localOrderIds.filter(Boolean))];
  if (!ids.length) {
    state.localOrders = [];
    return [];
  }
  const results = await Promise.all(ids.map(async (id) => {
    const result = await apiRequest(`/api/orders/${encodeURIComponent(id)}/status`);
    return result?.ok ? result.data : null;
  }));
  state.localOrders = results.filter(Boolean);
  return state.localOrders;
}

async function persistRemote(path, method, body) {
  const payload = await apiRequest(path, { method, body });
  if (!payload?.ok) throw new Error(payload?.error || "Falha ao salvar no banco.");
  if (payload.data?.products) {
    state.store = payload.data;
    saveStore();
    renderCart();
    render();
  }
  return payload.data;
}

function saveCart() {
  state.checkoutQuote = null;
  state.pixPayment = null;
  saveJson("prime-pixel-cart-v2", state.cart);
}

function currency(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  }[char]));
}

function roundPixelValue(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

function metaContentFromProduct(item, quantity = 1) {
  return {
    value: roundPixelValue(Number(item?.price || 0) * Number(quantity || 1)),
    currency: "BRL",
    content_name: item?.name || "Produto",
    content_ids: [String(item?.id || "")].filter(Boolean),
    content_type: "product",
    num_items: Number(quantity || 1),
  };
}

function metaContentFromQuote(quote) {
  const items = quote?.items || [];
  const contentIds = items.map((item) => String(item.productId || item.id || "")).filter(Boolean);
  const contentNames = items.map((item) => item.name || item.productName || "Produto").filter(Boolean);
  return {
    value: roundPixelValue(quote?.total ?? items.reduce((sum, item) => sum + Number(item.subtotal || item.total || 0), 0)),
    currency: "BRL",
    content_name: contentNames.join(", ") || "Carrinho PRIME PIXEL",
    content_ids: contentIds,
    content_type: "product",
    num_items: items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
  };
}

function metaContentFromOrder(details) {
  const items = details?.items || [];
  const contentIds = items.map((item) => String(item.productId || item.id || "")).filter(Boolean);
  const contentNames = items.map((item) => item.productName || item.name || "Produto").filter(Boolean);
  return {
    value: roundPixelValue(details?.order?.total ?? items.reduce((sum, item) => sum + Number(item.total || 0), 0)),
    currency: "BRL",
    content_name: contentNames.join(", ") || "Pedido PRIME PIXEL",
    content_ids: contentIds,
    content_type: "product",
    num_items: items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
  };
}

function trackMetaPixel(eventName, payload = {}) {
  if (typeof window.fbq !== "function") return;
  window.fbq("track", eventName, payload);
}

function saveMetaPixelPurchases() {
  state.metaPixelPurchases = [...new Set(state.metaPixelPurchases.filter(Boolean))].slice(0, 100);
  saveJson("prime-pixel-meta-purchases-v1", state.metaPixelPurchases);
}

function trackMetaPixelPurchase(details) {
  const orderId = details?.order?.id;
  if (!orderId || !isPaidStatus(details?.order?.status)) return;
  if (state.metaPixelPurchases.includes(orderId)) return;
  trackMetaPixel("Purchase", metaContentFromOrder(details));
  state.metaPixelPurchases.unshift(orderId);
  saveMetaPixelPurchases();
}

function allProducts(includeInactive = false) {
  return state.store.products.filter((item) => includeInactive || item.active);
}

function getProduct(id) {
  return state.store.products.find((item) => item.id === id);
}

function getCategory(id) {
  return state.store.categories.find((item) => item.id === id);
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function route() {
  if (window.location.pathname.startsWith("/admin")) {
    const adminPath = window.location.pathname.replace(/\/$/, "");
    if (adminPath === "/admin") return { path: "/admin", params: new URLSearchParams() };
    if (adminPath === "/admin/produtos") return { path: "/admin/produtos", params: new URLSearchParams() };
    if (adminPath === "/admin/categorias") return { path: "/admin/categorias", params: new URLSearchParams() };
    if (adminPath === "/admin/cupons") return { path: "/admin/cupons", params: new URLSearchParams() };
    if (adminPath === "/admin/keys") return { path: "/admin/keys", params: new URLSearchParams() };
  }
  if (window.location.pathname.startsWith("/pedido/")) {
    return { path: `/pedido/${window.location.pathname.split("/").pop()}`, params: new URLSearchParams() };
  }
  const hash = window.location.hash || "#/";
  const [path, query = ""] = hash.slice(1).split("?");
  return { path: path || "/", params: new URLSearchParams(query) };
}

function navigate(path) {
  if (path.startsWith("/admin")) {
    window.history.pushState({}, "", path);
    render();
    return;
  }
  window.location.hash = path;
}

function trackMetaPixelPageView() {
  const pageKey = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (state.metaPixelPageKey === pageKey) return;
  state.metaPixelPageKey = pageKey;
  trackMetaPixel("PageView");
}

function render() {
  trackMetaPixelPageView();
  updateAuthLink();
  const { path } = route();
  if (path === "/checkout" || path.startsWith("/pedido/")) closeCart();
  const checkoutPolling = path === "/checkout" && Boolean(state.pixPayment?.orderId);
  if (!path.startsWith("/pedido/") && !checkoutPolling && state.orderPollTimer) {
    clearInterval(state.orderPollTimer);
    state.orderPollTimer = null;
  }
  if (path.startsWith("/produto/")) return renderProductPage(path.replace("/produto/", ""));
  if (path.startsWith("/pedido/")) return renderOrderStatus(path.replace("/pedido/", ""));
  if (path === "/login") return renderLogin();
  if (path === "/conta") return renderAccount();
  if (path === "/checkout") return renderCheckout();
  if (path === "/admin") return renderAdmin("dashboard");
  if (path === "/admin/produtos") return renderAdmin("products");
  if (path === "/admin/categorias") return renderAdmin("categories");
  if (path === "/admin/cupons") return renderAdmin("coupons");
  if (path === "/admin/keys") return renderAdmin("keys");
  if (path === "/ofertas") return renderStore("ofertas");
  if (path === "/termos") return renderTerms();
  return renderStore();
}

function setApp(html) {
  document.querySelector("#app").innerHTML = html;
  bindRenderedForms();
  createIcons();
}

function bindRenderedForms() {
  const bindings = {
    adminLoginForm: handleAdminLogin,
    customerLoginForm: handleCustomerLogin,
    productForm: handleProductForm,
    categoryForm: handleCategoryForm,
    couponForm: handleCouponForm,
    keyForm: handleKeyForm,
    checkoutForm: handlePixCheckout,
  };
  Object.entries(bindings).forEach(([id, handler]) => {
    const form = document.querySelector(`#${id}`);
    if (!form || form.dataset.bound === "true") return;
    form.dataset.bound = "true";
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      event.stopPropagation();
      handler(form);
    });
  });
}

function renderStore(categoryFilter = null) {
  const categories = orderedCategories(categoryFilter);
  setApp(`
    <section class="container hero">
      <div class="hero-copy">
        <div class="brand-banner" aria-label="PRIME PIXEL">
          <img src="/assets/prime-pixel-logo.png?v=2" alt="PRIME PIXEL" />
        </div>
        <div class="hero-actions">
          <a class="primary-button hero-button" href="#/ofertas">
            Ver ofertas
            <i data-lucide="arrow-right"></i>
          </a>
          <a class="secondary-button hero-button" href="#/conta">
            Acompanhar pedido
          </a>
        </div>
      </div>
    </section>

    <section id="store" class="container store" aria-label="Produtos">
      <div class="section-head">
        <div>
          <span class="eyebrow">Catalogo</span>
          <h2>${categoryFilter ? getCategory(categoryFilter)?.name || "Ofertas" : "Categorias em destaque"}</h2>
        </div>
      </div>
      <div class="category-list">
        ${categories.map(renderCategory).join("")}
      </div>
    </section>

    <section class="container trust-section" aria-label="Garantias da loja">
      <div class="section-head">
        <div>
          <span class="eyebrow">Seguranca</span>
          <h2>Compra digital com suporte e controle.</h2>
        </div>
      </div>
      <div class="trust-strip">
        ${trustItem("package-check", "Entrega imediata", "Produtos digitais liberados apos pagamento.")}
        ${trustItem("lock-keyhole", "Ambiente seguro", "Fluxo preparado para Auth e RLS no Supabase.")}
        ${trustItem("message-circle", "Suporte humano", "Atendimento direto para duvidas de compra.")}
      </div>
    </section>

    ${renderReviewsSection()}
  `);
}

function trustItem(icon, title, text) {
  return `
    <div class="trust-item">
      <i data-lucide="${icon}"></i>
      <strong>${title}</strong>
      <span>${text}</span>
    </div>
  `;
}

function renderReviewsSection() {
  return `
    <section class="container reviews-section" aria-label="Avaliacoes de clientes">
      <div class="reviews-heading">
        <div>
          <span class="eyebrow">Feedbacks</span>
          <h2>O que os clientes comentam depois da compra</h2>
          <p>Relatos no estilo de quem comprou, recebeu suporte e voltou para montar a biblioteca.</p>
        </div>
        <div class="reviews-score" aria-label="Media 5 de 5">
          <span class="review-stars">★★★★★</span>
          <strong>5.0</strong>
          <small>+500 avaliacoes</small>
        </div>
      </div>
      <div class="reviews-grid">
        ${primePixelReviews.map(renderReviewCard).join("")}
      </div>
    </section>
  `;
}

function renderReviewCard(review) {
  return `
    <article class="review-card">
      <div class="review-top">
        <span class="review-avatar">${review.name.slice(0, 1)}</span>
        <div>
          <strong>${review.name}</strong>
          <small><i data-lucide="check"></i> ${review.product}</small>
        </div>
        <time>${review.time}</time>
      </div>
      <div class="review-stars" aria-label="5 estrelas">★★★★★</div>
      <h3>${review.title}</h3>
      <p>${review.text}</p>
    </article>
  `;
}

function orderedCategories(categoryFilter = null) {
  let visible = state.store.categories.filter((category) =>
    categoryFilter ? category.id === categoryFilter || category.slug === categoryFilter : category.featured && category.active !== false
  );
  if (categoryFilter) return visible;
  visible = visible.filter((category) => categoryOrder.includes(category.slug || category.id));
  return visible.sort((left, right) => {
    const leftKey = left.slug || left.id;
    const rightKey = right.slug || right.id;
    const leftIndex = categoryOrder.indexOf(leftKey);
    const rightIndex = categoryOrder.indexOf(rightKey);
    return (leftIndex === -1 ? 99 : leftIndex) - (rightIndex === -1 ? 99 : rightIndex);
  });
}

function productsForCategory(category) {
  const key = category.slug || category.id;
  const curated = categoryProductSlugs[key] || categoryProductSlugs[category.id];
  const bySlug = new Map(allProducts().map((item) => [item.slug || item.id, item]));
  const selected = curated
    ? curated.map((slug) => bySlug.get(slug)).filter(Boolean)
    : [];
  if (selected.length >= 5 || curated) return selected.slice(0, 5);
  return allProducts().filter((item) => item.categoryId === category.id).slice(0, 5);
}

function renderCategory(category) {
  const products = productsForCategory(category);
  if (!products.length) return "";
  return `
    <section class="category">
      <div class="category-title">
        <div>
          <h3>${category.name}</h3>
          <p>${category.description}</p>
        </div>
        <span>${products.length} produtos</span>
      </div>
      <div class="product-grid">
        ${products.map(renderProductCard).join("")}
      </div>
    </section>
  `;
}

function renderProductCard(item) {
  const available = Number(item.stock || 0) > 0;
  return `
    <article class="product-card">
      <a class="media" href="#/produto/${item.id}" aria-label="Abrir ${item.name}">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
      </a>
      <div class="product-info">
        <a class="product-title" href="#/produto/${item.id}">${item.name}</a>
        <div class="price-row">
          <div>
            ${renderDiscount(item)}
            <p class="price">${currency(item.price)}</p>
            <p class="pix-label">${available ? "A vista no Pix" : "Resgate via WhatsApp"}</p>
          </div>
          <span class="pix-icon"><img src="${pixIcon}" alt="PIX" /></span>
        </div>
        <button class="primary-button buy-button" type="button" data-buy="${item.id}">
          <i data-lucide="shopping-basket"></i>
          Comprar agora
        </button>
      </div>
    </article>
  `;
}

function renderDiscount(item) {
  if (!item.oldPrice || item.oldPrice <= item.price) return `<div class="old-price-row"></div>`;
  return `
    <div class="old-price-row">
      <span class="old-price">${currency(item.oldPrice)}</span>
      <span class="discount"><i data-lucide="trending-down"></i>${item.discountPercent}% OFF</span>
    </div>
  `;
}

function renderProductPage(id) {
  const item = getProduct(id);
  if (!item) {
    setApp(`<section class="container page-state"><h1>Produto nao encontrado</h1><a class="primary-button" href="#/">Voltar ao catalogo</a></section>`);
    return;
  }
  if (state.metaPixelViewContentId !== item.id) {
    state.metaPixelViewContentId = item.id;
    trackMetaPixel("ViewContent", metaContentFromProduct(item));
  }
  const category = getCategory(item.categoryId);
  const available = Number(item.stock || 0) > 0;
  const stockText = available ? `${item.stock} em estoque` : "Resgate pelo WhatsApp apos o pagamento";
  const related = allProducts().filter((productItem) => productItem.categoryId === item.categoryId && productItem.id !== item.id).slice(0, 5);
  setApp(`
    <section class="container product-page">
      <div class="product-main panel">
        <div class="product-gallery">
          <img src="${item.image}" alt="${item.name}" />
        </div>
        <div class="product-summary">
          <span class="eyebrow">${category?.name || "Produto digital"}</span>
          <h1>${item.name}</h1>
          <div class="product-badges">
            <span><i data-lucide="${available ? "archive" : "message-circle"}"></i>${stockText}</span>
            <span><i data-lucide="zap"></i>${item.delivery}</span>
          </div>
          ${renderDiscount(item)}
          <p class="detail-price">${currency(item.price)}</p>
          <p class="pix-label">Pagamento via Pix com confirmacao rapida.</p>
          <div class="product-actions">
            <button class="primary-button" type="button" data-buy="${item.id}">
              <i data-lucide="shopping-basket"></i>
              Comprar agora
            </button>
            <button class="secondary-button" type="button" data-add="${item.id}">
              <i data-lucide="plus"></i>
              Adicionar ao carrinho
            </button>
          </div>
        </div>
      </div>

      <aside class="assurance-list">
        ${assurance("package-check", "Entrega imediata", "Receba as instrucoes do produto assim que o pagamento for confirmado.")}
        ${assurance("shield", "Compra protegida", "Fluxo preparado para autenticacao, politicas de acesso e auditoria de pedidos.")}
        ${assurance("credit-card", "Pagamento simplificado", "Pix e cartao podem ser conectados ao gateway da sua escolha.")}
      </aside>

      <section class="product-description panel">
        <h2>Descricao</h2>
        <p>${item.description}</p>
        <div class="value-grid">
          ${valueItem("clock", "Acesso rapido", "Produto digital preparado para liberacao apos confirmacao.")}
          ${valueItem("badge-check", "Catalogo revisado", "Itens organizados por categoria, estoque e desconto.")}
          ${valueItem("lock", "Dados protegidos", "Modelo Supabase com RLS e acesso separado por perfil.")}
        </div>
      </section>

      <section class="containerless related-section">
        <div class="section-head">
          <div>
            <span class="eyebrow">Relacionados</span>
            <h2>Outras escolhas da categoria</h2>
          </div>
        </div>
        <div class="product-grid">${related.map(renderProductCard).join("")}</div>
      </section>
    </section>
  `);
}

function assurance(icon, title, text) {
  return `
    <div class="assurance-card">
      <i data-lucide="${icon}"></i>
      <strong>${title}</strong>
      <p>${text}</p>
    </div>
  `;
}

function valueItem(icon, title, text) {
  return `
    <div>
      <i data-lucide="${icon}"></i>
      <strong>${title}</strong>
      <span>${text}</span>
    </div>
  `;
}

function renderLogin() {
  setApp(`
    <section class="container auth-page">
      <div class="auth-panel panel">
        <span class="eyebrow"><i data-lucide="lock-keyhole"></i> Conta segura</span>
        <h1>Entrar</h1>
        <p>Acesse suas compras e entregas digitais. Se for seu primeiro acesso, a conta e criada automaticamente.</p>
        <form id="customerLoginForm" class="form-grid auth-form" method="post" action="#">
          <label>Email<input name="email" type="email" autocomplete="email" required /></label>
          <label>Senha<input name="password" type="password" autocomplete="current-password" required /></label>
          <button class="primary-button" type="submit">Entrar</button>
        </form>
      </div>
    </section>
  `);
}

function accountOrders() {
  const byId = new Map();
  for (const order of state.store.orders || []) {
    if (!order?.id) continue;
    byId.set(order.id, { order, source: "account" });
  }
  for (const details of state.localOrders || []) {
    if (!details?.order?.id) continue;
    byId.set(details.order.id, { order: details.order, details, source: "browser" });
  }
  return [...byId.values()].sort((a, b) => new Date(b.order.date || 0) - new Date(a.order.date || 0));
}

function renderAdminGate() {
  setApp(`
    <section class="container auth-page">
      <div class="auth-panel panel admin-login">
        <span class="eyebrow"><i data-lucide="lock-keyhole"></i> Acesso restrito</span>
        <h1>Painel administrativo</h1>
        <p>Informe a senha de administrador para acessar o backend de produtos, categorias e descontos.</p>
        <form id="adminLoginForm" class="form-grid" method="post" action="#">
          <label>
            Senha
            <input name="password" type="password" autocomplete="current-password" required autofocus />
          </label>
          <button class="primary-button" type="submit">Entrar no painel</button>
          <small>O acesso e validado no servidor e salvo em cookie HTTP-only.</small>
        </form>
      </div>
    </section>
  `);
}

async function handleAdminLogin(form) {
  const data = new FormData(form);
  setFormBusy(form, true);
  const result = await apiRequest("/api/admin/login", {
    method: "POST",
    body: { password: String(data.get("password") || "").trim() },
  });
  setFormBusy(form, false);
  if (!result?.data?.authenticated) {
    toast(result?.error || "Senha invalida.");
    return;
  }
  state.adminAuthenticated = true;
  state.adminChecked = true;
  toast("Acesso liberado.");
  await syncFromApi();
  navigate("/admin");
}

async function handleCustomerLogin(form) {
  const data = new FormData(form);
  setFormBusy(form, true);
  const result = await apiRequest("/api/customer/login", {
    method: "POST",
    body: {
      email: String(data.get("email") || ""),
      password: String(data.get("password") || ""),
    },
  });
  setFormBusy(form, false);
  if (!result?.data?.authenticated) {
    toast(result?.error || "Email ou senha invalidos.");
    return;
  }
  state.customer = result.data.customer;
  toast(result.data.created ? "Conta criada e compras sincronizadas." : "Conta acessada com seguranca.");
  await syncFromApi();
  navigate("/conta");
}

function renderAccount() {
  const orders = accountOrders();
  if (!state.customer && !orders.length) {
    renderLogin();
    return;
  }
  setApp(`
    <section class="container account-page">
      <div class="section-head">
        <div>
          <span class="eyebrow">Minha conta</span>
          <h1>Minhas compras</h1>
          <p>${state.customer ? `${state.customer.name}, seus pedidos estao reunidos aqui.` : "Pedidos feitos neste navegador ficam salvos aqui."}</p>
        </div>
        ${state.customer
          ? `<button class="secondary-button" type="button" data-customer-logout><i data-lucide="log-out"></i> Sair</button>`
          : `<a class="secondary-button" href="#/login"><i data-lucide="user"></i> Entrar</a>`}
      </div>
      <div class="account-grid">
        <div class="panel">
          <h2>Minhas compras</h2>
          <div class="order-list">
            ${orders.length ? orders.map(({ order, source }) => `
              <a class="order-row" href="/pedido/${order.id}">
                <strong>${order.id}</strong>
                <span>${statusLabel(order.status)}</span>
                <span>${currency(order.total)}</span>
                ${source === "browser" ? `<small>Neste navegador</small>` : ""}
              </a>
            `).join("") : `<p>Nenhuma compra encontrada.</p>`}
          </div>
        </div>
        <div class="panel">
          <h2>${state.customer ? "Dados da conta" : "Entrar"}</h2>
          ${state.customer
            ? `<p>Email: ${state.customer.email}</p><p>Compras feitas sem login neste navegador tambem aparecem aqui.</p>`
            : `<p>Entre com email e senha para salvar suas compras na conta. Se for o primeiro acesso, a conta e criada automaticamente.</p><a class="primary-button" href="#/login">Entrar</a>`}
        </div>
      </div>
    </section>
  `);
}

function cartPayload() {
  return state.cart
    .filter((cartItem) => getProduct(cartItem.id))
    .map((cartItem) => ({
      id: cartItem.id,
      quantity: Number(cartItem.quantity || 1),
      variation: cartItem.variation || "",
    }))
    .filter((item) => item.id && item.quantity > 0);
}

function localCheckoutQuote() {
  const items = state.cart.filter((cartItem) => getProduct(cartItem.id)).map((cartItem) => {
    const productItem = getProduct(cartItem.id);
    const quantity = Number(cartItem.quantity || 1);
    const unitPrice = Number(productItem?.price || 0);
    return {
      id: cartItem.id,
      productId: cartItem.id,
      name: productItem?.name || "Produto indisponivel",
      image: productItem?.image || "",
      variation: cartItem.variation || "",
      quantity,
      unitPrice,
      subtotal: unitPrice * quantity,
    };
  });
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  return { items, subtotal, discount: 0, total: subtotal, couponCode: "", couponMessage: "" };
}

function renderCheckout() {
  const quote = state.checkoutQuote || localCheckoutQuote();
  if (!state.cart.length) {
    setApp(`
      <section class="container page-state">
        <h1>Carrinho vazio</h1>
        <p>Escolha um produto antes de gerar o Pix.</p>
        <a class="primary-button" href="#/">Voltar ao catalogo</a>
      </section>
    `);
    return;
  }
  const checkoutKey = JSON.stringify(cartPayload());
  if (!state.pixPayment && state.metaPixelCheckoutKey !== checkoutKey) {
    state.metaPixelCheckoutKey = checkoutKey;
    trackMetaPixel("InitiateCheckout", metaContentFromQuote(quote));
  }

  setApp(`
    <section class="container checkout-page">
      <div class="section-head">
        <div>
          <span class="eyebrow">Checkout Pix</span>
          <h1>Revise sua compra</h1>
          <p>Os valores sao recalculados no servidor antes da cobranca Pix.</p>
        </div>
      </div>

      <div class="checkout-grid">
        <div class="panel checkout-panel">
          ${orderSummary(quote)}
          ${couponInput(quote)}
        </div>

        <form id="checkoutForm" class="panel checkout-panel" method="post" action="#">
          <h2>Dados para entrega</h2>
          <label>Nome<input name="name" autocomplete="name" value="${state.customer?.name || ""}" required /></label>
          <label>Email<input name="email" type="email" autocomplete="email" value="${state.customer?.email || ""}" required /></label>
          <label>Telefone<input name="phone" type="tel" autocomplete="tel" /></label>
          <div class="checkout-total-box">
            <span>Total final</span>
            <strong>${currency(quote.total)}</strong>
          </div>
          ${checkoutActionButton()}
          ${paymentStatus()}
          ${pixPaymentBox()}
        </form>
      </div>
      ${purchaseSuccessPopup()}
    </section>
  `);
}

function checkoutActionButton() {
  const current = checkoutOrderStatus();
  if (state.pixPayment && isPaidStatus(current?.order?.status)) {
    return `
      <button class="primary-button checkout-action" type="button" disabled>
        <i data-lucide="badge-check"></i>
        Pagamento realizado
      </button>
    `;
  }
  if (state.pixPayment) {
    return `
      <button class="primary-button checkout-action" type="button" disabled>
        <i data-lucide="clock"></i>
        Pix aguardando pagamento
      </button>
    `;
  }
  return `
    <button class="primary-button checkout-action" type="submit" data-generate-pix>
      <i data-lucide="qr-code"></i>
      Gerar Pix
    </button>
  `;
}

function orderSummary(quote) {
  return `
    <div class="order-summary">
      <h2>Resumo do pedido</h2>
      <div class="checkout-lines">
        ${quote.items.map((item) => `
          <div class="checkout-line">
            <img src="${item.image}" alt="" />
            <div>
              <strong>${item.name}</strong>
              <span>${item.variation ? `${item.variation} - ` : ""}${item.quantity} x ${currency(item.unitPrice)}</span>
            </div>
            <strong>${currency(item.subtotal)}</strong>
          </div>
        `).join("")}
      </div>
      <div class="summary-totals">
        <div><span>Subtotal</span><strong>${currency(quote.subtotal)}</strong></div>
        <div><span>Desconto</span><strong>${currency(quote.discount)}</strong></div>
        <div class="summary-final"><span>Total</span><strong>${currency(quote.total)}</strong></div>
      </div>
    </div>
  `;
}

function couponInput(quote) {
  return `
    <div class="coupon-box">
      <label for="checkoutCoupon">Cupom</label>
      <div>
        <input id="checkoutCoupon" type="text" value="${state.checkoutCoupon}" placeholder="PRIMEPIXEL30" />
        <button class="secondary-button" type="button" data-checkout-coupon>Aplicar</button>
      </div>
      <small>${quote.couponMessage || "Cupom validado pelo servidor antes do pagamento."}</small>
    </div>
  `;
}

function paymentStatus() {
  if (!state.pixPayment) return `<div class="payment-status pending"><i data-lucide="shield-check"></i> Pedido ainda nao gerado.</div>`;
  const current = checkoutOrderStatus();
  const status = current?.order?.status;
  if (isPaidStatus(status)) {
    return `<div class="payment-status success"><i data-lucide="badge-check"></i> Pagamento realizado. Produto liberado abaixo.</div>`;
  }
  return `<div class="payment-status pending"><i data-lucide="clock"></i> Pagamento Pix aguardando confirmacao.</div>`;
}

function pixPaymentBox() {
  if (!state.pixPayment) return "";
  const current = checkoutOrderStatus();
  const status = current?.order?.status;
  if (isPaidStatus(status)) {
    return `
      <div class="pix-payment-box payment-approved-box">
        <h2>Pagamento realizado</h2>
        <div class="payment-status success"><i data-lucide="badge-check"></i> Confirmado pelo Mercado Pago</div>
        ${deliveredItems(current.deliveries || [], current.keys || [], current.items || [])}
        <small>Pedido: ${state.pixPayment.orderId} - Pagamento: ${state.pixPayment.paymentId}</small>
      </div>
    `;
  }
  return `
    <div class="pix-payment-box">
      <h2>Pix gerado</h2>
      ${state.pixPayment.qrCodeBase64 ? `<img class="pix-qr" src="data:image/png;base64,${state.pixPayment.qrCodeBase64}" alt="QR Code Pix" />` : ""}
      <label>Pix copia e cola<textarea readonly rows="5">${state.pixPayment.pixCopyPaste || state.pixPayment.qrCode}</textarea></label>
      <button class="secondary-button" type="button" data-copy-pix="${state.pixPayment.pixCopyPaste || state.pixPayment.qrCode}">
        <i data-lucide="copy"></i>
        Copiar codigo Pix
      </button>
      <small>Pedido: ${state.pixPayment.orderId} - Pagamento: ${state.pixPayment.paymentId}</small>
      ${state.pixPayment.expiresAt ? `<small>Expira em: ${formatDateTime(state.pixPayment.expiresAt)}</small>` : ""}
      <a class="secondary-button" href="/pedido/${state.pixPayment.orderId}" data-order-link="${state.pixPayment.orderId}">
        <i data-lucide="receipt-text"></i>
        Acompanhar pedido
      </a>
      ${state.pixPayment.sandbox ? `<small>Modo teste: configure MERCADO_PAGO_ACCESS_TOKEN para gerar Pix real.</small>` : ""}
    </div>
  `;
}

function purchaseSuccessPopup() {
  const current = checkoutOrderStatus();
  if (!state.pixPayment || state.purchasePopupOrderId !== state.pixPayment.orderId || !isPaidStatus(current?.order?.status)) return "";
  return `
    <div class="purchase-modal" role="dialog" aria-modal="true" aria-labelledby="purchaseTitle">
      <div class="purchase-card">
        <button class="bare-button purchase-close" type="button" data-close-purchase-popup aria-label="Fechar aviso">
          <i data-lucide="x"></i>
        </button>
        <span class="purchase-badge"><i data-lucide="party-popper"></i> Compra aprovada <span aria-hidden="true">🎉</span></span>
        <h2 id="purchaseTitle">Parabens pela compra!</h2>
        <p>${hasAutomaticDelivery(current) ? "Seu produto ja esta liberado logo abaixo no checkout." : "Clique em Resgatar e fale conosco no WhatsApp para receber seu jogo."}</p>
        <p>
          Caso tenha qualquer problema, fale com o
          <a href="${supportUrl}" target="_blank" rel="noreferrer">suporte</a>
          via WhatsApp. Vamos orientar voce rapidinho.
        </p>
        <a class="primary-button purchase-redeem" href="${redemptionSupportUrl}" target="_blank" rel="noreferrer">
          <i data-lucide="message-circle"></i>
          Resgatar
        </a>
        <small>Obrigado pela compra. Volte sempre a PRIME PIXEL.</small>
      </div>
    </div>
  `;
}

function hasAutomaticDelivery(orderStatus) {
  return Boolean(orderStatus?.deliveries?.some((item) => item.status === "delivered") || orderStatus?.keys?.length);
}

function statusLabel(status) {
  const labels = {
    pending: "Aguardando pagamento",
    paid: "Pago",
    delivered: "Entregue",
    paid_pending_delivery: "Pago - entrega pendente",
    cancelled: "Cancelado",
    expired: "Expirado",
    refunded: "Reembolsado",
  };
  return labels[status] || status || "Aguardando pagamento";
}

function isPaidStatus(status) {
  return ["paid", "delivered", "paid_pending_delivery"].includes(status);
}

function checkoutOrderStatus() {
  if (!state.pixPayment?.orderId) return null;
  return state.orderStatus?.order?.id === state.pixPayment.orderId ? state.orderStatus : null;
}

function formatDateTime(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

async function fetchOrderStatus(id, silent = false) {
  const previousStatus = state.orderStatus?.order?.id === id ? state.orderStatus?.order?.status : "";
  const result = await apiRequest(`/api/orders/${encodeURIComponent(id)}/status`);
  if (!result?.ok) {
    if (!silent) toast(result?.error || "Pedido nao encontrado.");
    return null;
  }
  state.orderStatus = result.data;
  if (state.localOrderIds.includes(id)) {
    const others = state.localOrders.filter((details) => details?.order?.id !== id);
    state.localOrders = [result.data, ...others];
  }
  const nextStatus = result.data?.order?.status;
  if (isPaidStatus(nextStatus)) trackMetaPixelPurchase(result.data);
  if (previousStatus && previousStatus !== nextStatus && isPaidStatus(nextStatus)) {
    state.purchasePopupOrderId = id;
    toast("Pagamento aprovado. Seu produto foi liberado abaixo.");
  }
  if (route().path === `/pedido/${id}`) renderOrderStatus(id, false);
  if (route().path === "/checkout" && state.pixPayment?.orderId === id) renderCheckout();
  return result.data;
}

function startOrderPolling(id) {
  clearInterval(state.orderPollTimer);
  state.orderPollTimer = setInterval(async () => {
    const path = route().path;
    const isOrderPage = path === `/pedido/${id}`;
    const isCheckoutPage = path === "/checkout" && state.pixPayment?.orderId === id;
    if (!isOrderPage && !isCheckoutPage) {
      clearInterval(state.orderPollTimer);
      return;
    }
    const data = await fetchOrderStatus(id, true);
    const status = data?.order?.status;
    if (["paid", "delivered", "paid_pending_delivery", "cancelled", "expired", "refunded"].includes(status)) clearInterval(state.orderPollTimer);
  }, 3000);
}

function renderOrderStatus(id, shouldFetch = true) {
  const current = state.orderStatus?.order?.id === id ? state.orderStatus : null;
  if (shouldFetch) {
    fetchOrderStatus(id, true);
    startOrderPolling(id);
  }
  if (!current) {
    setApp(`
      <section class="container page-state">
        <h1>Carregando pedido</h1>
        <p>Buscando o status atualizado no servidor.</p>
      </section>
    `);
    return;
  }
  const { order, items, keys, deliveries = [] } = current;
  const paidLike = isPaidStatus(order.status);
  setApp(`
    <section class="container checkout-page order-status-page">
      <div class="section-head">
        <div>
          <span class="eyebrow">Pedido ${order.id}</span>
          <h1>${statusLabel(order.status)}</h1>
          <p>${paidLike ? "Pagamento confirmado. Entrega digital atualizada abaixo." : "A confirmacao acontece automaticamente pelo webhook do Mercado Pago."}</p>
        </div>
        <a class="secondary-button" href="#/"><i data-lucide="store"></i> Voltar a loja</a>
      </div>
      <div class="checkout-grid">
        <div class="panel checkout-panel">
          <h2>Produtos comprados</h2>
          <div class="checkout-lines">
            ${items.map((item) => `
              <div class="checkout-line">
                <img src="${item.image}" alt="" />
                <div>
                  <strong>${item.productName}</strong>
                  <span>${item.quantity} x ${currency(item.unitPrice)}</span>
                </div>
                <strong>${currency(item.total)}</strong>
              </div>
            `).join("")}
          </div>
          ${paidLike ? deliveredItems(deliveries, keys, items) : `<div class="payment-status pending"><i data-lucide="clock"></i> Aguardando pagamento</div>`}
        </div>
        <div class="panel checkout-panel">
          <h2>Resumo</h2>
          <div class="summary-totals">
            <div><span>Subtotal</span><strong>${currency(order.subtotal)}</strong></div>
            <div><span>Desconto</span><strong>${currency(order.discountTotal)}</strong></div>
            <div class="summary-final"><span>Total</span><strong>${currency(order.total)}</strong></div>
          </div>
          <div class="payment-status ${paidLike ? "success" : "pending"}">
            <i data-lucide="${paidLike ? "badge-check" : "clock"}"></i>
            ${statusLabel(order.status)}
          </div>
        </div>
      </div>
    </section>
  `);
}

function deliveredKeys(keys) {
  if (!keys.length) return `<div class="payment-status pending"><i data-lucide="key-round"></i> Pagamento confirmado. Entrega em preparacao.</div>`;
  return `
    <div class="delivered-keys">
      <h2>Keys liberadas</h2>
      ${keys.map((key) => `
        <div class="key-line">
          <span>${key.productName}</span>
          <code>${key.keyCode}</code>
          <button class="secondary-button icon-only" type="button" data-copy-pix="${key.keyCode}" aria-label="Copiar key"><i data-lucide="copy"></i></button>
        </div>
      `).join("")}
    </div>
  `;
}

function redemptionInstructions(items = []) {
  const productNames = items.map((item) => item.productName).filter(Boolean);
  return `
    <div class="redemption-box">
      <h2>Resgate pelo WhatsApp</h2>
      ${productNames.length ? `<p>Pedido aprovado para: ${productNames.join(", ")}.</p>` : ""}
      <p>Entre em contato conosco para resgatar o seu jogo.</p>
      <ol>
        <li>Mande uma mensagem informando o email que utilizou na hora da compra.</li>
        <li>Envie um print da compra efetuada no nosso site.</li>
        <li>Solicite o resgate do jogo comprado.</li>
      </ol>
      <a class="primary-button" href="${redemptionSupportUrl}" target="_blank" rel="noreferrer">
        <i data-lucide="message-circle"></i>
        Resgatar no WhatsApp
      </a>
    </div>
  `;
}

function deliveredItems(deliveries, keys, items = []) {
  if (deliveries?.length) {
    return `
      <div class="delivered-keys">
        <h2>Entrega digital</h2>
        ${deliveries.map((item) => {
          if (item.type === "link" && item.status === "delivered") {
            return `<div class="key-line link-delivery"><span>${item.productName}</span><code>${item.value}</code><a class="secondary-button" href="${item.value}" target="_blank" rel="noreferrer">Acessar produto</a><button class="secondary-button icon-only" type="button" data-copy-pix="${item.value}" aria-label="Copiar link"><i data-lucide="copy"></i></button></div>`;
          }
          if (item.type === "manual" || item.status === "pending") {
            return `<div class="payment-status pending"><i data-lucide="package-open"></i> ${item.productName || "Produto"}: entrega manual em processamento.</div>`;
          }
          return `<div class="key-line"><span>${item.productName}</span><code>${item.value}</code><button class="secondary-button icon-only" type="button" data-copy-pix="${item.value}" aria-label="Copiar entrega"><i data-lucide="copy"></i></button></div>`;
        }).join("")}
      </div>
    `;
  }
  if (keys?.length) return deliveredKeys(keys || []);
  return redemptionInstructions(items);
}

function renderAdmin(tab) {
  if (!state.adminAuthenticated) {
    renderAdminGate();
    return;
  }
  setApp(`
    <section class="admin-layout">
      <aside class="admin-sidebar">
        <div class="admin-logo">
          <img src="/assets/prime-pixel-icon.png?v=1" alt="" />
          <div>
            <strong>PRIME PIXEL</strong>
            <span>Admin</span>
          </div>
        </div>
        ${adminNavItem("dashboard", "layout-dashboard", "Dashboard", tab)}
        ${adminNavItem("products", "package", "Produtos", tab)}
        ${adminNavItem("categories", "folders", "Categorias", tab)}
        ${adminNavItem("coupons", "badge-percent", "Descontos", tab)}
        ${adminNavItem("keys", "key-round", "Entregaveis", tab)}
        <button class="admin-nav admin-logout" type="button" data-admin-logout><i data-lucide="log-out"></i> Sair</button>
        <a href="#/" class="admin-nav"><i data-lucide="store"></i> Loja</a>
      </aside>
      <section class="admin-content">
        ${tab === "products" ? adminProducts() : tab === "categories" ? adminCategories() : tab === "coupons" ? adminCoupons() : tab === "keys" ? adminKeys() : adminDashboard()}
      </section>
    </section>
  `);
}

function adminNavItem(id, icon, label, current) {
  const segment = id === "products" ? "produtos" : id === "categories" ? "categorias" : id === "coupons" ? "cupons" : "keys";
  const href = id === "dashboard" ? "/admin" : `/admin/${segment}`;
  return `<a class="admin-nav ${current === id ? "active" : ""}" href="${href}"><i data-lucide="${icon}"></i>${label}</a>`;
}

function adminDashboard() {
  const activeProducts = allProducts().length;
  const revenue = state.store.orders.reduce((sum, order) => sum + order.total, 0);
  const stock = allProducts().reduce((sum, item) => sum + Number(item.stock || 0), 0);
  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Visao geral</span>
        <h1>Dashboard operacional</h1>
        <p>Acompanhe catalogo, pedidos e descontos em um unico painel.</p>
      </div>
      <button class="primary-button" type="button" data-seed-order><i data-lucide="plus"></i> Simular pedido</button>
    </div>
    <div class="metric-grid">
      ${metric("Receita registrada", currency(revenue), "trending-up")}
      ${metric("Produtos ativos", activeProducts, "package-check")}
      ${metric("Categorias", state.store.categories.length, "folders")}
      ${metric("Estoque total", stock, "archive")}
    </div>
    <div class="panel admin-panel">
      <div class="section-head compact">
        <div>
          <h2>Pedidos recentes</h2>
          <p>Base para dashboard real com Supabase.</p>
        </div>
      </div>
      ${ordersTable()}
    </div>
  `;
}

function metric(label, value, icon) {
  return `<div class="metric-card"><i data-lucide="${icon}"></i><span>${label}</span><strong>${value}</strong></div>`;
}

function orderItemsSummary(order) {
  const items = Array.isArray(order.items) ? order.items.filter((item) => item.productName) : [];
  if (!items.length) return `<span class="order-items-empty">Itens nao registrados</span>`;
  return items.map((item) => {
    const quantity = Number(item.quantity || 1);
    const name = String(item.productName || "");
    const prefix = quantity === 1 && /^\d+\s*x\b/i.test(name) ? "" : `${quantity}x `;
    return `<span>${prefix}${escapeHtml(name)}</span>`;
  }).join("");
}

function ordersTable() {
  return `
    <div class="data-table">
      <div class="table-row table-head"><span>Pedido</span><span>Cliente</span><span>Compra</span><span>Status</span><span>Total</span></div>
      ${state.store.orders.map((order) => `
        <div class="table-row">
          <span>${escapeHtml(order.id)}</span>
          <span>${escapeHtml(order.customer)}</span>
          <span class="order-items-list">${orderItemsSummary(order)}</span>
          <span>${escapeHtml(statusLabel(order.status))}</span>
          <strong>${currency(order.total)}</strong>
        </div>
      `).join("")}
    </div>
  `;
}

function adminProducts() {
  const categoryOptions = state.store.categories
    .map((cat) => `<option value="${cat.id}">${cat.name}${cat.active === false ? " (inativa)" : ""}</option>`)
    .join("");
  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Catalogo</span>
        <h1>Produtos</h1>
        <p>Crie, edite, apague, controle estoque e publique itens no catalogo.</p>
      </div>
    </div>
    <div class="admin-split">
      <form id="productForm" class="panel form-grid" method="post" action="#">
        <input type="hidden" name="id" />
        <h2>Novo produto</h2>
        <label>Nome<input name="name" required /></label>
        <label>Categoria<select name="categoryId" required>${categoryOptions}</select></label>
        <label>Imagem URL<input name="image" required /></label>
        <div class="form-2">
          <label>Preco<input name="price" type="number" min="0" step="0.01" required /></label>
          <label>Preco antigo<input name="oldPrice" type="number" min="0" step="0.01" /></label>
        </div>
        <div class="form-2">
          <label>Desconto %<input name="discountPercent" type="number" min="0" max="99" step="1" /></label>
          <label>Estoque<input name="stock" type="number" min="0" step="1" required /></label>
        </div>
        <div class="form-2">
          <label>Tipo de entrega
            <select name="deliveryType">
              <option value="key">Key unica</option>
              <option value="link">Link unico</option>
              <option value="manual">Manual</option>
            </select>
          </label>
          <label>Link padrao opcional<input name="deliveryUrl" placeholder="https://..." /></label>
        </div>
        <label>Descricao<textarea name="description" rows="4" required></textarea></label>
        <label class="check-row"><input name="active" type="checkbox" checked /> Produto ativo</label>
        <label class="check-row"><input name="isFeatured" type="checkbox" /> Destaque no catalogo</label>
        <button class="primary-button" type="submit"><i data-lucide="save"></i> Salvar produto</button>
        <button class="secondary-button" type="reset">Limpar formulario</button>
      </form>
      <div class="panel admin-panel">
        <div class="section-head compact">
          <div>
            <h2>Lista de produtos</h2>
            <p>${state.store.products.length} produtos carregados do Supabase.</p>
          </div>
        </div>
        <div class="admin-list">
          ${state.store.products.map((item) => `
            <div class="admin-item">
              <img src="${item.image}" alt="" />
              <div>
                <strong>${item.name}</strong>
                <span>${getCategory(item.categoryId)?.name || item.categoryName || "Sem categoria"} - ${currency(item.price)} - Estoque: ${item.stock} - Entrega: ${item.deliveryType || "key"} - ${item.active ? "Ativo" : "Inativo"}</span>
              </div>
              <button class="secondary-button icon-only" type="button" data-edit-product="${item.id}" aria-label="Editar ${item.name}"><i data-lucide="pencil"></i></button>
              <button class="danger-button icon-only" type="button" data-delete-product="${item.id}" aria-label="Apagar ${item.name}"><i data-lucide="trash-2"></i></button>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

function adminCategories() {
  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Organizacao</span>
        <h1>Categorias</h1>
        <p>Controle secoes do catalogo, novidades e grupos por genero.</p>
      </div>
    </div>
    <div class="admin-split">
      <form id="categoryForm" class="panel form-grid" method="post" action="#">
        <input type="hidden" name="id" />
        <h2>Nova categoria</h2>
        <label>Nome<input name="name" required /></label>
        <label>Descricao<textarea name="description" rows="4" required></textarea></label>
        <label class="check-row"><input name="active" type="checkbox" checked /> Categoria ativa</label>
        <button class="primary-button" type="submit"><i data-lucide="save"></i> Salvar categoria</button>
        <button class="secondary-button" type="reset">Limpar formulario</button>
      </form>
      <div class="panel admin-panel">
        <h2>Categorias cadastradas</h2>
        <div class="admin-list">
          ${state.store.categories.map((item) => `
            <div class="admin-item text-only">
              <div>
                <strong>${item.name}</strong>
                <span>${item.description || "Sem descricao"} - ${item.active !== false ? "Ativa" : "Inativa"}</span>
              </div>
              <button class="secondary-button icon-only" type="button" data-edit-category="${item.id}" aria-label="Editar ${item.name}"><i data-lucide="pencil"></i></button>
              <button class="danger-button icon-only" type="button" data-delete-category="${item.id}" aria-label="Apagar ${item.name}"><i data-lucide="trash-2"></i></button>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

function adminCoupons() {
  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Promocoes</span>
        <h1>Descontos</h1>
        <p>Crie cupons percentuais ou de valor fixo para campanhas da loja.</p>
      </div>
    </div>
    <div class="admin-split">
      <form id="couponForm" class="panel form-grid" method="post" action="#">
        <input type="hidden" name="id" />
        <h2>Novo cupom</h2>
        <label>Codigo<input name="code" required /></label>
        <label>Tipo
          <select name="discountType">
            <option value="percentage">Percentual</option>
            <option value="fixed">Valor fixo</option>
          </select>
        </label>
        <label>Valor do desconto<input name="discountValue" type="number" min="0.01" step="0.01" required /></label>
        <div class="form-2">
          <label>Inicio<input name="startsAt" type="datetime-local" /></label>
          <label>Expira em<input name="expiresAt" type="datetime-local" /></label>
        </div>
        <div class="form-2">
          <label>Max. usos<input name="maxUses" type="number" min="1" step="1" /></label>
          <label>Pedido minimo<input name="minOrderValue" type="number" min="0" step="0.01" /></label>
        </div>
        <label>Produto especifico
          <select name="productId">
            <option value="">Todos os produtos</option>
            ${state.store.products.map((productItem) => `<option value="${productItem.id}">${productItem.name}</option>`).join("")}
          </select>
        </label>
        <label class="check-row"><input name="active" type="checkbox" checked /> Cupom ativo</label>
        <button class="primary-button" type="submit"><i data-lucide="save"></i> Salvar cupom</button>
      </form>
      <div class="panel admin-panel">
        <h2>Cupons cadastrados</h2>
        <div class="admin-list">
          ${state.store.coupons.map((item) => `
            <div class="admin-item text-only">
              <div>
                <strong>${item.code}</strong>
                <span>${item.discountType === "fixed" ? currency(item.discountValue) : `${item.discountValue || item.discountPercent}%`} de desconto - ${item.usedCount || 0}${item.maxUses ? `/${item.maxUses}` : ""} usos - ${item.active ? "Ativo" : "Inativo"}</span>
              </div>
              <button class="secondary-button icon-only" type="button" data-edit-coupon="${item.id || item.code}" aria-label="Editar ${item.code}"><i data-lucide="pencil"></i></button>
              <button class="danger-button icon-only" type="button" data-delete-coupon="${item.id || item.code}" aria-label="Apagar ${item.code}"><i data-lucide="trash-2"></i></button>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

function adminKeys() {
  const available = (state.store.gameKeys || []).filter((item) => item.status === "available").length;
  const delivered = (state.store.gameKeys || []).filter((item) => item.status === "delivered").length;
  const reserved = (state.store.gameKeys || []).filter((item) => item.status === "reserved").length;
  return `
    <div class="admin-head">
      <div>
        <span class="eyebrow">Entrega digital</span>
        <h1>Entregaveis</h1>
        <p>Importe uma key ou link por linha. Cada unidade e liberada uma unica vez apos o webhook confirmar pagamento aprovado.</p>
      </div>
    </div>
    <div class="metric-grid compact-metrics">
      ${metric("Disponiveis", available, "key-round")}
      ${metric("Entregues", delivered, "badge-check")}
      ${metric("Reservados", reserved, "lock-keyhole")}
      ${metric("Total cadastrado", (state.store.gameKeys || []).length, "database")}
    </div>
    <div class="admin-split">
      <form id="keyForm" class="panel form-grid" method="post" action="#">
        <h2>Importar entregaveis</h2>
        <label>Produto
          <select name="productId" required>
            <option value="">Selecione</option>
            ${state.store.products.map((productItem) => `<option value="${productItem.id}">${productItem.name}</option>`).join("")}
          </select>
        </label>
        <label>Tipo
          <select name="type">
            <option value="key">Key</option>
            <option value="link">Link unico</option>
          </select>
        </label>
        <label>Entregaveis<textarea name="keys" rows="10" placeholder="Uma key ou link por linha" required></textarea></label>
        <button class="primary-button" type="submit"><i data-lucide="upload"></i> Importar entregaveis</button>
      </form>
      <div class="panel admin-panel">
        <h2>Entregaveis cadastrados</h2>
        <div class="admin-list">
          ${(state.store.gameKeys || []).map((item) => `
            <div class="admin-item text-only">
              <div>
                <strong>${item.productName || "Produto"}</strong>
                <span>${item.type || "key"} - ${item.status} ${item.orderId ? `- pedido ${item.orderId}` : ""}</span>
              </div>
              <code>${item.keyCode}</code>
            </div>
          `).join("") || `<p>Nenhum entregavel cadastrado.</p>`}
        </div>
      </div>
    </div>
  `;
}

function renderTerms() {
  setApp(`
    <section class="container text-page panel">
      <span class="eyebrow">Transparencia</span>
      <h1>Termos e condicoes</h1>
      <p>A PRIME PIXEL organiza produtos digitais com entrega rapida, controle de estoque e suporte direto. Pagamentos, entrega e licencas devem seguir as politicas comerciais e juridicas aplicaveis.</p>
    </section>
  `);
}

function addToCart(id, open = true) {
  const item = getProduct(id);
  if (!item) return;
  const existing = state.cart.find((cartItem) => cartItem.id === id);
  if (existing) {
    existing.quantity += 1;
  }
  else state.cart.push({ id, quantity: 1 });
  saveCart();
  renderCart();
  trackMetaPixel("AddToCart", metaContentFromProduct(item));
  toast("Produto adicionado ao carrinho.");
  if (open) openCart();
}

function renderCart() {
  const existingItems = state.cart.filter((cartItem) => getProduct(cartItem.id));
  if (existingItems.length !== state.cart.length) {
    state.cart = existingItems;
    saveCart();
  }
  const items = document.querySelector("#cartItems");
  const badge = document.querySelector("#cartBadge");
  const count = state.cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = state.cart.reduce((sum, cartItem) => {
    const item = getProduct(cartItem.id);
    return sum + (item?.price || 0) * cartItem.quantity;
  }, 0);
  const couponDiscount = state.appliedCoupon
    ? state.appliedCoupon.discountType === "fixed"
      ? Number(state.appliedCoupon.discountValue || 0)
      : subtotal * (Number(state.appliedCoupon.discountValue || state.appliedCoupon.discountPercent || 0) / 100)
    : 0;
  const total = Math.max(0, subtotal - couponDiscount);

  badge.hidden = count === 0;
  badge.textContent = count > 99 ? "99+" : String(count);
  document.querySelector("#cartTotal").textContent = currency(total);

  if (!state.cart.length) {
    items.innerHTML = `
      <div class="empty-cart">
        <div>
          <i data-lucide="shopping-cart"></i>
          <strong>Seu carrinho esta vazio.</strong>
          <p>Escolha um produto para iniciar uma compra segura.</p>
        </div>
      </div>
    `;
    createIcons();
    return;
  }

  items.innerHTML = state.cart.map((cartItem) => {
    const item = getProduct(cartItem.id);
    if (!item) return "";
    return `
      <div class="cart-line">
        <img src="${item.image}" alt="" />
        <div>
          <strong>${item.name}</strong>
          <span>${currency(item.price)}</span>
        </div>
        <div class="quantity-controls" aria-label="Quantidade de ${item.name}">
          <button type="button" data-decrease="${item.id}" aria-label="Diminuir quantidade">-</button>
          <output>${cartItem.quantity}</output>
          <button type="button" data-increase="${item.id}" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>
    `;
  }).join("");
  createIcons();
}

function updateQuantity(id, delta) {
  const item = state.cart.find((cartItem) => cartItem.id === id);
  if (!item) return;
  const productItem = getProduct(id);
  item.quantity += delta;
  if (item.quantity <= 0) state.cart = state.cart.filter((cartItem) => cartItem.id !== id);
  saveCart();
  renderCart();
  if (delta > 0 && productItem) trackMetaPixel("AddToCart", metaContentFromProduct(productItem));
}

function applyCoupon() {
  const input = document.querySelector("#couponInput");
  const message = document.querySelector("#couponMessage");
  const code = input.value.trim().toUpperCase();
  const coupon = state.store.coupons.find((item) => item.code.toUpperCase() === code && item.active);
  if (!coupon) {
    state.appliedCoupon = null;
    message.textContent = "Cupom invalido ou inativo.";
    renderCart();
    return;
  }
  state.appliedCoupon = coupon;
  message.textContent = coupon.discountType === "fixed"
    ? `${currency(coupon.discountValue)} aplicado ao carrinho.`
    : `${coupon.discountValue || coupon.discountPercent}% aplicado ao carrinho.`;
  renderCart();
}

function openCart() {
  document.body.classList.add("cart-open");
  document.querySelector("#cartDrawer").classList.add("open");
  document.querySelector("#cartDrawer").setAttribute("aria-hidden", "false");
}

function closeCart() {
  document.body.classList.remove("cart-open");
  document.querySelector("#cartDrawer").classList.remove("open");
  document.querySelector("#cartDrawer").setAttribute("aria-hidden", "true");
}

function setupSearch(inputSelector, resultSelector) {
  const input = document.querySelector(inputSelector);
  const results = document.querySelector(resultSelector);
  if (!input || !results) return;

  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    if (!query) {
      results.hidden = true;
      results.innerHTML = "";
      return;
    }
    const matches = allProducts().filter((item) => item.name.toLowerCase().includes(query)).slice(0, 8);
    results.innerHTML = matches.length
      ? matches.map((item) => `
        <a class="search-result" href="#/produto/${item.id}">
          <img src="${item.image}" alt="" />
          <span>${item.name}<small>${getCategory(item.categoryId)?.name || "Produto"}</small></span>
          <strong>${currency(item.price)}</strong>
        </a>
      `).join("")
      : `<div class="search-result"><span>Nenhum produto encontrado</span></div>`;
    results.hidden = false;
  });
}

function updateAuthLink() {
  const link = document.querySelector("#authLink");
  if (!link) return;
  if (state.customer) {
    link.href = "#/conta";
    link.innerHTML = `<i data-lucide="circle-user-round"></i><span>Minhas compras</span>`;
  } else {
    link.href = "#/login";
    link.innerHTML = `<i data-lucide="user"></i><span>Entrar</span>`;
  }
}

function toast(message) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.hidden = false;
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => {
    element.hidden = true;
  }, 2800);
}

function createIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function requireConfirm(message) {
  return window.confirm(message);
}

function fillForm(form, values) {
  Object.entries(values).forEach(([key, value]) => {
    const field = form.elements[key];
    if (!field) return;
    if (field.type === "checkbox") field.checked = Boolean(value);
    else field.value = value ?? "";
  });
}

function setFormBusy(form, busy) {
  form.setAttribute("aria-busy", String(busy));
  form.querySelectorAll("button, input, select, textarea").forEach((field) => {
    field.disabled = busy;
  });
}

function validateAdminProduct(item) {
  if (!item.name.trim()) return "Informe o nome do produto.";
  if (!item.categoryId) return "Selecione uma categoria.";
  if (!item.image.trim()) return "Informe a imagem do produto.";
  if (!Number.isFinite(item.price) || item.price < 0) return "Informe um preco valido.";
  if (!Number.isInteger(item.stock) || item.stock < 0) return "Informe um estoque valido.";
  return "";
}

async function handleProductForm(form) {
  const data = new FormData(form);
  const item = {
    id: String(data.get("id") || ""),
    name: String(data.get("name")),
    categoryId: String(data.get("categoryId")),
    image: String(data.get("image")),
    price: Number(data.get("price")),
    oldPrice: Number(data.get("oldPrice")) || 0,
    discountPercent: Number(data.get("discountPercent")) || 0,
    stock: Number(data.get("stock")),
    description: String(data.get("description")),
    active: data.has("active"),
    isFeatured: data.has("isFeatured"),
    deliveryType: String(data.get("deliveryType") || "key"),
    deliveryUrl: String(data.get("deliveryUrl") || ""),
    delivery: "Entrega digital imediata",
  };
  const error = validateAdminProduct(item);
  if (error) {
    toast(error);
    return;
  }
  try {
    toast("Salvando produto...");
    setFormBusy(form, true);
    await persistRemote("/api/products", "POST", item);
    toast("Produto salvo no Supabase.");
  } catch (error) {
    toast(error.message);
  } finally {
    setFormBusy(form, false);
  }
}

async function handleCategoryForm(form) {
  const data = new FormData(form);
  const item = {
    id: String(data.get("id") || ""),
    name: String(data.get("name")),
    description: String(data.get("description")),
    active: data.has("active"),
    featured: data.has("active"),
  };
  if (!item.name.trim()) return toast("Informe o nome da categoria.");
  try {
    toast("Salvando categoria...");
    setFormBusy(form, true);
    await persistRemote("/api/categories", "POST", item);
    toast("Categoria salva no Supabase.");
  } catch (error) {
    toast(error.message);
  } finally {
    setFormBusy(form, false);
  }
}

async function handleCouponForm(form) {
  const data = new FormData(form);
  const item = {
    id: String(data.get("id") || ""),
    code: String(data.get("code")).trim().toUpperCase(),
    discountType: String(data.get("discountType") || "percentage"),
    discountValue: Number(data.get("discountValue")),
    active: data.has("active"),
    startsAt: String(data.get("startsAt") || "") || null,
    expiresAt: String(data.get("expiresAt") || "") || null,
    maxUses: String(data.get("maxUses") || "") || null,
    minOrderValue: Number(data.get("minOrderValue")) || 0,
    productId: String(data.get("productId") || "") || null,
  };
  if (!item.code) return toast("Informe o codigo do cupom.");
  if (!Number.isFinite(item.discountValue) || item.discountValue <= 0) return toast("Informe um desconto valido.");
  try {
    toast("Salvando cupom...");
    setFormBusy(form, true);
    await persistRemote("/api/coupons", "POST", item);
    toast("Cupom salvo no Supabase.");
  } catch (error) {
    toast(error.message);
  } finally {
    setFormBusy(form, false);
  }
}

async function handleKeyForm(form) {
  const data = new FormData(form);
  const productId = String(data.get("productId") || "");
  const keys = String(data.get("keys") || "");
  const type = String(data.get("type") || "key");
  if (!productId) return toast("Selecione o produto dos entregaveis.");
  if (!keys.trim()) return toast("Informe ao menos um entregavel.");
  try {
    toast("Importando entregaveis...");
    setFormBusy(form, true);
    const result = await persistRemote("/api/game-keys", "POST", { productId, keys, type });
    toast(`${result.imported || 0} entregavel(is) importado(s).`);
    form.reset();
  } catch (error) {
    toast(error.message);
  } finally {
    setFormBusy(form, false);
  }
}

async function refreshCheckoutQuote() {
  if (!state.cart.length) {
    state.checkoutQuote = null;
    if (route().path === "/checkout") renderCheckout();
    return null;
  }
  const couponInput = document.querySelector("#checkoutCoupon");
  state.checkoutCoupon = String(couponInput?.value || state.checkoutCoupon || "").trim().toUpperCase();
  const result = await apiRequest("/api/cart/calculate", {
    method: "POST",
    body: { items: cartPayload(), coupon: state.checkoutCoupon },
  });
  if (!result?.ok) {
    state.checkoutQuote = null;
    toast(result?.error || "Nao foi possivel calcular o carrinho.");
    if (route().path === "/checkout") renderCheckout();
    return null;
  }
  state.checkoutQuote = result.data;
  if (route().path === "/checkout") renderCheckout();
  return result.data;
}

async function handlePixCheckout(form) {
  const data = new FormData(form);
  const customer = {
    name: String(data.get("name") || ""),
    email: String(data.get("email") || ""),
    phone: String(data.get("phone") || ""),
  };
  if (!customer.email.trim()) return toast("Informe o email para receber a entrega.");
  try {
    toast("Gerando Pix...");
    setFormBusy(form, true);
    const result = await apiRequest("/api/checkout/pix", {
      method: "POST",
      body: {
        items: cartPayload(),
        coupon: state.checkoutCoupon,
        customer,
      },
    });
    if (!result?.ok) throw new Error(result?.error || "Nao foi possivel gerar o Pix.");
    state.checkoutQuote = result.data.quote;
    state.pixPayment = {
      orderId: result.data.orderId,
      paymentId: result.data.paymentId,
      qrCode: result.data.qrCode,
      pixCopyPaste: result.data.pixCopyPaste,
      qrCodeBase64: result.data.qrCodeBase64,
      ticketUrl: result.data.ticketUrl,
      expiresAt: result.data.expiresAt,
      sandbox: result.data.sandbox,
    };
    rememberLocalOrder(result.data.orderId);
    state.orderStatus = {
      order: { id: result.data.orderId, status: "pending" },
      items: [],
      deliveries: [],
      keys: [],
    };
    toast("Pix gerado com seguranca.");
    renderCheckout();
    fetchOrderStatus(result.data.orderId, true);
    startOrderPolling(result.data.orderId);
  } catch (error) {
    toast(error.message);
  } finally {
    setFormBusy(form, false);
  }
}

document.addEventListener("submit", (event) => {
  if (event.target.id === "adminLoginForm") {
    event.preventDefault();
    handleAdminLogin(event.target);
  }
  if (event.target.id === "customerLoginForm") {
    event.preventDefault();
    handleCustomerLogin(event.target);
  }
  if (event.target.id === "productForm") {
    event.preventDefault();
    handleProductForm(event.target);
  }
  if (event.target.id === "categoryForm") {
    event.preventDefault();
    handleCategoryForm(event.target);
  }
  if (event.target.id === "couponForm") {
    event.preventDefault();
    handleCouponForm(event.target);
  }
  if (event.target.id === "keyForm") {
    event.preventDefault();
    handleKeyForm(event.target);
  }
});

document.addEventListener("click", (event) => {
  const whatsappLink = event.target.closest("a[href*='wa.me']");
  if (whatsappLink) {
    const payload = { content_name: "WhatsApp PRIME PIXEL", content_category: "contact" };
    trackMetaPixel("Contact", payload);
    trackMetaPixel("Lead", payload);
  }

  const buyButton = event.target.closest("[data-buy]");
  if (buyButton) return addToCart(buyButton.dataset.buy, true);

  const addButton = event.target.closest("[data-add]");
  if (addButton) return addToCart(addButton.dataset.add, false);

  const increaseButton = event.target.closest("[data-increase]");
  if (increaseButton) return updateQuantity(increaseButton.dataset.increase, 1);

  const decreaseButton = event.target.closest("[data-decrease]");
  if (decreaseButton) return updateQuantity(decreaseButton.dataset.decrease, -1);

  const editProduct = event.target.closest("[data-edit-product]");
  if (editProduct) {
    const item = getProduct(editProduct.dataset.editProduct);
    fillForm(document.querySelector("#productForm"), item);
    document.querySelector("#productForm h2").textContent = "Editar produto";
  }

  const deleteProduct = event.target.closest("[data-delete-product]");
  if (deleteProduct && requireConfirm("Apagar este produto?")) {
    persistRemote(`/api/products/${encodeURIComponent(deleteProduct.dataset.deleteProduct)}`, "DELETE")
      .then(() => toast("Produto apagado no Supabase."))
      .catch((error) => toast(error.message));
  }

  const editCategory = event.target.closest("[data-edit-category]");
  if (editCategory) {
    const item = getCategory(editCategory.dataset.editCategory);
    fillForm(document.querySelector("#categoryForm"), item);
    document.querySelector("#categoryForm h2").textContent = "Editar categoria";
  }

  const deleteCategory = event.target.closest("[data-delete-category]");
  if (deleteCategory && requireConfirm("Apagar esta categoria? Produtos desta categoria ficarao sem grupo.")) {
    persistRemote(`/api/categories/${encodeURIComponent(deleteCategory.dataset.deleteCategory)}`, "DELETE")
      .then(() => toast("Categoria apagada no Supabase."))
      .catch((error) => toast(error.message));
  }

  const editCoupon = event.target.closest("[data-edit-coupon]");
  if (editCoupon) {
    const item = state.store.coupons.find((coupon) => String(coupon.id || coupon.code) === editCoupon.dataset.editCoupon);
    if (!item) return;
    fillForm(document.querySelector("#couponForm"), {
      ...item,
      discountValue: item.discountValue || item.discountPercent,
      startsAt: item.startsAt ? String(item.startsAt).slice(0, 16) : "",
      expiresAt: item.expiresAt ? String(item.expiresAt).slice(0, 16) : "",
      maxUses: item.maxUses || "",
      minOrderValue: item.minOrderValue || 0,
      productId: item.productId || "",
    });
    document.querySelector("#couponForm h2").textContent = "Editar cupom";
  }

  const deleteCoupon = event.target.closest("[data-delete-coupon]");
  if (deleteCoupon && requireConfirm("Apagar este cupom?")) {
    persistRemote(`/api/coupons/${encodeURIComponent(deleteCoupon.dataset.deleteCoupon)}`, "DELETE")
      .then(() => toast("Cupom apagado no Supabase."))
      .catch((error) => toast(error.message));
  }

  if (event.target.closest("[data-checkout-coupon]")) {
    refreshCheckoutQuote();
    return;
  }

  const generatePix = event.target.closest("[data-generate-pix]");
  if (generatePix) {
    event.preventDefault();
    const form = generatePix.closest("form");
    if (form) handlePixCheckout(form);
    return;
  }

  const copyPix = event.target.closest("[data-copy-pix]");
  if (copyPix) {
    navigator.clipboard?.writeText(copyPix.dataset.copyPix);
    toast("Codigo copiado.");
    return;
  }

  if (event.target.closest("[data-close-purchase-popup]")) {
    state.purchasePopupOrderId = null;
    renderCheckout();
    return;
  }

  if (event.target.closest("[data-admin-logout]")) {
    apiRequest("/api/admin/logout", { method: "POST" }).then(() => {
      state.adminAuthenticated = false;
      state.adminChecked = true;
      toast("Voce saiu do painel.");
      navigate("/");
    });
    return;
  }

  if (event.target.closest("[data-customer-logout]")) {
    apiRequest("/api/customer/logout", { method: "POST" }).then(() => {
      state.customer = null;
      toast("Voce saiu da conta.");
      navigate("/login");
    });
    return;
  }

  const adminNav = event.target.closest("a.admin-nav[href^='/admin']");
  if (adminNav) {
    event.preventDefault();
    navigate(adminNav.getAttribute("href"));
    return;
  }

  if (event.target.closest("a[href='#/']")) {
    event.preventDefault();
    navigate("/");
    closeCart();
    return;
  }

  if (event.target.closest("[data-seed-order]")) {
    state.store.orders.unshift({
      id: `PX-${Math.floor(1100 + Math.random() * 900)}`,
      customer: "Cliente demonstracao",
      total: allProducts()[0]?.price || 0,
      status: "Pago",
      date: new Date().toISOString().slice(0, 10),
    });
    saveStore();
    persistRemote("/api/orders", "POST", state.store.orders[0]);
    toast("Pedido de exemplo criado.");
    render();
  }
});

document.querySelector("#cartButton").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
document.querySelector("#cartDrawer").addEventListener("click", (event) => {
  if (event.target.id === "cartDrawer") closeCart();
});
document.querySelector("#applyCoupon").addEventListener("click", applyCoupon);

document.querySelector("#supportButton").addEventListener("click", (event) => {
  event.stopPropagation();
  const menu = document.querySelector("#supportMenu");
  menu.hidden = !menu.hidden;
});

document.addEventListener("click", (event) => {
  const support = document.querySelector(".support-wrap");
  if (support && !support.contains(event.target)) document.querySelector("#supportMenu").hidden = true;
  document.querySelectorAll(".search-results").forEach((element) => {
    if (!element.closest(".search-wrap").contains(event.target)) element.hidden = true;
  });
});

document.querySelector("#mobileSearchToggle").addEventListener("click", () => {
  const search = document.querySelector("#mobileSearch");
  search.hidden = !search.hidden;
  if (!search.hidden) document.querySelector("#mobileSearchInput").focus();
});

window.addEventListener("hashchange", render);
window.addEventListener("popstate", render);
renderCart();
setupSearch("#searchInput", "#searchResults");
setupSearch("#mobileSearchInput", "#mobileSearchResults");
Promise.all([checkAdminSession(), checkCustomerSession()]).then(() => {
  render();
  syncFromApi();
});


