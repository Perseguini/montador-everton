/* ==========================================================
   Montador Everton — interações
   ========================================================== */

/* ---------- CONFIGURAÇÃO: edite aqui ---------- */
const CONFIG = {
  // WhatsApp com código do país + DDD + número, só dígitos. Exemplo: 5567999999999
  whatsapp: "5567999999999",
  instagram: "montador_everton",
  mensagemPadrao: "Olá, Everton! Vi seu site e quero pedir um orçamento de montagem.",
  // Salve a logo do Everton nesse caminho e ela entra sozinha no site
  logo: "img/logo.png",
  // Tempo de troca dos slides, em milissegundos
  tempoSlide: 6500,
};

/* ---------- Links de WhatsApp e Instagram ---------- */
function linkWhatsApp(texto) {
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
}

document.querySelectorAll("[data-wa]").forEach((a) => {
  a.href = linkWhatsApp(CONFIG.mensagemPadrao);
  a.target = "_blank";
  a.rel = "noopener";
});

document.querySelectorAll("[data-instagram]").forEach((a) => {
  a.href = `https://www.instagram.com/${CONFIG.instagram}/`;
});

document.querySelectorAll("[data-ano]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

/* ---------- Logo: usa img/logo.png se existir ---------- */
const testeLogo = new Image();
testeLogo.onload = () => {
  document.querySelectorAll("[data-logo]").forEach((espaco) => {
    const img = new Image();
    img.src = CONFIG.logo;
    img.alt = "Logo do Everton Montador";
    espaco.replaceChildren(img);
  });
};
testeLogo.src = CONFIG.logo;

/* ---------- Menu no celular ---------- */
const menuBtn = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");

function fecharMenu() {
  menu.dataset.open = "false";
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Abrir menu");
}

menuBtn.addEventListener("click", () => {
  const abrir = menu.dataset.open !== "true";
  menu.dataset.open = String(abrir);
  menuBtn.setAttribute("aria-expanded", String(abrir));
  menuBtn.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
});

menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", fecharMenu));

/* ---------- Slider do início ---------- */
const hero = document.querySelector(".hero");
const slides = [...hero.querySelectorAll(".slide")];
const pontos = [...hero.querySelectorAll(".hero__dots button")];
let atual = 0;
let timer = null;

function mostrar(n) {
  atual = (n + slides.length) % slides.length;
  slides.forEach((s, i) => {
    const ativo = i === atual;
    s.classList.toggle("is-active", ativo);
    s.setAttribute("aria-hidden", String(!ativo));
  });
  pontos.forEach((p, i) => {
    if (i === atual) p.setAttribute("aria-current", "true");
    else p.removeAttribute("aria-current");
  });
}

const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function iniciarAuto() {
  if (reduzirMovimento) return;
  pararAuto();
  timer = setInterval(() => mostrar(atual + 1), CONFIG.tempoSlide);
}

function pararAuto() {
  clearInterval(timer);
  timer = null;
}

hero.querySelector(".hero__arrow--prev").addEventListener("click", () => { mostrar(atual - 1); iniciarAuto(); });
hero.querySelector(".hero__arrow--next").addEventListener("click", () => { mostrar(atual + 1); iniciarAuto(); });
pontos.forEach((p, i) => p.addEventListener("click", () => { mostrar(i); iniciarAuto(); }));

// Pausa enquanto o mouse está em cima ou o teclado está dentro do slider
hero.addEventListener("mouseenter", pararAuto);
hero.addEventListener("mouseleave", iniciarAuto);
hero.addEventListener("focusin", pararAuto);
hero.addEventListener("focusout", iniciarAuto);

// Gesto de arrastar no celular
let toqueInicial = null;
hero.addEventListener("touchstart", (e) => { toqueInicial = e.touches[0].clientX; }, { passive: true });
hero.addEventListener("touchend", (e) => {
  if (toqueInicial === null) return;
  const diferenca = e.changedTouches[0].clientX - toqueInicial;
  if (Math.abs(diferenca) > 50) { mostrar(atual + (diferenca < 0 ? 1 : -1)); iniciarAuto(); }
  toqueInicial = null;
}, { passive: true });

iniciarAuto();

/* ---------- Pedido de serviços ---------- */
const tiles = document.querySelectorAll(".tile");
const barra = document.querySelector(".barra");
const contagem = document.querySelector("[data-contagem]");
const limpar = document.querySelector(".barra__limpar");
const botaoPedido = document.querySelector("[data-wa-pedido]");

function selecionados() {
  return [...tiles]
    .filter((t) => t.getAttribute("aria-pressed") === "true")
    .map((t) => t.dataset.servico);
}

function atualizarPedido() {
  const lista = selecionados();
  const n = lista.length;

  barra.classList.toggle("is-visible", n > 0);
  document.body.classList.toggle("tem-pedido", n > 0);
  contagem.textContent = `${n} ${n === 1 ? "serviço marcado" : "serviços marcados"}`;

  const texto = n === 0
    ? CONFIG.mensagemPadrao
    : "Olá, Everton! Vi seu site e quero um orçamento para:\n" + lista.map((s) => `- ${s}`).join("\n");

  botaoPedido.href = linkWhatsApp(texto);
  botaoPedido.target = "_blank";
  botaoPedido.rel = "noopener";
}

tiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    const ativo = tile.getAttribute("aria-pressed") === "true";
    tile.setAttribute("aria-pressed", String(!ativo));
    atualizarPedido();
  });
});

limpar.addEventListener("click", () => {
  tiles.forEach((t) => t.setAttribute("aria-pressed", "false"));
  atualizarPedido();
});

atualizarPedido();
