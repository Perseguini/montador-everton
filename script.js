/* ==========================================================
   Montador Everton — interações
   ========================================================== */

/* ---------- CONFIGURAÇÃO: edite aqui ---------- */
const CONFIG = {
  // WhatsApp com código do país + DDD + número, só dígitos. Exemplo: 5567999999999
  whatsapp: "5567999999999",
  instagram: "montador_everton",
  mensagemPadrao: "Olá, Everton! Vi seu site e quero pedir um orçamento de montagem.",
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

/* ---------- Fita métrica: progresso da rolagem ---------- */
let aguardandoFrame = false;

function atualizarFita() {
  const rolavel = document.documentElement.scrollHeight - window.innerHeight;
  const progresso = rolavel > 0 ? window.scrollY / rolavel : 0;
  document.documentElement.style.setProperty("--progresso", Math.min(1, Math.max(0, progresso)).toFixed(4));
  aguardandoFrame = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!aguardandoFrame) {
      aguardandoFrame = true;
      requestAnimationFrame(atualizarFita);
    }
  },
  { passive: true }
);
window.addEventListener("resize", atualizarFita);
atualizarFita();

/* ---------- Pedido de serviços ---------- */
const itens = document.querySelectorAll(".item");
const listaResumo = document.querySelector(".resumo__lista");
const vazio = document.querySelector(".resumo__vazio");
const limpar = document.querySelector(".resumo__limpar");
const botaoPedido = document.querySelector("[data-wa-pedido]");

function selecionados() {
  return [...itens]
    .filter((i) => i.getAttribute("aria-pressed") === "true")
    .map((i) => i.dataset.servico);
}

function atualizarPedido() {
  const lista = selecionados();

  listaResumo.innerHTML = "";
  lista.forEach((nome) => {
    const li = document.createElement("li");
    li.textContent = nome;
    listaResumo.appendChild(li);
  });

  vazio.hidden = lista.length > 0;
  limpar.hidden = lista.length === 0;

  if (lista.length === 0) {
    botaoPedido.textContent = "Pedir orçamento no WhatsApp";
    botaoPedido.href = linkWhatsApp(CONFIG.mensagemPadrao);
  } else {
    botaoPedido.textContent = `Pedir orçamento (${lista.length})`;
    const texto =
      "Olá, Everton! Vi seu site e quero um orçamento para:\n" +
      lista.map((s) => `- ${s}`).join("\n");
    botaoPedido.href = linkWhatsApp(texto);
  }
  botaoPedido.target = "_blank";
  botaoPedido.rel = "noopener";
}

itens.forEach((item) => {
  item.addEventListener("click", () => {
    const ativo = item.getAttribute("aria-pressed") === "true";
    item.setAttribute("aria-pressed", String(!ativo));
    atualizarPedido();
  });
});

limpar.addEventListener("click", () => {
  itens.forEach((i) => i.setAttribute("aria-pressed", "false"));
  atualizarPedido();
});

atualizarPedido();

/* ---------- Antes e depois ---------- */
document.querySelectorAll(".ba").forEach((ba) => {
  const range = ba.querySelector(".ba__range");
  const mover = () => ba.style.setProperty("--pos", `${range.value}%`);
  range.addEventListener("input", mover);
  mover();
});
