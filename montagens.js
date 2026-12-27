const menuBtn = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");
menuBtn.addEventListener("click", () => {
  const aberto = menu.dataset.open !== "true";
  menu.dataset.open = aberto;
  menuBtn.setAttribute("aria-expanded", aberto);
});
document.querySelector("[data-ano]").textContent = new Date().getFullYear();

async function carregar() {
  const aviso = document.querySelector("[data-aviso]");
  if (!banco) return (aviso.textContent = "Em breve, fotos e vídeos das montagens.");

  try {
    const itens = (await buscarItens()).filter((item) => !item.oculto);
    aviso.textContent = itens.length ? "" : "Em breve, fotos e vídeos das montagens.";
    document.querySelector("[data-galeria]").append(...itens.map(criarCartao));
  } catch {
    aviso.textContent = "Não foi possível carregar. Atualize a página.";
  }
}
carregar();
