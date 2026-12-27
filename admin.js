const $ = (s) => document.querySelector(s);
const avisar = (t) => ($("[data-aviso]").textContent = t);
let itens = [];

function mostrar(logado) {
  $("#login").hidden = logado;
  $("#area").hidden = !logado;
  if (logado) listar();
}

async function listar() {
  const { data, error } = await banco.from("montagens").select("*")
    .order("criado_em", { ascending: false });
  if (error) return avisar("Erro ao listar: " + error.message);
  itens = data;
  $("[data-galeria]").replaceChildren(...data.map((item) => {
    const cartao = criarCartao(item);
    const botao = document.createElement("button");
    botao.className = "btn btn--small";
    botao.textContent = item.apagado_em ? "Restaurar" : "Tirar do site";
    cartao.classList.toggle("oculto", Boolean(item.apagado_em));
    botao.onclick = async () => {
      const { error } = await banco.from("montagens")
        .update({ apagado_em: item.apagado_em ? null : new Date().toISOString() })
        .eq("id", item.id);
      if (error) return avisar("Erro: " + error.message);
      listar();
    };
    cartao.append(botao);
    return cartao;
  }));
}

// Reduz fotos grandes antes de enviar, para economizar espaço
async function reduzir(arquivo) {
  if (!arquivo.type.startsWith("image/")) return arquivo;
  const img = await createImageBitmap(arquivo);
  const escala = Math.min(1, 1600 / Math.max(img.width, img.height));
  const tela = document.createElement("canvas");
  tela.width = img.width * escala;
  tela.height = img.height * escala;
  tela.getContext("2d").drawImage(img, 0, 0, tela.width, tela.height);
  return new Promise((ok) => tela.toBlob(ok, "image/jpeg", 0.85));
}

$("#login").onsubmit = async (e) => {
  e.preventDefault();
  const { email, senha } = e.target.elements;
  const { error } = await banco.auth.signInWithPassword({ email: email.value, password: senha.value });
  if (error) return avisar("E-mail ou senha incorretos.");
  avisar("");
  mostrar(true);
};

$("#envio").onsubmit = async (e) => {
  e.preventDefault();
  const form = e.target;
  const botao = form.querySelector("button");
  const arquivos = [...form.elements.arquivos.files];
  botao.disabled = true;
  try {
    for (const [i, original] of arquivos.entries()) {
      avisar(`Enviando ${i + 1} de ${arquivos.length}…`);
      const video = original.type.startsWith("video/");
      const arquivo = await reduzir(original);
      const ext = video ? original.name.split(".").pop().toLowerCase() : "jpg";
      const caminho = `${crypto.randomUUID()}.${ext}`;
      const envio = await banco.storage.from("montagens").upload(caminho, arquivo, { contentType: arquivo.type });
      if (envio.error) throw envio.error;
      const salvo = await banco.from("montagens")
        .insert({ titulo: form.elements.titulo.value.trim(), tipo: video ? "video" : "foto", caminho });
      if (salvo.error) throw salvo.error;
    }
    form.reset();
    avisar("Publicado.");
  } catch (erro) {
    avisar("Falha no envio: " + erro.message);
  }
  botao.disabled = false;
  listar();
};

$("#backup").onclick = async () => {
  try {
    const zip = new JSZip();
    zip.file("dados.json", JSON.stringify(itens, null, 2));
    for (const [i, item] of itens.entries()) {
      avisar(`Baixando ${i + 1} de ${itens.length}…`);
      const { data, error } = await banco.storage.from("montagens").download(item.caminho);
      if (error) throw error;
      zip.file(item.caminho, data);
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await zip.generateAsync({ type: "blob" }));
    link.download = `backup-montagens-${new Date().toISOString().slice(0, 10)}.zip`;
    link.click();
    avisar("Backup baixado.");
  } catch (erro) {
    avisar("Falha no backup: " + erro.message);
  }
};

$("#sair").onclick = async () => {
  await banco.auth.signOut();
  mostrar(false);
};

if (banco) banco.auth.getSession().then(({ data }) => mostrar(Boolean(data.session)));
else {
  $("#login").hidden = true;
  avisar("Configure o arquivo banco-config.js (veja o LEIA-ME).");
}
