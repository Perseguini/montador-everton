// Cole aqui os dados do seu projeto Supabase (Project Settings > API).
// Use SOMENTE a chave "anon / publishable". Nunca a "service_role / secret".
const SUPABASE_URL = "COLE_A_URL_AQUI";
const SUPABASE_KEY = "COLE_A_CHAVE_ANON_AQUI";

const banco = SUPABASE_URL.startsWith("http")
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

const urlArquivo = (caminho) =>
  banco.storage.from("montagens").getPublicUrl(caminho).data.publicUrl;

function criarCartao(item) {
  const figura = document.createElement("figure");
  const midia = document.createElement(item.tipo === "video" ? "video" : "img");
  midia.src = urlArquivo(item.caminho);
  if (item.tipo === "video") {
    midia.controls = true;
    midia.preload = "metadata";
    midia.playsInline = true;
  } else {
    midia.alt = item.titulo;
    midia.loading = "lazy";
  }
  const legenda = document.createElement("figcaption");
  legenda.textContent = item.titulo;
  figura.append(midia, legenda);
  return figura;
}
