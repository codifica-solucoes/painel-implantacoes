/*
 * Carteira fictícia de implantações.
 * Todos os nomes, números e situações foram inventados para demonstração.
 *
 * As datas são guardadas como "dias a partir de hoje" para a demonstração
 * nunca ficar velha: -10 é dez dias atrás, 15 é daqui a quinze dias.
 */
(function () {
  "use strict";

  const MARCOS = [
    "Kickoff",
    "Levantamento",
    "Configuração",
    "Migração de dados",
    "Treinamento",
    "Homologação",
    "Go-live",
    "Operação assistida",
  ];

  /*
   * Monta o cronograma de um projeto.
   * inicio:  dia do kickoff (relativo a hoje)
   * passos:  dias entre um marco e o seguinte (7 números)
   * feitos:  quantos marcos já foram concluídos
   * desvios: dias de diferença entre o realizado e o planejado, por marco concluído
   */
  function cronograma(inicio, passos, feitos, desvios) {
    let dia = inicio;
    return MARCOS.map(function (nome, i) {
      if (i > 0) dia += passos[i - 1];
      const concluido = i < feitos;
      return {
        nome: nome,
        previsto: dia,
        realizado: concluido ? dia + (desvios[i] || 0) : null,
      };
    });
  }

  const PADRAO = [5, 14, 21, 14, 10, 7, 30];

  window.PAINEL = {
    marcos: MARCOS,
    implantacoes: [
      {
        id: "IMP-1042",
        cliente: "Rede Trigal Panificadora",
        segmento: "Varejo de alimentos",
        pais: "Brasil",
        produto: "Gestão financeira",
        responsavel: "Marina Couto",
        licencas: 40,
        usuariosAtivos: 37,
        chamadosAbertos: 1,
        chamadosCriticos: 0,
        marcos: cronograma(-100, PADRAO, 7, [0, 0, 2, 4, 3, 2, 2]),
        proximoPasso: "Reunião de encerramento da operação assistida e passagem para o suporte.",
        notas: "Equipe financeira usa o sistema todos os dias. Pedido de relatório extra registrado como melhoria.",
      },
      {
        id: "IMP-1047",
        cliente: "Transportes Rota Sul",
        segmento: "Logística",
        pais: "Brasil",
        produto: "Gestão de frota",
        responsavel: "Diego Prado",
        licencas: 60,
        usuariosAtivos: 0,
        chamadosAbertos: 3,
        chamadosCriticos: 1,
        marcos: cronograma(-64, PADRAO, 3, [0, 3, 6]),
        proximoPasso: "Validar com o cliente o arquivo de veículos que falhou na carga e repetir a migração.",
        notas: "Base antiga com placas duplicadas. Cliente ainda não indicou quem aprova a limpeza dos dados.",
      },
      {
        id: "IMP-1051",
        cliente: "Colégio Horizonte",
        segmento: "Educação",
        pais: "Brasil",
        produto: "Secretaria escolar",
        responsavel: "Marina Couto",
        licencas: 25,
        usuariosAtivos: 0,
        chamadosAbertos: 0,
        chamadosCriticos: 0,
        marcos: cronograma(-15, PADRAO, 2, [0, -1]),
        proximoPasso: "Receber a planilha de alunos e turmas para a migração.",
        notas: "Projeto adiantado. Go-live precisa sair antes do período de matrículas.",
      },
      {
        id: "IMP-1053",
        cliente: "Grupo Istmo Distribuidora",
        segmento: "Distribuição",
        pais: "Panamá",
        produto: "Gestão financeira",
        responsavel: "Lucía Herrera",
        licencas: 55,
        usuariosAtivos: 0,
        chamadosAbertos: 2,
        chamadosCriticos: 0,
        marcos: cronograma(-71, PADRAO, 5, [0, 2, 4, 5, 3]),
        proximoPasso: "Homologação com o time fiscal, com roteiro de testes enviado.",
        notas: "Treinamento feito em espanhol, em duas turmas. Ajuste de impostos locais em validação.",
      },
      {
        id: "IMP-1056",
        cliente: "Clínica Vida Plena",
        segmento: "Saúde",
        pais: "Brasil",
        produto: "Agenda e faturamento",
        responsavel: "Diego Prado",
        licencas: 18,
        usuariosAtivos: 9,
        chamadosAbertos: 4,
        chamadosCriticos: 1,
        marcos: cronograma(-95, PADRAO, 7, [0, 1, 3, 2, 0, 4, 5]),
        proximoPasso: "Retreinar a recepção e revisar com a gestora o fluxo de faturamento que gerou o chamado crítico.",
        notas: "Metade da equipe ainda usa a agenda em papel. Gestora pediu mais uma turma de treinamento.",
      },
      {
        id: "IMP-1058",
        cliente: "Cooperativa Café Alto",
        segmento: "Agronegócio",
        pais: "Guatemala",
        produto: "Gestão de estoque",
        responsavel: "Lucía Herrera",
        licencas: 30,
        usuariosAtivos: 0,
        chamadosAbertos: 1,
        chamadosCriticos: 0,
        marcos: cronograma(-15, PADRAO, 2, [0, 6]),
        proximoPasso: "Fechar a parametrização dos armazéns e marcar a revisão com o cliente.",
        notas: "Levantamento atrasou por férias do responsável no cliente. Configuração ainda dentro da folga.",
      },
      {
        id: "IMP-1060",
        cliente: "Hotel Brisa Caribe",
        segmento: "Hotelaria",
        pais: "República Dominicana",
        produto: "Agenda e faturamento",
        responsavel: "Lucía Herrera",
        licencas: 22,
        usuariosAtivos: 0,
        chamadosAbertos: 0,
        chamadosCriticos: 0,
        marcos: cronograma(-3, PADRAO, 1, [0]),
        proximoPasso: "Validar o desenho dos processos de reserva com a gerência.",
        notas: "Kickoff com boa participação. Cliente quer go-live antes da alta temporada.",
      },
      {
        id: "IMP-1062",
        cliente: "Metalúrgica Forja Nova",
        segmento: "Indústria",
        pais: "Brasil",
        produto: "Gestão de estoque",
        responsavel: "André Lima",
        licencas: 75,
        usuariosAtivos: 0,
        chamadosAbertos: 2,
        chamadosCriticos: 0,
        marcos: cronograma(-80, PADRAO, 4, [0, 4, 9, 11]),
        proximoPasso: "Remarcar o treinamento do turno da noite, que não compareceu.",
        notas: "Migração concluiu com atraso por mudança de escopo aprovada. Treinamento em três turnos.",
      },
      {
        id: "IMP-1063",
        cliente: "Farmácias Bem Estar",
        segmento: "Varejo",
        pais: "Brasil",
        produto: "Gestão financeira",
        responsavel: "André Lima",
        licencas: 90,
        usuariosAtivos: 71,
        chamadosAbertos: 2,
        chamadosCriticos: 0,
        marcos: cronograma(-95, PADRAO, 7, [0, 0, 3, 5, 2, 1, 1]),
        proximoPasso: "Acompanhar as 4 lojas com menor uso e marcar uma conversa com cada gerente.",
        notas: "Uso alto na matriz e mais baixo nas lojas novas.",
      },
      {
        id: "IMP-1065",
        cliente: "Construtora Base Firme",
        segmento: "Construção",
        pais: "Brasil",
        produto: "Gestão financeira",
        responsavel: "Marina Couto",
        licencas: 35,
        usuariosAtivos: 0,
        chamadosAbertos: 1,
        chamadosCriticos: 0,
        marcos: cronograma(-5, PADRAO, 1, [0]),
        proximoPasso: "Entrevistas de levantamento com financeiro e compras nesta semana.",
        notas: "Projeto recém-iniciado.",
      },
      {
        id: "IMP-1066",
        cliente: "Escola de Idiomas Puente",
        segmento: "Educação",
        pais: "Panamá",
        produto: "Secretaria escolar",
        responsavel: "Diego Prado",
        licencas: 15,
        usuariosAtivos: 0,
        chamadosAbertos: 0,
        chamadosCriticos: 0,
        marcos: cronograma(-58, PADRAO, 4, [0, 1, 2, 3]),
        proximoPasso: "Rodar o treinamento final e enviar o roteiro de homologação.",
        notas: "Cliente engajado, responde no mesmo dia.",
      },
      {
        id: "IMP-1068",
        cliente: "Laticínios Serra Verde",
        segmento: "Indústria",
        pais: "Brasil",
        produto: "Gestão de frota",
        responsavel: "André Lima",
        licencas: 28,
        usuariosAtivos: 0,
        chamadosAbertos: 1,
        chamadosCriticos: 0,
        marcos: cronograma(-41, PADRAO, 3, [0, 2, 1]),
        proximoPasso: "Conferir com o cliente a amostra da migração antes da carga completa.",
        notas: "Sem pendências do lado do cliente.",
      },
    ],
  };
})();
