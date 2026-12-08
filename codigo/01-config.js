/* codigo/01-config.js — CONFIG (metas, algoritmos, nuvem, tipos de prova), estado global e tema claro/escuro (seção 1).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   ESC — PLATAFORMA DE ESTUDOS PARA RESIDÊNCIA MÉDICA
   ==========================================================================
   Arquivo aberto: o index.html (a moldura) e, ao lado dele, codigo/ (todo o
   código) e dados/ (todo o conteúdo). Sem instalação, servidor ou build —
   abrir o index.html com dois cliques basta; publicar é subir os três.

   Onde mexer:
   - uma tela ou regra: o arquivo de codigo/ que a tem (mapa no CLAUDE.md;
     `npm run mapa` lista seções e funções com a linha de cada uma);
   - metas, pesos do algoritmo, endereço da nuvem: CONFIG, logo abaixo —
     a maior parte também se ajusta pela tela Configurações, sem código;
   - conteúdo (questões, cartões, calendário): dados/LEIA-ME.md;
   - o porquê de cada decisão: RESUMO-PROJETO-ESC.md; a história de cada
     mudança: docs/HISTORICO.md.
   O estudo e os cadastros vivem no navegador (e na nuvem, se ligada), não
   em arquivo: o backup é em Configurações. Conferir se nada quebrou:
   npm test (roda sozinho no GitHub a cada envio).
   ========================================================================== */

/* ---------------------------- 1. CONFIG ---------------------------------- */
const CONFIG = {
  nomePlataforma: "Esc",
  subtitulo: "Preparação para Residência Médica",
  bancaFoco: "UNIFESP-EPM",
  /* Provas que a pessoa pode escolher no cartão "O que mais cai na prova ×
     onde você erra" (Meu Desempenho). A primeira é a bancaFoco; as outras
     só trocam a conta daquele cartão (e do botão de praticar dele) — a
     sessão recomendada continua pesando pela bancaFoco. */
  bancasDeReferencia: ["UNIFESP-EPM", "USP-SP (FMUSP)"],
  /* "O que mais cai" e "Se a prova fosse hoje" (seção 4, O QUE MAIS CAI NA
     PROVA). Tudo calculado a partir das provas reais da bancaFoco que
     estão no banco. */
  incidencia: {
    respostasDePeso: 4,        // o acerto de um assunto com poucas respostas é puxado para o acerto geral, como se houvesse 4 respostas a mais nele
    acertoPresumido: 0.6,      // acerto usado para quem ainda não respondeu nada
    pesoNaSessao: 3,           // na sessão recomendada, o assunto de maior prioridade vem até 4× mais cedo (0 desliga)
    topParaDestacar: 15,       // os 15 assuntos de maior prioridade ganham o selo "cai muito" no motivo da questão
    questoesRecentes: 15,      // "desempenho recente" de um assunto = as últimas 15 questões (primeira resposta de cada)
    minRecentesParaPesar: 5,   // com menos que isso, só vale o histórico total
    pesoDaRecencia: 2,         // cada questão recente conta como 2 na hora de pesar o recente contra o antigo (peso ≈ 0,3 com histórico longo)
    minRespostasParaNota: 30,
    minRespostasSimuladoParaNota: 20,  // a nota só dos simulados aparece a partir de 20 questões feitas em simulado  // a estimativa de nota só aparece a partir de 30 respostas
  },
  hoje: () => new Date(), // usado no lugar de "new Date()" direto, fácil de simular outra data no futuro

  // metas de estudo
  metaMinimaQuestoesDia: 15,
  metaRecomendadaQuestoesDia: 30,
  // meta diária de flashcards, para quem prefere (ou só consegue, naquele dia)
  // estudar por cartão. Número mais alto que o de questões de propósito: um
  // cartão leva segundos, uma questão de prova leva minutos.
  metaCartoesDia: 40,

  // como uma sessão "recomendada" mistura o bloco atual, blocos passados
  // (revisão) e blocos futuros (pré-estudo). A soma deve dar 1.0
  misturaBlocos: { atual: 0.60, revisaoPassados: 0.25, previaFuturos: 0.15 },
  // quem não segue calendário nenhum (formado sem grupo): fatia da sessão que é revisão; o resto é questão ainda não vista
  revisaoSemCalendario: 0.4,
  // férias (05h): fora de qualquer bloco por pelo menos `minimoDeDias`, a sessão
  // revisa o ano e dá esta fração ao bloco com que o calendário seguinte começa
  ferias: { fracaoProximoBloco: 0.1, minimoDeDias: 7 },

  // Começo de ano: nos primeiros blocos ainda não há matéria do ano corrente
  // para revisar. Se o aluno tiver conteúdo de anos anteriores (blocos de
  // calendários passados ou questões que ele já respondeu em outro ano), a
  // revisão roda normalmente desde o primeiro bloco, usando esse material.
  // Se não houver nada anterior, a carga de revisão entra devagar: estes são
  // os tetos de revisão dos três primeiros blocos/meses.
  rampaRevisaoInicio: [0, 0.10, 0.20],

  // peso de cada fator na "dificuldade progressiva" (a soma deve dar 1.0)
  // taxaAcerto: quanto menor a taxa de acerto geral, mais difícil
  // especificidade: fundamental < intermediário < avançado
  // prevalencia: assuntos mais cobrados nas provas aparecem antes (são tratados como "mais fáceis/prioritários")
  // Mistura de dificuldade que "Sugerir seleção" aplica ao montar um simulado.
  // Os bancos de estudo ficam em ~30/50/20 (fácil/médio/difícil); o simulado
  // pesa mais para o difícil porque a prova real é mais dura que a prática.
  misturaSimulado: { facil: 0.15, medio: 0.45, dificil: 0.40 },
  pesosDificuldade: { taxaAcerto: 0.5, especificidade: 0.25, prevalencia: 0.25 },
  // Com poucas respostas, a taxa de acerto de uma questão é ruído (3 de 4
  // acertos não diz nada), então o peso dela cresce junto com o número de
  // respostas e só chega inteiro em `respostasParaConfiarNaTaxa`. O que falta
  // vai para a dificuldade sugerida (fundamental/intermediário/avançado), que é
  // quem define a dificuldade enquanto a plataforma tem pouca gente.
  respostasParaConfiarNaTaxa: 30,

  /* CRONOGRAMA DE FORMADOS. Quem é Formado(a) não segue calendário de blocos.
     QUAIS assuntos: a trilha (05e) — poucos de cada vez, na ordem da demanda
     nas provas e dos pré-requisitos. QUAL dificuldade: cada assunto passa por
     fases com cada vez mais questão difícil e sobe pela taxa de acerto das
     questões novas DAQUELE assunto (05c); passar da última consolida o
     assunto na trilha. O nível é por assunto, nunca da pessoa toda. */
  cronogramaFormado: {
    anos: ["Formado(a)"],
    // mistura de fácil/média/difícil de cada fase: ninguém fica só no fácil
    fases: [[0.50, 0.35, 0.15], [0.35, 0.50, 0.15], [0.15, 0.50, 0.35]],
    /* Régua para subir de fase: o aluno escolhe o ritmo (u.reguaFormado; sem
       escolha, "padrao"). Ritmos prontos em vez de número livre: a tela explica
       cada um e ninguém "conclui" assunto com 30% de acerto. A fase 3 tem mais
       questão difícil, então a régua dela é 5 pontos menor. */
    reguas: {
      firme: { nome: "Firme", acerto: 0.70,
        como: "o assunto só muda de fase quando você acerta 70% das últimas questões novas dele. Você passa mais tempo em cada fase, com mais fáceis e médias antes das difíceis",
        quando: "se está retomando a matéria depois de um tempo parado(a), ou quer a base bem firme antes de encarar questão difícil",
        cuidado: "avança devagar: muitos assuntos ficam semanas na fase 1, e as difíceis demoram a aparecer" },
      padrao: { nome: "Padrão", acerto: 0.60,
        como: "o assunto muda de fase com 60% de acerto nas últimas questões novas dele: uma régua intermediária, que exige mais acerto do que erro sem segurar o assunto até a perfeição",
        quando: "para a maioria, que estuda com regularidade e quer equilibrar firmar a base e avançar",
        cuidado: "é o ponto de partida; se sentir que está parado(a) ou correndo demais, troque" },
      rapida: { nome: "Rápido", acerto: 0.50,
        como: "o assunto muda de fase com 50% de acerto. Você chega mais cedo às fases com mais questão difícil, e o que errar volta pela revisão espaçada",
        quando: "se já domina boa parte da matéria, ou se a prova está perto e você quer treinar no nível dela",
        cuidado: "um assunto pode avançar sem estar firme: acompanhe a revisão, é lá que os erros voltam" },
    },
    ajusteDaReguaPorFase: [0, 0, -0.05],
    amostraRapida: 3,                           // acertou as 3 primeiras da fase (100%): sobe sem esperar
    amostraMinima: 6, janela: 8,                // senão: com 6 respostas na fase, olha a taxa das últimas 8
    maxPorAssunto: 2,                           // numa sessão, para não concentrar em poucos temas
    pesoAssuntoNovo: 3,                         // assunto que a pessoa nunca respondeu entra antes
    esperaMaxima: 3,                            // fora da trilha: assunto que não aparece há semanas sobe até 3× na fila
    // fatia de revisão da sessão pelo tanto que a pessoa já respondeu: no começo, quase tudo é exploração
    revisaoPorRespostas: [[30, 0.10], [100, 0.25]],
    // com muita revisão vencida (quem faz ~200 questões/semana), a fatia sobe para a fila não crescer sem fim
    filaQueAceleraRevisao: 120, revisaoComFilaGrande: 0.55,
    assuntosEmEstudo: 12,                       // trilha (05e): quantos assuntos da fila estão abertos de cada vez
    minimoParaConsolidar: 5,                    // piso de questões feitas num assunto pequeno (nunca consolida com 1 questão)
    // assunto com menos de `minimoPorAssunto` questões não tem fila própria: suas questões formam, só na hora de montar a sessão, uma miscelânea que entra com `chance` por vaga (1 a cada 100)
    miscelania: { minimoPorAssunto: 5, chance: 0.01 },
    // assunto consolidado volta à fila (05e) se faz `diasSemRevisar` dias sem uma resposta nele ou se o acerto das últimas 10 cai abaixo de `acertoParaReabrir`
    reabertura: { diasSemRevisar: 60, acertoParaReabrir: 0.60, minimoRespostas: 10 },
    // projeção da data da prova (05e): ritmo = respostas por dia nas últimas `diasDeRitmo` dias; custo de um assunto = respostas que faltam para consolidá-lo
    // assunto grande: as três fases pedem de 9 (100% de saída) a ~25 questões novas; a estimativa usa 25
    projecao: { diasDeRitmo: 28, respostasAssuntoGrande: 25, coberturaMeta: 0.80 },
    // quando um assunto está consolidado e libera os que dependem dele (05e, assuntoConsolidadoFormado)
    consolidacao: { limitePequeno: 50, fracaoFeitaPequeno: 0.5, janelaPequeno: 10, acertoPequeno: 0.70, minimoRespostasGrande: 50, janelaGrande: 20, acertoGrande: 0.75 },
  },
  // questões por sessão recomendada quando a pessoa não escolheu (Ajustar meta > Questões por sessão)
  tamanhoSessaoPadrao: 20,

  /* Revisão sugerida (05f): assunto com ao menos `minimoRespostas` respostas e `diasSemVer` dias sem ver
     entra (mensal; bimestral se o assunto tem menos de `limitePequeno` questões na plataforma; fora se tem menos de `limiteSemRevisaoPorTempo`); o conjunto é preenchido `porRodada` questões de cada assunto por vez, pela ordem de erro e de tempo parado. */
  revisaoSugerida: { diasSemVer: 30, minimoRespostas: 3, porRodada: 5,
    // assunto pequeno (poucas questões na plataforma) esfria mais devagar: bimestral; abaixo do último limite não há revisão por tempo
    diasAssuntoPequeno: 60, limitePequeno: 20, limiteSemRevisaoPorTempo: 10 },

  /* Nenhuma questão volta antes disto (dias), seja por erro, por chute ou por
     acerto: voltar em 1 ou 2 dias é reler, não recuperar da memória. Vale
     também para o prazo de assunto e para a lista "Revisar erros". */
  intervaloMinimoRevisao: 7,
  // escada de intervalos (dias) usada como ponto de partida da repetição
  // espaçada: o primeiro degrau é a volta depois de um erro
  intervalosBase: [7, 14, 21, 35, 75, 120],
  /* Depois de um ACERTO com segurança (certeza ou dúvida, não chute) a questão
     só volta bem mais tarde: 1º acerto seguido, 30 dias; 2º, 60. No 3º ela
     está dominada e sai da revisão espaçada (acertosParaDominarQuestao). Errar
     zera a contagem. Num assunto em que a pessoa vai bem (taxa das últimas
     respostas), o intervalo cresce ainda mais — bonusAssuntoForte. */
  intervalosAposAcerto: [30, 60],
  irmasAntecipadas: 3,       // errar com certeza traz de volta até 3 questões do mesmo assunto que estavam de molho (0 desliga)
  acertosParaDominarQuestao: 3,
  retencaoAlvo: 85,          // % de acerto que a escada de revisão deve manter quando a questão volta
  minParesParaRetencao: 10,  // pares "acerto firme → próxima resposta" para opinar sobre uma faixa de dias
  bonusAssuntoForte: [{ taxa: 0.85, fator: 2 }, { taxa: 0.7, fator: 1.5 }],
  minRespostasAssuntoForte: 8,

  // a partir de quantas respostas uma questão passa a ser candidata à fila
  // de "questões difíceis" (evita marcar como difícil algo com poucos dados)
  minRespostasParaAvaliarDificuldade: 8,
  // Acerto médio de um ano ou de uma turma (Painel da Turma) só aparece com
  // pelo menos este número de alunos respondendo: média de um ou dois alunos
  // é o acerto deles, e a taxa de acerto de uma pessoa é só dela. O banco
  // aplica a mesma regra (acerto_por_turma no esquema.sql, "tot.alunos >= 3").
  minAlunosParaMedia: 3,
  // comparação leu × pulou (11f): com menos alunos num grupo, o número seria de uma ou duas pessoas — e é ruído
  comparacaoLeitura: { minAlunos: 5 },
  minAlunosParaSuspeita: 10, // alunos que responderam a questão para a turma apontar gabarito/enunciado suspeito
  erroComCertezaSuspeito: 0.3, // fatia da turma que erra dizendo ter certeza para a questão virar suspeita
  // "Não mostrar mais esta questão" só é oferecido depois deste número de
  // erros NA MESMA questão: errar uma vez é o começo da lição, não motivo
  // para tirar a questão da frente
  errosParaEsconderQuestao: 2,
  limiarTaxaAcertoDificil: 0.45,

  papeis: ["admin", "professor", "residente", "aluno"],

  // QUANTAS GRANDES ÁREAS UM PROFESSOR OU RESIDENTE PODE COBRIR
  // A regra é de qualidade, não de burocracia: quem responde dúvida de aluno
  // e revisa questão precisa estar em dia com a área, e ninguém está em dia
  // com as cinco ao mesmo tempo. Daí o teto de duas — com uma exceção:
  // Medicina Preventiva e Social é transversal (epidemiologia, bioética e SUS
  // caem dentro de prova de qualquer especialidade), então pode ser somada a
  // uma área clínica sem dobrar a carga. Na prática: no máximo 2 áreas e, se
  // forem 2, uma delas é a Preventiva — nunca duas áreas clínicas.
  maxAreasAtuacao: 2,
  areaTransversalId: "area-mps",

  // Anos da faculdade oferecidos no cadastro e no perfil do aluno.
  // "Internato" saiu da lista: na prática ele corresponde ao 5º e 6º ano, e
  // ter as duas coisas no mesmo campo fazia duas pessoas do mesmo semestre
  // aparecerem em turmas diferentes. Terceiro e quarto ano entraram porque a
  // preparação para a residência começa bem antes do último ano.
  anosFaculdade: ["3º ano", "4º ano", "5º ano", "6º ano", "Formado(a)"],
  // ano usado quando o aluno ainda não informou o dele (e para o calendário
  // oficial, que atende todos os anos)
  anoFaculdadePadrao: "6º ano",
  /* FACULDADE DE ORIGEM do aluno (perguntada no cadastro). Ela decide o que a
     pessoa enxerga: parte do conteúdo é da EPM/Unifesp (turma, caderno
     aplicado lá) e não deve ir para quem estuda em outra escola. Quem
     já tinha conta antes do campo existir vale EPM/Unifesp, exceto as
     pessoas de `faculdadesPorNome` (conferidas à mão com a coordenação). */
  faculdades: ["EPM/Unifesp", "UEL", "Outra"],
  faculdadePadrao: "EPM/Unifesp",
  /* A faculdade dona do calendário oficial e do rodízio (db.sequenciasAno).
     Aluno de outra escola não cursa esses blocos: para ele o calendário
     oficial não tem bloco nenhum (sessão sem calendário) e Meu Grupo oferece
     calendário próprio em vez de turma do rodízio (segueCalendarioDaFaculdade, 04b). */
  faculdadeDoCalendario: "EPM/Unifesp",
  faculdadesPorNome: [{ nome: /^\s*matheus\s+arabori\b/i, faculdade: "UEL" }],
  /* Conteúdo que só alunos de certas faculdades enxergam: o Simulado da Turma
     89 e os simulados reais da USP-SP. Casa pela banca da questão real. Equipe
     (professor, residente, admin) enxerga tudo, porque confere e corrige. */
  conteudoRestritoAFaculdade: [
    { banca: /^Simulado EPM\/UNIFESP \(Turma 89\)/, faculdades: ["EPM/Unifesp"] },
    { banca: /^Simulados USP SP/, faculdades: ["EPM/Unifesp"] },
  ],
  /* PROVA-ALVO: a prova para a qual a pessoa estuda. Só existe para quem está
     no 6º ano e para Formado(a) (`anos`): do 3º ao 5º a data seria um palpite
     de anos, e a plataforma prefere não ter prova-alvo a ter uma que não é da
     pessoa. Sem data marcada, vale o 1º de dezembro (as provas de residência
     começam aí) — o próximo que ainda não passou; quem quiser põe a data exata
     da primeira prova importante. */
  provaAlvo: { mes: 12, dia: 1, anos: ["6º ano", "Formado(a)"] },
  /* CRONOGRAMA DO 6º ANO. No dia, as primeiras `questoesNoSistema` questões
     seguem a sessão recomendada de sempre (bloco atual, revisão, prévia); da
     seguinte em diante só entra questão de prova real de residência, nos
     assuntos que mais caem no banco e em que a pessoa mais erra
     (prioridadesDeEstudo, olhando todas as provas do banco, não só a banca
     de foco). `pesoExtras` é o quanto o assunto prioritário passa na frente
     no sorteio. É a reta final: depois de cumprido o cronograma da faculdade,
     o treino é com a prova de verdade, e sem desperdiçar tempo no que já se
     sabe. */
  /* Integração resumos × questões (docs/PROJETO-INTEGRACAO-RESUMOS.md). Liga por parte, porque
     as partes ficaram prontas em tempos diferentes. Todas no ar desde 08/12/2026: as questões
     PÓS-LEITURA (fim do resumo lido), o cartão "Seu tema" e o prazo dos temas no Início (05g, 05i),
     e a pergunta "Como começar" (06e) — esperaram a fase 3, que reparte a meta por tema; antes
     dela o cartão prometia um cronograma que a sessão recomendada não seguia. */
  integracaoResumos: { posLeitura: true, modoDeInicio: true, cicloNoInicio: true },
  /* Calendário novo, grupo perguntado de novo: quando a faculdade publica o quadro de um ano
     com outras letras (6º ano de 2027: grupos A–J, antes só o E), a turma guardada pode
     apontar para o grupo errado sem a pessoa saber. Os anos listados aqui perguntam
     uma vez por edição do calendário (ver perguntarGrupoDoCalendario, 10b). */
  confirmarGrupoDoCalendario: { anos: ["6º ano"] },
  cronogramaDoSextoAno: { anos: ["6º ano"], questoesNoSistema: 30, pesoExtras: 10, sessaoMinimaDeProva: 10 },
  /* Com a prova-alvo por perto, a revisão espaçada não pode empurrar uma
     questão ou cartão para depois da prova: o intervalo agendado passa a ser
     no máximo esta fração do tempo que falta (o intervalo ótimo entre revisões
     é uma fração do prazo até o teste — Cepeda et al., 2008 —, e perto da
     prova ela é de 20% a 40%). Só encurta, nunca alonga, e só no agendamento
     de agora: o que já estava agendado não muda. `ligado: false` desliga. */
  revisaoPelaProva: { ligado: true, fracaoDoPrazo: 0.25 },
  /* Quantas revisões de cartão (o registro de cada vez que um cartão foi
     avaliado) ficam neste navegador. O arquivo completo mora na nuvem; aqui é
     só uma janela recente, porque o localStorage tem uns 5 MB e esse registro
     cresce a cada cartão (40 por dia, ~14 mil por ano). O que ainda não subiu
     não depende deste limite: espera na fila de envio. */
  limiteLogCartoesLocal: 4000,
  // Anos que NÃO têm calendário de blocos próprio. "Formado(a)" está aqui
  // porque quem já se formou não segue calendário de faculdade nenhum: não
  // aparece na tela de Blocos de Estudo e não ganha sequência própria. Ele
  // continua podendo entrar num grupo — e aí acompanha o calendário do ano
  // daquela turma, que é o que faz sentido para quem estuda junto com ela.
  anosSemCalendario: ["Formado(a)"],

  // Níveis de administrador. Um administrador máster pode tudo; os demais
  // recebem apenas as permissões listadas em PERMISSOES_ADMIN (mais abaixo),
  // o que permite dar acesso à coordenação e a moderadores de conteúdo sem
  // entregar o controle total da plataforma.
  niveisAdmin: [
    { id:"master",      nome:"Administrador máster",     descricao:"Acesso total: usuários, papéis, configurações, calendário, e conteúdo." },
    { id:"coordenacao", nome:"Coordenação",              descricao:"Conteúdo, aprovação de cadastros, Painel da Turma, calendário de blocos. Não altera papéis nem configurações do algoritmo." },
    { id:"moderador",   nome:"Moderador de conteúdo",    descricao:"Somente banco de questões, importação, controle de qualidade e simulados." },
  ],

  // Bancas de referência sugeridas nos campos de instituição (Importar
  // Questões, Banco de Questões, filtros). É só uma lista de sugestão para
  // preencher mais rápido — qualquer instituição pode ser digitada, sugerida
  // ou não. Enunciado e gabarito oficiais de provas públicas são domínio
  // público e podem ser usados integralmente; ver a nota de política de
  // conteúdo logo acima de SEED_QUESTOES.
  instituicoesReferencia: ["UNIFESP-EPM", "USP-SP (FMUSP)", "USP-RP (FMRP)", "Santa Casa de São Paulo (FCMSCSP)", "IAMSPE", "UNESP (FMB)", "AMRIGS", "FAMEMA"],
  // o mesmo, para as provas da graduação
  instituicoesGraduacao: ["Teste de Progresso", "UNIFESP-EPM — Avaliação Discente"],

  /* TIPO DE PROVA. Prova de residência (o acesso ao R1) e prova da
     graduação (as provas da faculdade e o Teste de Progresso) medem coisas
     diferentes: a primeira seleciona para a especialização, a segunda
     confere se o conhecimento do ano ficou. Toda questão real é de um dos
     dois tipos (campo `tipoProva`); sem o campo, vale o padrão — residência,
     que é o que o banco tem desde o começo —, exceto quando a instituição
     é o Teste de Progresso (ver tipoProvaDe, seção 4). */
  tiposProva: [
    { id:"residencia", nome:"Residência", nomeLongo:"Provas de residência", descricao:"Acesso direto ao R1 (USP, UNIFESP, Santa Casa, AMRIGS...)" },
    { id:"graduacao",  nome:"Graduação",  nomeLongo:"Provas da graduação",  descricao:"Provas da faculdade e Teste de Progresso" },
  ],
  tipoProvaPadrao: "residencia",
  /* PROGRESSÃO DO ESTUDO ATÉ A PROVA DE RESIDÊNCIA. Quanto mais longe da
     prova, mais a sessão recomendada pede CONSOLIDAÇÃO de conhecimento (as
     questões didáticas do Esc e as provas da graduação, que conferem o que
     ficou do ano); quanto mais perto, mais ela vira prova real de
     residência. Cada número é a fração da sessão que é consolidação; o
     resto são questões reais de provas de residência (ver ehConsolidacao e
     selecionarComProgressao, seção 4):
       3º ano 70/30 · 4º ano 60/40 · 5º ano 25/75 · 6º ano 0/100.
     Ano fora da lista (Formado(a)) é 0: só prova de residência. Nada sai do
     estudo — Estudar, filtros e Provas Antigas continuam mostrando tudo;
     a proporção vale para a sessão recomendada. (db.configGeral.
     progressaoConsolidacao, se existir, vale no lugar desta lista.) */
  progressaoConsolidacao: { "3º ano": 0.70, "4º ano": 0.60, "5º ano": 0.25, "6º ano": 0 },

  // NUVEM — conta de verdade e estudo em vários aparelhos.
  // Vazio = a plataforma funciona exatamente como sempre funcionou, só com o
  // navegador deste computador. Para ligar, crie o projeto no Supabase e cole
  // aqui os dois valores; o passo a passo está em nuvem/LEIA-ME.md.
  // A chave anônima é pública de propósito: quem protege os dados é a regra
  // no banco (Row Level Security), não o segredo da chave.
  /* CONTAS DE DEMONSTRAÇÃO DA EQUIPE COM A NUVEM LIGADA. As contas
     admin@esc.demo, professor@esc.demo e residente@esc.demo têm senha
     escrita na documentação — servem para conhecer a plataforma, não para
     um site no ar. Com a nuvem ligada (site de verdade, turma de verdade),
     elas ficam DESLIGADAS: num computador compartilhado, qualquer um que
     soubesse a senha abriria as telas de administração e o backup daquele
     navegador. A de aluno continua (acesso rápido), porque não mexe em nada
     de ninguém. Mude para true só se precisar testar a equipe no site. */
  contasDemoDaEquipeComNuvem: false,

  nuvem: {
    /* Endereço público do site, para onde os links dos e-mails (confirmar
       o cadastro, trocar a senha) devolvem a pessoa. Vazio = o endereço
       desta própria página, que é o certo quase sempre. Preencha só se o
       site tiver mais de um endereço e os e-mails devam levar a um só. */
    enderecoDoSite: "",
    url: "https://jznocvgmcgiovgcwhrvi.supabase.co",
    /* Chave PÚBLICA do aviso por push (par VAPID; a privada fica só nos
       segredos da função do Supabase — nuvem/LEIA-ME.md). Vazia = sem
       push com o app fechado; o aviso na tela e o do navegador aberto
       continuam. */
    vapidPublica: "BAYJL4vMDBD9O4fZg6f8AHk1oRcqMoDk60ZjhLvDYgRetsVdBTLJq0P-wkWo4BbliBNWj1d2fNTUFBenZFtAhBE",
    chaveAnon: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp6bm9jdmdtY2dpb3ZnY3docnZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk5MzQ4OTksImV4cCI6MjEwNTUxMDg5OX0.CyZ-46-2j3IO5JIUmwTqTuHyCDc6fkGE6Lbvpq22bbU",
  },
};

/* ---------------------------- ESTADO GLOBAL ------------------------------ */
// "db" é todo o banco de dados da demonstração — fica salvo no localStorage
// do navegador. state guarda também coisas temporárias de navegação (não
// salvas), como a sessão de questões em andamento.
let db = null;
let state = {
  route: "landing",
  routeParams: {},
  usuarioAtualId: null,
  sessaoAtual: null,     // fila de questões em andamento (prática ou simulado)
  sessaoFlash: null,      // baralho de flashcards em andamento (revisão rápida)
  filtroRota: {},         // filtros temporários usados por algumas telas
  modoFoco: false,        // menu e topo escondidos durante a sessão de questões
  menuGruposFechados: {}, // grupos do menu da equipe que a pessoa recolheu (só nesta sessão)
  mapaSessaoExpandido: false, // a barra de questões (sessão e simulado) está expandida? nasce fina, numa linha
  contaTeste: false,       // conta de teste de aluno: sem memória e sem simulados (entrarComoAlunoTeste, seção 5)
  modoAluno: false,        // permite que admin/professor/residente também usem a plataforma como aluno
};

/* ---------------------------- TEMA CLARO/ESCURO ---------------------------
   Preferência salva à parte do banco de dados (é do navegador, não da conta)
   e aplicada assim que o script carrega, antes do primeiro render, pra não
   piscar o tema errado na tela. */
const CHAVE_TEMA = "medbloco_tema";
function aplicarTemaSalvo(){
  const salvo = localStorage.getItem(CHAVE_TEMA);
  document.documentElement.setAttribute("data-theme", salvo==="dark" ? "dark" : "light");
}
function alternarTema(){
  const atual = document.documentElement.getAttribute("data-theme");
  const novo = atual==="dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", novo);
  localStorage.setItem(CHAVE_TEMA, novo);
  render();
}
aplicarTemaSalvo();
