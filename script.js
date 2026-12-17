/* ==========================================================
   Everton Montador — interações

   ÍNDICE
   1. Configuração (edite aqui)
   2. Links de contato
   3. Logo
   4. Menu no celular
   5. Slider do início
   6. Pedido de serviços
   ========================================================== */

"use strict";


/* ---------- 1. Configuração (edite aqui) ---------- */

const CONFIG = {
  // WhatsApp: código do país + DDD + número, só dígitos. Exemplo: 5544999999999
  whatsapp: "5544999811790",

  // Usuário do Instagram, sem o @
  instagram: "montador_everton",

  // Mensagem enviada quando o cliente não marcou nenhum serviço
  mensagemPadrao: "Olá, Everton! Vi seu site e quero pedir um orçamento de montagem.",

  // Salve a logo do Everton neste caminho e ela entra sozinha no site
  logo: "img/logo.png",

  // Tempo entre os slides, em milissegundos
  tempoSlide: 6500,
};


/* ---------- 2. Links de contato ---------- */

function linkWhatsApp(texto) {
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
}

function abrirEmOutraAba(link) {
  link.target = "_blank";
  link.rel = "noopener";
}

document.querySelectorAll("[data-wa]").forEach((link) => {
  link.href = linkWhatsApp(CONFIG.mensagemPadrao);
  abrirEmOutraAba(link);
});

document.querySelectorAll("[data-instagram]").forEach((link) => {
  link.href = `https://www.instagram.com/${CONFIG.instagram}/`;
});

document.querySelectorAll("[data-ano]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});


/* ---------- 3. Logo ---------- */

// Usa img/logo.png se o arquivo existir; senão, mantém a logo provisória
const testeLogo = new Image();

testeLogo.onload = () => {
  document.querySelectorAll("[data-logo]").forEach((img) => {
    img.src = CONFIG.logo;
    img.alt = "Logo do Everton Montador";
  });
};

testeLogo.src = CONFIG.logo;


/* ---------- 4. Menu no celular ---------- */

const menuBtn = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");

function definirMenu(aberto) {
  menu.dataset.open = String(aberto);
  menuBtn.setAttribute("aria-expanded", String(aberto));
  menuBtn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
}

menuBtn.addEventListener("click", () => {
  definirMenu(menu.dataset.open !== "true");
});

menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => definirMenu(false));
});


/* ---------- 5. Slider do início ---------- */

const hero = document.querySelector(".hero");
const slides = [...hero.querySelectorAll(".slide")];
const pontos = [...hero.querySelectorAll(".hero__dots button")];
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let slideAtual = 0;
let timer = null;

function mostrarSlide(indice) {
  slideAtual = (indice + slides.length) % slides.length;

  slides.forEach((slide, i) => {
    const ativo = i === slideAtual;
    slide.classList.toggle("is-active", ativo);
    slide.setAttribute("aria-hidden", String(!ativo));
  });

  pontos.forEach((ponto, i) => {
    if (i === slideAtual) {
      ponto.setAttribute("aria-current", "true");
    } else {
      ponto.removeAttribute("aria-current");
    }
  });
}

function pararAutomatico() {
  clearInterval(timer);
  timer = null;
}

function iniciarAutomatico() {
  if (reduzirMovimento) return;

  pararAutomatico();
  timer = setInterval(() => mostrarSlide(slideAtual + 1), CONFIG.tempoSlide);
}

function irPara(indice) {
  mostrarSlide(indice);
  iniciarAutomatico();
}

hero.querySelector(".hero__arrow--prev").addEventListener("click", () => irPara(slideAtual - 1));
hero.querySelector(".hero__arrow--next").addEventListener("click", () => irPara(slideAtual + 1));
pontos.forEach((ponto, i) => ponto.addEventListener("click", () => irPara(i)));

// Pausa enquanto o mouse está em cima ou o foco está dentro do slider
hero.addEventListener("mouseenter", pararAutomatico);
hero.addEventListener("mouseleave", iniciarAutomatico);
hero.addEventListener("focusin", pararAutomatico);
hero.addEventListener("focusout", iniciarAutomatico);

// Arrastar o dedo no celular
let toqueInicial = null;

hero.addEventListener("touchstart", (evento) => {
  toqueInicial = evento.touches[0].clientX;
}, { passive: true });

hero.addEventListener("touchend", (evento) => {
  if (toqueInicial === null) return;

  const diferenca = evento.changedTouches[0].clientX - toqueInicial;
  toqueInicial = null;

  if (Math.abs(diferenca) > 50) {
    irPara(slideAtual + (diferenca < 0 ? 1 : -1));
  }
}, { passive: true });

iniciarAutomatico();


/* ---------- 6. Pedido de serviços ---------- */

const tiles = document.querySelectorAll(".tile");
const barra = document.querySelector(".barra");
const contagem = document.querySelector("[data-contagem]");
const botaoLimpar = document.querySelector(".barra__limpar");
const botaoPedido = document.querySelector("[data-wa-pedido]");

function servicosMarcados() {
  return [...tiles]
    .filter((tile) => tile.getAttribute("aria-pressed") === "true")
    .map((tile) => tile.dataset.servico);
}

function montarMensagem(servicos) {
  if (servicos.length === 0) return CONFIG.mensagemPadrao;

  const lista = servicos.map((servico) => `- ${servico}`).join("\n");
  return `Olá, Everton! Vi seu site e quero um orçamento para:\n${lista}`;
}

function atualizarPedido() {
  const servicos = servicosMarcados();
  const total = servicos.length;

  barra.classList.toggle("is-visible", total > 0);
  document.body.classList.toggle("tem-pedido", total > 0);

  contagem.textContent = `${total} ${total === 1 ? "serviço marcado" : "serviços marcados"}`;

  botaoPedido.href = linkWhatsApp(montarMensagem(servicos));
  abrirEmOutraAba(botaoPedido);
}

tiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    const marcado = tile.getAttribute("aria-pressed") === "true";
    tile.setAttribute("aria-pressed", String(!marcado));
    atualizarPedido();
  });
});

botaoLimpar.addEventListener("click", () => {
  tiles.forEach((tile) => tile.setAttribute("aria-pressed", "false"));
  atualizarPedido();
});

atualizarPedido();
