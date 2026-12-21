# Painel de implantações

Painel para acompanhar uma carteira de implantações de software: em que marco cada cliente está, o que atrasou, quanto o sistema está sendo usado depois do go-live e quem precisa de ação agora.

**[Ver funcionando](https://codifica-solucoes.github.io/painel-implantacoes/)** · dados 100% fictícios

![Tela do painel com resumo da carteira, alertas e lista de implantações](docs/tela.png)

## O que ele faz

- **Trilho de marcos** para cada cliente, do kickoff à operação assistida, com o marco atual e o atrasado destacados.
- **Situação calculada por regra clara**: atraso do próximo marco, chamado crítico aberto e adoção abaixo do esperado depois do go-live. A regra aparece na própria página.
- **Alertas** no topo com o motivo e o próximo passo de cada projeto que pede ação.
- **Cronograma** com o plano, o que já foi entregue, a projeção de atraso do go-live e a linha de hoje.
- **Ficha de cada projeto** com previsto, realizado e desvio de cada marco.
- **Filtros** por situação, responsável e país, e **exportação em CSV** para levar para a reunião de status.

## O que este projeto mostra sobre o meu trabalho

Eu conduzo implantações de sistema de ponta a ponta: kickoff, levantamento, configuração, migração de dados, treinamento, homologação, go-live e operação assistida, com clientes no Brasil e na América Latina. Este painel é a forma como eu gosto de enxergar uma carteira: poucos números no topo, o risco explicado em uma linha e o próximo passo sempre escrito.

## Como rodar

Não precisa instalar nada. Abra o `index.html` no navegador ou use o link acima.

- `data.js`: carteira fictícia. As datas são relativas ao dia de hoje, então a demonstração nunca fica velha.
- `app.js`: regras de situação, filtros, cronograma e exportação.
- `styles.css` e `tema.css`: visual, com contraste acessível e situação indicada por cor, forma e texto.

Feito com HTML, CSS e JavaScript, sem bibliotecas.

---

### En español

Panel para seguir una cartera de implementaciones de software por hito, plazo, adopción y riesgo, con alertas de proyectos atrasados y exportación a CSV. Los datos son ficticios. Muestra cómo gestiono implementaciones de punta a punta con clientes en Brasil y América Latina.

## Licença

MIT
