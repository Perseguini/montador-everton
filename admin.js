const $ = (s) => document.querySelector(s);
const avisar = (t) => ($("[data-aviso]").textContent = t);
let itens = [];

function mostrar(logado) {
  $("#login").hidden = logado;
  $("#area").hidden = !logado;
  if (logado) listar();
}

async function listar() {
  try {
    itens = await buscarItens();
  } catch (erro) {
    return avisar("Erro ao listar: " + erro.message);
  }
  $("[data-galeria]").replaceChildren(...itens.map((item) => {
    const cartao = criarCartao(item);
    const botao = document.createElement("button");
    botao.className = "btn btn--small";
    botao.textContent = item.oculto ? "Restaurar" : "Tirar do site";
    cartao.classList.toggle("oculto", item.oculto);
    botao.onclick = async () => {
      try {
        await banco.tabelas.updateRow({ ...ALVO, rowId: item.$id, data: { oculto: !item.oculto } });
      } catch (erro) {
        return avisar("Erro: " + erro.message);
      }
      listar();
    };
    const excluir = document.createElement("button");
    excluir.className = "btn btn--small";
    excluir.textContent = "Excluir";
    excluir.onclick = async () => {
      if (!confirm(`Excluir "${item.titulo}" para sempre? Não dá para desfazer.`)) return;
      excluir.disabled = true;
      try {
        try {
          await banco.arquivos.deleteFile({ bucketId: CONFIG_BANCO.bucket, fileId: item.arquivo });
        } catch (erro) {
          if (erro.code !== 404) throw erro; // arquivo que já não existe não impede a exclusão
        }
        await banco.tabelas.deleteRow({ ...ALVO, rowId: item.$id });
      } catch (erro) {
        excluir.disabled = false;
        return avisar("Não foi possível excluir: " + erro.message);
      }
      avisar("Excluído.");
      listar();
    };
    cartao.append(botao, " ", excluir);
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
  try {
    await banco.conta.createEmailPasswordSession({ email: email.value, password: senha.value });
  } catch (erro) {
    return avisar("Não foi possível entrar: " + erro.message);
  }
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
      const enviado = await banco.arquivos.createFile({
        bucketId: CONFIG_BANCO.bucket,
        fileId: Appwrite.ID.unique(),
        file: new File([arquivo], `montagem.${ext}`, { type: arquivo.type }),
      });
      await banco.tabelas.createRow({ ...ALVO, rowId: Appwrite.ID.unique(), data: {
        titulo: form.elements.titulo.value.trim(),
        tipo: video ? "video" : "foto",
        arquivo: enviado.$id,
        oculto: false,
      } });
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
      const resposta = await fetch(banco.arquivos.getFileDownload({ bucketId: CONFIG_BANCO.bucket, fileId: item.arquivo }));
      if (!resposta.ok) throw new Error("arquivo não encontrado");
      zip.file(`${item.arquivo}.${item.tipo === "video" ? "mp4" : "jpg"}`, await resposta.blob());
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
  await banco.conta.deleteSession({ sessionId: "current" });
  mostrar(false);
};

if (banco) banco.conta.get().then(() => mostrar(true), () => mostrar(false));
else {
  $("#login").hidden = true;
  avisar("Configure o arquivo banco-config.js (veja o LEIA-ME).");
}
