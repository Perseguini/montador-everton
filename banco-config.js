// Cole aqui os dados do seu projeto no Appwrite. Não use API Key no site.
const CONFIG_BANCO = {
  endpoint: "https://nyc.cloud.appwrite.io/v1",
  projeto: "6b305fb800100af9f6ae",
  database: "6b3061e6000101eeb81e",
  tabela: "montagens",
  bucket: "montagens",
};

let banco = null;
if (CONFIG_BANCO.endpoint.startsWith("http")) {
  const cliente = new Appwrite.Client().setEndpoint(CONFIG_BANCO.endpoint).setProject(CONFIG_BANCO.projeto);
  banco = {
    conta: new Appwrite.Account(cliente),
    tabelas: new Appwrite.TablesDB(cliente),
    arquivos: new Appwrite.Storage(cliente),
  };
}

const ALVO = { databaseId: CONFIG_BANCO.database, tableId: CONFIG_BANCO.tabela };

// Busca todos os itens, de 100 em 100
async function buscarItens() {
  const itens = [];
  while (true) {
    const { rows } = await banco.tabelas.listRows({ ...ALVO, queries: [
      Appwrite.Query.orderDesc("$createdAt"),
      Appwrite.Query.limit(100),
      Appwrite.Query.offset(itens.length),
    ] });
    itens.push(...rows);
    if (rows.length < 100) return itens;
  }
}

const urlArquivo = (fileId) =>
  banco.arquivos.getFileView({ bucketId: CONFIG_BANCO.bucket, fileId });

function criarCartao(item) {
  const figura = document.createElement("figure");
  const midia = document.createElement(item.tipo === "video" ? "video" : "img");
  midia.src = urlArquivo(item.arquivo);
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
