"use strict";

// Valores monetários da simulação ficam em centavos, inclusive na comparação.
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const emReais = centavos => moeda.format(centavos / 100);

function iniciarOrcamento() {
  const emitida = Object.freeze({ item: "CAD-01", preco: 32000, quantidade: 2, ambiente: "Sala" });
  const preco = document.getElementById("preco-catalogo");
  const quantidade = document.getElementById("quantidade");
  const ambiente = document.getElementById("ambiente");
  const controles = document.getElementById("controles-orcamento");
  const celulas = Object.fromEntries(
    Array.from(document.querySelectorAll("#comparacao [data-value]"), celula => [celula.dataset.value, celula])
  );
  const diferenca = document.getElementById("diferenca");
  const nota = document.getElementById("nota-orcamento");

  function comparar() {
    const nova = { ...emitida, preco: Number(preco.value), quantidade: Number(quantidade.value), ambiente: ambiente.value };
    const total = nova.preco * nova.quantidade;
    const delta = total - emitida.preco * emitida.quantidade;
    celulas.room.textContent = nova.ambiente;
    celulas.units.textContent = String(nova.quantidade);
    celulas.unitPrice.textContent = emReais(nova.preco);
    celulas.total.textContent = emReais(total);
    diferenca.textContent = "Diferença de " + (delta > 0 ? "+" : "") + emReais(delta);

    const mudancas = [];
    if (nova.preco !== emitida.preco) {
      mudancas.push("O preço do catálogo entrou na próxima versão. A proposta emitida continua com o preço unitário de " + emReais(emitida.preco) + ".");
    }
    if (nova.quantidade !== emitida.quantidade) {
      mudancas.push("A quantidade passou de " + emitida.quantidade + " para " + nova.quantidade + ".");
    }
    if (nova.ambiente !== emitida.ambiente) {
      mudancas.push("O item " + nova.item + " mudou de Sala para Escritório e conserva sua identidade.");
    }
    nota.textContent = mudancas.join(" ") || "As duas versões têm os mesmos valores e o mesmo ambiente.";
  }

  controles.disabled = false;
  controles.addEventListener("change", comparar);
  comparar();
}

function iniciarReenvios() {
  const controles = document.getElementById("controles-reenvios");
  const reiniciar = document.getElementById("reiniciar");
  const historico = document.getElementById("historico");
  const eventos = new Set();
  const arquivos = new Set();
  const notas = new Set();
  const emitente = "Oficina Demo";
  let recebidos = 0;
  let ultimaNota;

  function mostrarEnvio(numero, resultado, motivo, resumo) {
    document.getElementById("recebidos").textContent = recebidos;
    document.getElementById("registrados").textContent = notas.size;
    document.getElementById("decisao").textContent = "NF " + numero + " " + resultado;
    document.getElementById("motivo").textContent = motivo;
    document.getElementById("documento-base").textContent =
      "Reenvios usam a última nota registrada, a NF " + ultimaNota.numero + " do emitente " + emitente + ".";

    const linha = document.createElement("li");
    const titulo = document.createElement("strong");
    titulo.textContent = "NF " + numero;
    const descricao = document.createElement("span");
    descricao.textContent = resumo;
    linha.append(titulo, descricao);
    historico.prepend(linha);
    if (historico.children.length > 5) historico.lastElementChild.remove();
  }

  function receber(mensagem) {
    recebidos += 1;
    const chaveNota = emitente + "/" + mensagem.numero;
    const mesmoEvento = eventos.has(mensagem.evento);
    eventos.add(mensagem.evento);
    if (mesmoEvento) {
      mostrarEnvio(mensagem.numero, "já recebida", "O identificador do evento já foi processado. O agente mantém a linha existente.", "Ignorada · evento repetido");
      return;
    }
    if (arquivos.has(mensagem.arquivo)) {
      mostrarEnvio(mensagem.numero, "já recebida", "A mensagem é nova, mas o conteúdo do arquivo tem a mesma assinatura de um arquivo registrado.", "Ignorada · mesmo arquivo");
      return;
    }
    if (notas.has(chaveNota)) {
      mostrarEnvio(mensagem.numero, "já recebida", "A nova foto tem outra assinatura. O número da nota e o emitente identificam um documento já registrado.", "Ignorada · mesma identidade fiscal");
      return;
    }
    arquivos.add(mensagem.arquivo);
    notas.add(chaveNota);
    ultimaNota = mensagem;
    mostrarEnvio(mensagem.numero, "registrada", "Primeiro envio desta nota. O agente abriu uma linha na planilha de exemplo.", "Registrada · primeiro envio");
  }

  function simular(tipo) {
    // Cada ação deriva da última nota aceita, para que os quatro casos permaneçam reproduzíveis.
    const novoEvento = "mensagem-" + (recebidos + 1);
    switch (tipo) {
      case "event": receber(ultimaNota); break;
      case "file": receber({ ...ultimaNota, evento: novoEvento }); break;
      case "photo": receber({ ...ultimaNota, evento: novoEvento, arquivo: "foto-" + novoEvento }); break;
      case "new":
        receber({ numero: ultimaNota.numero + 1, evento: novoEvento, arquivo: "anexo-" + novoEvento });
        break;
    }
  }

  function restaurar() {
    eventos.clear();
    arquivos.clear();
    notas.clear();
    historico.replaceChildren();
    recebidos = 0;
    receber({ numero: 101, evento: "mensagem-1", arquivo: "anexo-mensagem-1" });
  }

  for (const botao of controles.querySelectorAll("[data-send]")) {
    botao.addEventListener("click", () => simular(botao.dataset.send));
  }
  controles.disabled = false;
  reiniciar.disabled = false;
  reiniciar.addEventListener("click", restaurar);
  restaurar();
}

function iniciarCarteiraCrypto() {
  const painel = document.getElementById("carteira-cripto");
  const controles = painel.querySelector("#eth-controles");
  const preco = painel.querySelector("#eth-preco");
  const cambio = painel.querySelector("#eth-cambio");
  const reais = painel.querySelector("#eth-brl");
  const valor = painel.querySelector("#eth-valor");
  const resultado = painel.querySelector("#eth-resultado");
  const custo = painel.querySelector("#eth-custo");
  const valorBarra = painel.querySelector("#eth-valor-barra");
  const barraCusto = painel.querySelector("#eth-barra-custo");
  const barraValor = painel.querySelector("#eth-barra-valor");
  const precoLido = painel.querySelector("#eth-preco-lido");
  const cambioLido = painel.querySelector("#eth-cambio-lido");
  const anuncio = painel.querySelector("#eth-anuncio");
  const dolar = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD" });
  const percentual = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 2 });
  const emDolares = centavos => dolar.format(centavos / 100);
  const quantidadeETH = 0.5;
  const custoEmDolar = 160000 * quantidadeETH;

  function atualizar() {
    const precoEmCentavos = Number(preco.value) * 100;
    const centavosPorDolar = Math.round(Number(cambio.value) * 100);
    const posicaoEmDolar = precoEmCentavos * quantidadeETH;
    const paraMoedaEscolhida = centavos => reais.checked
      ? emReais(Math.round(centavos * centavosPorDolar / 100))
      : emDolares(centavos);
    const diferenca = posicaoEmDolar - custoEmDolar;
    const maximo = Math.max(custoEmDolar, posicaoEmDolar);
    const taxa = percentual.format(diferenca / custoEmDolar);

    precoLido.textContent = emDolares(precoEmCentavos);
    cambioLido.textContent = emReais(centavosPorDolar);
    preco.setAttribute("aria-valuetext", precoLido.textContent + " por ether");
    cambio.setAttribute("aria-valuetext", cambioLido.textContent + " por dólar");
    valor.textContent = paraMoedaEscolhida(posicaoEmDolar).replace(/\u00a0/g, " ");
    valorBarra.textContent = valor.textContent;
    custo.textContent = paraMoedaEscolhida(custoEmDolar);
    barraCusto.style.width = (custoEmDolar / maximo * 100) + "%";
    barraValor.style.width = (posicaoEmDolar / maximo * 100) + "%";

    if (diferenca === 0) {
      resultado.dataset.direcao = "equilibrio";
      resultado.textContent = "Em equilíbrio · 0%";
    } else {
      const ganho = diferenca > 0;
      resultado.dataset.direcao = ganho ? "ganho" : "perda";
      const saldo = paraMoedaEscolhida(Math.abs(diferenca));
      resultado.textContent = (ganho ? "Ganho de " : "Perda de ") + saldo +
        " (" + (ganho ? "+" : "") + taxa + ")";
    }
  }

  function atualizarEAnunciar() {
    atualizar();
    anuncio.textContent = "Posição de " + valor.textContent + ". " + resultado.textContent + ".";
  }

  controles.addEventListener("input", atualizar);
  controles.addEventListener("change", atualizarEAnunciar);
  document.getElementById("eth-equilibrio").addEventListener("click", () => {
    preco.value = String(custoEmDolar / quantidadeETH / 100);
    atualizarEAnunciar();
  });
  document.getElementById("eth-restaurar").addEventListener("click", () => {
    preco.value = preco.defaultValue;
    cambio.value = cambio.defaultValue;
    reais.checked = true;
    atualizarEAnunciar();
  });
  controles.disabled = false;
  atualizar();
}

function iniciarOrcamentoMensal() {
  const controles = document.getElementById("mensal-controles");
  const compras = Array.from(controles.querySelectorAll('input[name="compra-mensal"]'));
  const limite = document.getElementById("mensal-limite");
  const resumo = document.getElementById("mensal-resumo");
  const saldo = document.getElementById("mensal-saldo");
  const rotulo = document.getElementById("mensal-rotulo");
  const total = document.getElementById("mensal-total");
  const percentual = document.getElementById("mensal-percentual");
  const preenchimento = document.getElementById("mensal-preenchimento");
  const formatarPercentual = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 });

  function atualizar() {
    let gasto = 0;
    for (const compra of compras) {
      if (compra.checked) gasto += Number(compra.value);
      compra.closest("label").querySelector("small").textContent = compra.checked ? "Contabilizada" : "Anulada";
    }
    const teto = Number(limite.value);
    const restante = teto - gasto;
    const uso = gasto / teto;
    resumo.classList.toggle("mensal-excedido", restante < 0);
    rotulo.textContent = restante < 0 ? "Acima do limite" : restante === 0 ? "Limite atingido" : "Saldo disponível";
    saldo.textContent = emReais(Math.abs(restante)).replace(/\u00a0/g, " ");
    total.textContent = emReais(gasto) + " em compras";
    percentual.textContent = formatarPercentual.format(uso) + " do limite";
    preenchimento.style.width = Math.min(uso * 100, 100) + "%";
  }

  atualizar();
  controles.disabled = false;
  controles.addEventListener("change", atualizar);
  document.getElementById("mensal-excesso").addEventListener("click", () => {
    limite.value = "20000";
    for (const compra of compras) compra.checked = true;
    atualizar();
  });
  document.getElementById("mensal-restaurar").addEventListener("click", () => {
    limite.value = limite.querySelector("option[selected]").value;
    for (const compra of compras) compra.checked = compra.defaultChecked;
    atualizar();
  });
}

iniciarOrcamento();
iniciarReenvios();
iniciarCarteiraCrypto();
iniciarOrcamentoMensal();
