/*
 * Painel de implantações
 * Lê window.PAINEL (data.js), calcula a situação de cada projeto e desenha a tela.
 */
(function () {
  "use strict";

  const DIA = 24 * 60 * 60 * 1000;
  const hoje = inicioDoDia(new Date());
  const { marcos: NOMES_MARCOS, implantacoes: BRUTO } = window.PAINEL;
  const IDX_GOLIVE = NOMES_MARCOS.indexOf("Go-live");

  const SITUACOES = {
    prazo: { rotulo: "No prazo", ordem: 2 },
    atencao: { rotulo: "Atenção", ordem: 1 },
    risco: { rotulo: "Em risco", ordem: 0 },
  };

  /* ---------- datas ---------- */

  function inicioDoDia(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function emData(offset) {
    return new Date(hoje.getTime() + offset * DIA);
  }
  const fmtCurta = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
  const fmtLonga = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric" });
  function dataCurta(offset) {
    return fmtCurta.format(emData(offset)).replace(".", "");
  }
  function dias(n) {
    return n === 1 ? "1 dia" : n + " dias";
  }

  /* ---------- regras ---------- */

  function analisar(imp) {
    const marcos = imp.marcos;
    const proximo = marcos.find((m) => m.realizado === null) || null;
    const iProximo = proximo ? marcos.indexOf(proximo) : marcos.length;
    const feitos = marcos.filter((m) => m.realizado !== null);
    const ultimoFeito = feitos[feitos.length - 1];
    const desvioAcumulado = ultimoFeito ? ultimoFeito.realizado - ultimoFeito.previsto : 0;
    const atraso = proximo ? Math.max(0, -proximo.previsto) : 0;
    const emProducao = marcos[IDX_GOLIVE].realizado !== null;
    const adocao = emProducao && imp.licencas > 0 ? imp.usuariosAtivos / imp.licencas : null;

    const motivos = [];
    let pontos = 0;

    if (atraso > 0) {
      const p = atraso > 14 ? 3 : atraso > 5 ? 2 : 1;
      pontos += p;
      motivos.push(`${proximo.nome}: ${dias(atraso)} de atraso`);
    }
    if (imp.chamadosCriticos > 0) {
      pontos += 2;
      motivos.push(
        imp.chamadosCriticos === 1 ? "1 chamado crítico aberto" : `${imp.chamadosCriticos} chamados críticos abertos`
      );
    }
    if (adocao !== null && adocao < 0.8) {
      pontos += adocao < 0.6 ? 2 : 1;
      motivos.push(`Adoção de ${pct(adocao)} depois do go-live`);
    }

    const situacao = pontos >= 3 ? "risco" : pontos >= 1 ? "atencao" : "prazo";

    // Projeção do go-live: data prevista mais o maior desvio conhecido até agora.
    const golive = marcos[IDX_GOLIVE];
    const deslize = golive.realizado !== null ? 0 : Math.max(atraso, desvioAcumulado, 0);
    const goliveProjetado = golive.realizado !== null ? golive.realizado : golive.previsto + deslize;

    return {
      ...imp,
      proximo,
      iProximo,
      atraso,
      adocao,
      emProducao,
      pontos,
      motivos,
      situacao,
      goliveProjetado,
      deslize,
    };
  }

  function pct(x) {
    return Math.round(x * 100) + "%";
  }

  const carteira = BRUTO.map(analisar).sort(
    (a, b) =>
      SITUACOES[a.situacao].ordem - SITUACOES[b.situacao].ordem ||
      b.pontos - a.pontos ||
      b.atraso - a.atraso ||
      a.cliente.localeCompare(b.cliente, "pt-BR")
  );

  /* ---------- utilidades de DOM ---------- */

  function el(tag, attrs, ...filhos) {
    const n = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") n.className = v;
        else if (k === "text") n.textContent = v;
        else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? "" : v);
      }
    }
    for (const f of filhos.flat()) {
      if (f === null || f === undefined || f === false) continue;
      n.append(f instanceof Node ? f : document.createTextNode(String(f)));
    }
    return n;
  }

  function selo(situacao) {
    return el("span", { class: `selo selo--${situacao}` }, el("i", { "aria-hidden": "true" }), SITUACOES[situacao].rotulo);
  }

  function trilho(imp) {
    const descricao = imp.proximo
      ? `${imp.iProximo} de ${NOMES_MARCOS.length} marcos concluídos`
      : `Todos os ${NOMES_MARCOS.length} marcos concluídos`;
    return el(
      "ol",
      { class: "trilho", "aria-label": descricao, title: descricao },
      imp.marcos.map((m, i) => {
        let estado = "aberto";
        if (m.realizado !== null) estado = "feito";
        else if (i === imp.iProximo) estado = imp.atraso > 0 ? "atrasado" : "atual";
        const rotulo = { feito: "concluído", atual: "em andamento", atrasado: "atrasado", aberto: "a fazer" }[estado];
        return el("li", { class: `trilho__passo trilho__passo--${estado}`, title: `${m.nome}: ${rotulo}` }, el("span", { class: "sr" }, `${m.nome}, ${rotulo}`));
      })
    );
  }

  /* ---------- cabeçalho ---------- */

  function desenharNumeros() {
    document.getElementById("hoje").textContent = fmtLonga.format(hoje);
    document.getElementById("hoje").setAttribute("datetime", hoje.toISOString().slice(0, 10));

    const ativas = carteira.length;
    const contar = (s) => carteira.filter((i) => i.situacao === s).length;
    const comAdocao = carteira.filter((i) => i.adocao !== null);
    const adocaoMedia = comAdocao.length
      ? comAdocao.reduce((s, i) => s + i.usuariosAtivos, 0) / comAdocao.reduce((s, i) => s + i.licencas, 0)
      : null;

    const itens = [
      ["Ativas", ativas, null],
      ["No prazo", contar("prazo"), "prazo"],
      ["Atenção", contar("atencao"), "atencao"],
      ["Em risco", contar("risco"), "risco"],
      ["Adoção pós go-live", adocaoMedia === null ? "–" : pct(adocaoMedia), null],
    ];
    const dl = document.getElementById("numeros");
    dl.replaceChildren(
      ...itens.map(([rotulo, valor, tom]) =>
        el("div", { class: "numero" + (tom ? ` numero--${tom}` : "") }, el("dt", null, rotulo), el("dd", null, String(valor)))
      )
    );
  }

  function desenharAlertas() {
    const urgentes = carteira.filter((i) => i.situacao === "risco" || i.atraso > 5);
    const secao = document.getElementById("alertas");
    const cont = document.getElementById("lado-alertas");
    if (cont) cont.textContent = urgentes.length ? String(urgentes.length) : "";
    if (!urgentes.length) {
      secao.hidden = true;
      return;
    }
    secao.hidden = false;
    document.getElementById("alertas-titulo").textContent =
      urgentes.length === 1 ? "1 implantação pede ação agora" : `${urgentes.length} implantações pedem ação agora`;
    document.getElementById("alertas-lista").replaceChildren(
      ...urgentes.map((i) =>
        el(
          "li",
          null,
          el(
            "button",
            { type: "button", class: "alerta", onclick: () => abrirDetalhe(i.id) },
            el("span", { class: "alerta__cliente" }, i.cliente),
            el("span", { class: "alerta__motivo" }, i.motivos.join(". ")),
            el("span", { class: "alerta__passo" }, i.proximoPasso)
          )
        )
      )
    );
  }

  /* ---------- filtros ---------- */

  const filtros = { busca: "", situacao: "", responsavel: "", pais: "" };

  function preencherOpcoes(id, valores) {
    const sel = document.getElementById(id);
    [...new Set(valores)].sort((a, b) => a.localeCompare(b, "pt-BR")).forEach((v) => sel.append(el("option", { value: v }, v)));
  }

  function filtrar() {
    const termo = filtros.busca.trim().toLocaleLowerCase("pt-BR");
    return carteira.filter(
      (i) =>
        (!termo || i.cliente.toLocaleLowerCase("pt-BR").includes(termo) || i.id.toLowerCase().includes(termo)) &&
        (!filtros.situacao || i.situacao === filtros.situacao) &&
        (!filtros.responsavel || i.responsavel === filtros.responsavel) &&
        (!filtros.pais || i.pais === filtros.pais)
    );
  }

  /* ---------- lista ---------- */

  function celulaProximo(i) {
    if (!i.proximo) return el("td", null, "Concluída");
    const quando =
      i.atraso > 0
        ? el("span", { class: "atraso" }, `${dias(i.atraso)} de atraso`)
        : el("span", { class: "suave" }, i.proximo.previsto === 0 ? "vence hoje" : `até ${dataCurta(i.proximo.previsto)}`);
    return el("td", null, el("span", { class: "proximo" }, i.proximo.nome), quando);
  }

  function desenharLista(lista) {
    const tbody = document.getElementById("linhas");
    tbody.replaceChildren(
      ...lista.map((i) =>
        el(
          "tr",
          { class: `linha linha--${i.situacao}`, onclick: (e) => e.target.closest("button") || abrirDetalhe(i.id) },
          el(
            "td",
            null,
            el("button", { type: "button", class: "cliente", onclick: () => abrirDetalhe(i.id) }, i.cliente),
            el("span", { class: "suave" }, `${i.id} · ${i.produto} · ${i.pais}`)
          ),
          el("td", { class: "c-resp" }, i.responsavel),
          el("td", { class: "c-marcos" }, trilho(i), el("span", { class: "suave" }, `${i.proximo ? i.iProximo : NOMES_MARCOS.length} de ${NOMES_MARCOS.length} marcos`)),
          celulaProximo(i),
          el("td", { class: i.adocao === null ? "num sem" : "num" }, i.adocao === null ? el("span", { class: "nada", title: "Medida só depois do go-live" }, el("span", { "aria-hidden": "true" }, "–"), el("span", { class: "sr" }, "ainda sem go-live")) : pct(i.adocao)),
          el("td", null, selo(i.situacao))
        )
      )
    );
    if (!lista.length) {
      tbody.replaceChildren(el("tr", null, el("td", { colspan: "6", class: "vazio" }, "Nenhuma implantação com esses filtros.")));
    }
  }

  /* ---------- cronograma ---------- */

  function desenharCronograma(lista) {
    const box = document.getElementById("crono");
    if (!lista.length) {
      box.replaceChildren(el("p", { class: "vazio" }, "Nenhuma implantação com esses filtros."));
      return;
    }
    const inicio = Math.min(...lista.map((i) => i.marcos[0].previsto)) - 3;
    const fim = Math.max(...lista.map((i) => Math.max(i.marcos[i.marcos.length - 1].previsto, i.goliveProjetado + 30))) + 3;
    const total = fim - inicio;
    const x = (d) => ((d - inicio) / total) * 100 + "%";

    // Régua de meses
    const regua = el("div", { class: "crono__regua", "aria-hidden": "true" });
    const d0 = emData(inicio);
    let mes = new Date(d0.getFullYear(), d0.getMonth() + 1, 1);
    const fmtMes = new Intl.DateTimeFormat("pt-BR", { month: "short" });
    while ((mes - hoje) / DIA < fim) {
      const off = Math.round((mes - hoje) / DIA);
      regua.append(el("span", { class: "crono__mes", style: `left:${x(off)}` }, fmtMes.format(mes).replace(".", "")));
      mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1);
    }

    const linhas = lista.map((i) => {
      const ini = i.marcos[0].previsto;
      const fimPlano = i.marcos[i.marcos.length - 1].previsto;
      const pista = el(
        "div",
        { class: "crono__pista" },
        el("span", { class: "crono__barra", style: `left:${x(ini)};width:calc(${x(fimPlano)} - ${x(ini)})` }),
        i.deslize > 0
          ? el("span", {
              class: "crono__deslize",
              style: `left:${x(fimPlano)};width:calc(${x(fimPlano + i.deslize)} - ${x(fimPlano)})`,
              title: `Projeção de ${dias(i.deslize)} além do plano`,
            })
          : null,
        i.marcos.map((m, k) => {
          let estado = "aberto";
          let dia = m.previsto;
          if (m.realizado !== null) {
            estado = "feito";
            dia = m.realizado;
          } else if (k === i.iProximo && i.atraso > 0) estado = "atrasado";
          return el("span", {
            class: `crono__marco crono__marco--${estado}`,
            style: `left:${x(dia)}`,
            title: `${m.nome}: ${dataCurta(dia)}`,
          });
        })
      );
      return el(
        "div",
        { class: `crono__linha linha--${i.situacao}` },
        el(
          "button",
          { type: "button", class: "crono__nome", onclick: () => abrirDetalhe(i.id) },
          el("span", null, i.cliente),
          selo(i.situacao)
        ),
        pista
      );
    });

    regua.append(el("div", { class: "crono__hoje", style: `left:${x(0)}` }, el("span", null, "hoje")));
    const area = el("div", { class: "crono__area" }, regua, ...linhas);
    box.replaceChildren(area);
  }

  /* ---------- detalhe ---------- */

  const dialogo = document.getElementById("detalhe");

  function abrirDetalhe(id) {
    const i = carteira.find((x) => x.id === id);
    if (!i) return;
    const linhasMarcos = i.marcos.map((m, k) => {
      const desvio = m.realizado !== null ? m.realizado - m.previsto : k === i.iProximo && i.atraso > 0 ? i.atraso : null;
      let txtDesvio = "–";
      if (desvio !== null) txtDesvio = desvio === 0 ? "no dia" : desvio > 0 ? `+${dias(desvio)}` : `${dias(-desvio)} antes`;
      return el(
        "tr",
        { class: m.realizado !== null ? "feito" : k === i.iProximo ? "atual" : "" },
        el("th", { scope: "row" }, m.nome),
        el("td", null, dataCurta(m.previsto)),
        el("td", null, m.realizado !== null ? dataCurta(m.realizado) : k === i.iProximo ? "em andamento" : "–"),
        el("td", { class: desvio > 0 ? "atraso" : "" }, txtDesvio)
      );
    });

    const corpo = document.getElementById("detalhe-corpo");
    corpo.replaceChildren(
      el(
        "header",
        { class: "detalhe__topo" },
        el("div", null, el("p", { class: "sobretitulo" }, `${i.id} · ${i.segmento} · ${i.pais}`), el("h2", { id: "detalhe-titulo" }, i.cliente)),
        el("button", { type: "button", class: "fechar", "aria-label": "Fechar", onclick: () => dialogo.close() }, "Fechar")
      ),
      el(
        "div",
        { class: "detalhe__resumo" },
        selo(i.situacao),
        el("span", null, `${i.produto} · responsável ${i.responsavel}`)
      ),
      i.motivos.length
        ? el("ul", { class: "motivos" }, i.motivos.map((m) => el("li", null, m)))
        : el("p", { class: "motivos motivos--ok" }, "Nenhum ponto de atenção."),
      el(
        "dl",
        { class: "fatos" },
        fato("Go-live", i.emProducao ? `feito em ${dataCurta(i.marcos[IDX_GOLIVE].realizado)}` : `previsto ${dataCurta(i.marcos[IDX_GOLIVE].previsto)}`),
        fato("Projeção", i.emProducao ? "em produção" : i.deslize > 0 ? `${dataCurta(i.goliveProjetado)} (+${dias(i.deslize)})` : "no plano"),
        fato("Adoção", i.adocao === null ? "medida depois do go-live" : `${i.usuariosAtivos} de ${i.licencas} usuários (${pct(i.adocao)})`),
        fato("Chamados abertos", `${i.chamadosAbertos}${i.chamadosCriticos ? `, ${i.chamadosCriticos} crítico` : ""}`)
      ),
      el(
        "table",
        { class: "marcos" },
        el("caption", null, "Marcos"),
        el("thead", null, el("tr", null, el("th", { scope: "col" }, "Marco"), el("th", { scope: "col" }, "Previsto"), el("th", { scope: "col" }, "Realizado"), el("th", { scope: "col" }, "Desvio"))),
        el("tbody", null, linhasMarcos)
      ),
      el("h3", null, "Próximo passo"),
      el("p", null, i.proximoPasso),
      el("h3", null, "Anotações"),
      el("p", null, i.notas)
    );
    dialogo.showModal();
  }

  function fato(rotulo, valor) {
    return el("div", null, el("dt", null, rotulo), el("dd", null, valor));
  }

  dialogo.addEventListener("click", (e) => {
    if (e.target === dialogo) dialogo.close();
  });

  /* ---------- exportar ---------- */

  function exportar(lista) {
    const cab = ["codigo", "cliente", "pais", "produto", "responsavel", "proximo_marco", "dias_atraso", "adocao", "situacao", "motivos"];
    const linhas = lista.map((i) => [
      i.id,
      i.cliente,
      i.pais,
      i.produto,
      i.responsavel,
      i.proximo ? i.proximo.nome : "concluida",
      i.atraso,
      i.adocao === null ? "" : pct(i.adocao),
      SITUACOES[i.situacao].rotulo,
      i.motivos.join("; "),
    ]);
    const csv = [cab, ...linhas]
      .map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";"))
      .join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const a = el("a", { href: URL.createObjectURL(blob), download: `implantacoes-${hoje.toISOString().slice(0, 10)}.csv` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- montagem ---------- */

  let visao = "lista";

  function atualizar() {
    const lista = filtrar();
    document.getElementById("contagem").textContent =
      lista.length === carteira.length ? `${lista.length} implantações` : `${lista.length} de ${carteira.length} implantações`;
    if (visao === "lista") desenharLista(lista);
    else desenharCronograma(lista);
  }

  preencherOpcoes("f-responsavel", carteira.map((i) => i.responsavel));
  preencherOpcoes("f-pais", carteira.map((i) => i.pais));

  const ligar = (id, chave, evento) =>
    document.getElementById(id).addEventListener(evento, (e) => {
      filtros[chave] = e.target.value;
      atualizar();
    });
  ligar("f-busca", "busca", "input");
  ligar("f-situacao", "situacao", "change");
  ligar("f-responsavel", "responsavel", "change");
  ligar("f-pais", "pais", "change");

  document.querySelectorAll("[data-visao]").forEach((b) =>
    b.addEventListener("click", () => {
      visao = b.dataset.visao;
      document.querySelectorAll("[data-visao]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      document.getElementById("visao-lista").hidden = visao !== "lista";
      document.getElementById("visao-cronograma").hidden = visao !== "cronograma";
      atualizar();
    })
  );

  document.getElementById("exportar").addEventListener("click", () => exportar(filtrar()));

  desenharNumeros();
  desenharAlertas();
  atualizar();

})();
