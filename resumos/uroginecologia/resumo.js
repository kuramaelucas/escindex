/* resumos/uroginecologia/resumo.js — resumo adaptativo de uroginecologia: anatomia e fisiologia da micção,
   incontinência de esforço (diagnóstico, fisioterapia, sling), bexiga hiperativa e outras queixas urinárias,
   prolapso genital (POP-Q e tratamento) e fístulas urogenitais. Molde e regras: resumos/LEIA-ME.md.
   Conferência: npm run resumo -- uroginecologia */
(window.EscResumos = window.EscResumos || { lista: [], registrar(r){ this.lista.push(r); } }).registrar({
  id: "uroginecologia",
  titulo: "Incontinência urinária e prolapso genital",
  assunto: "ass-uroginecologia",
  criadoEm: "2026-11-19",
  fontes: [
    { id: "nice-ng123", texto: "NICE — Urinary incontinence and pelvic organ prolapse in women: management (NG123, 2019, atualizada), nice.org.uk", lidoEm: "2026-11-19" },
    { id: "ics-iuga", texto: "IUGA/ICS — Joint report on the terminology for female pelvic floor dysfunction e sistema POP-Q", lidoEm: null },
    { id: "febrasgo-uro", texto: "FEBRASGO — Protocolos de incontinência urinária e prolapso genital", lidoEm: null },
  ],
  foraDoEscopo: [],
  doencas: [
    {
      id: "fisiologia", titulo: "Assoalho pélvico e micção",
      introducao: `[[A continência depende de a uretra ficar fechada quando a pressão abdominal sobe: o levantador do ânus (pubococcígeo, iliococcígeo, puborretal) e o coccígeo formam o diafragma pélvico, e a fáscia sob a uretra serve de anteparo contra o qual ela é comprimida.|q-unesp2021-034,q-usp2022-083]] [[Esvaziar a bexiga exige contração do detrusor, mediada por acetilcolina (receptor muscarínico), e relaxamento do assoalho e do colo vesical; o simpático (beta-3) relaxa o detrusor no enchimento.|q-sirio2023-068]]

Por isso a perda aos esforços vem de suporte fraco (hipermobilidade) ou de esfíncter fraco, e a urgência vem de detrusor hiperativo — mecanismos diferentes, tratamentos diferentes.

Veja também: **Climatério** (síndrome geniturinária e estrogênio vaginal), **Pré-natal** e **Puerpério** (incontinência após o parto).`,
      fragmentos: [
        { id: "fis-anatomia", titulo: "Anatomia e fisiologia",
          questoes: ["q-usp2022-083","q-unesp2021-034","q-sirio2023-068","q-amrigs2023-057","q-usp2022-084"],
          casos: ["q-amrigs2023-057"],
          prosa: `[[Ao fechar a cúpula na histerectomia, os ligamentos uterossacros se fixam a ela para prevenir o prolapso de cúpula.|q-usp2022-084]] [[No toque bimanual, o útero que aponta para a frente sobre a bexiga é antevertido.|q-amrigs2023-057]]`,
          texto: `- **Diafragma pélvico:** **levantador do ânus** (cujo feixe principal, o **pubococcígeo**, é o que o exercício de Kegel treina) e **coccígeo**. Ele sustenta os órgãos e fecha a uretra no esforço. {q-unesp2021-034,q-usp2022-083}
- **Dois sistemas comandam a bexiga:** no **enchimento**, o simpático relaxa o detrusor (receptor beta-3) e fecha o colo vesical (alfa). No **esvaziamento**, o parassimpático contrai o **detrusor** (muscarínico, **colinérgico**) e o assoalho **relaxa**. Essa é a base dos remédios da urgência: antimuscarínico bloqueia a contração; mirabegrona (agonista beta-3) relaxa. {q-sirio2023-068}
- **Suspensão do útero:** o útero normal é **antevertido** (aponta para a frente, sobre a bexiga). Os **ligamentos uterossacros** são o suporte apical, por isso, ao fechar a cúpula na histerectomia, eles são **fixados a ela**, para prevenir o prolapso de cúpula. {q-amrigs2023-057,q-usp2022-084}` },
      ],
    },
    {
      id: "esforco", titulo: "Incontinência urinária de esforço",
      introducao: `[[A incontinência de esforço é a perda ao tossir, espirrar ou se exercitar, sem urgência; o fator de risco central é a lesão do assoalho por parto vaginal, somada a obesidade, idade e tosse crônica.|q-sirio2021-067,q-fmabc2025-061]] [[Perda aos mínimos esforços, ou pressão de perda baixa no urodinâmico (abaixo de 60 cmH2O) sem hipermobilidade, aponta deficiência esfincteriana intrínseca.|q-unesp2022-033,q-sirio2027-078]]

[[O diagnóstico é clínico (história e teste de esforço); o estudo urodinâmico não muda a conduta na incontinência de esforço pura antes de tratar, e fica para o quadro misto, dúvida ou falha.|q-scmsp2022-047,q-einstein2026-060]] [[A primeira linha é a fisioterapia do assoalho pélvico supervisionada por pelo menos 3 meses (com perda de peso e estrogênio vaginal na atrofia); se falhar, o sling de uretra média recria o apoio suburetral, e a uretra se fecha contra ele no esforço.|q-unifesp2022-026,q-unifesp2023-047,q-uspsp4-031,q-adap26-048,q-usp2025-023,q-famerp2025-029]]`,
      fragmentos: [
        { id: "esf-diagnostico", titulo: "Diagnóstico e tipos", conferir: false, diretrizes: ["nice-ng123"],
          questoes: ["q-unesp2022-033","q-sirio2027-078","q-sirio2021-067","q-tp20241-096","q-tp20261-087","q-scmsp2022-047","q-einstein2026-060","q-fmabc2025-061"],
          texto: `- **Os tipos de incontinência, pela causa:** **esforço** (perda ao tossir e espirrar, quando a pressão abdominal vence a uretra); **urgência** (contração involuntária do detrusor, chega o desejo e não dá tempo); **mista** (as duas, comum nas **idosas**); **transbordamento** (bexiga cheia que não esvazia); **funcional** (não consegue chegar ao banheiro); **fístula** (perda contínua). {q-sirio2021-067,q-einstein2026-060}
- **Dentro do esforço, dois mecanismos:** **hipermobilidade uretral** (o suporte cede e a uretra desce) e **deficiência esfincteriana intrínseca** (o esfíncter é fraco). Esta perde **aos pequenos esforços**, com pressão de perda baixa (40 cmH2O) **sem hipermobilidade**. {q-unesp2022-033,q-sirio2027-078}
- **Fatores de risco:** o que lesa ou sobrecarrega o assoalho, como **obesidade e multiparidade**. {q-fmabc2025-061}
- **Urodinâmica:** não é obrigatória na esforço pura com teste positivo antes do tratamento conservador. Algumas bancas a pediram mesmo assim (na jovem obesa multípara; no quadro misto, junto com fisioterapia e antimuscarínico). {q-tp20241-096,q-tp20261-087,q-scmsp2022-047}` },
        { id: "esf-tratamento", titulo: "Fisioterapia e sling", conferir: false, diretrizes: ["nice-ng123"],
          figuras: [{ arquivo: "figuras/incontinencia.svg", legenda: "Esquema autoral: esforço × urgência, o mecanismo e o tratamento de cada uma." }],
          questoes: ["q-unifesp2022-026","q-unifesp2023-047","q-unifesp2024-046","q-unifesp2025-066","q-unifesp2026-048","q-scmsp2026-067","q-sessp2024-064","q-tp20222-098","q-tp20232-097","q-uspsp4-031","q-unicampdis2024-046","q-usprp2026-066","q-adap26-048","q-adap24-032","q-usp2025-023","q-famerp2025-029","q-usprp2025-054"],
          casos: ["q-usp2025-023"],
          texto: `- **1ª linha é fortalecer o que falhou:** a **fisioterapia do assoalho pélvico** trata a incontinência de esforço, inclusive na puérpera e quando o Valsalva é negativo. Soma-se o que reduz a carga e melhora o tecido: medidas comportamentais (com avaliação funcional baixa), **perda de peso** na obesa e **estrogênio vaginal** na atrofia (cistocele grau I). {q-unifesp2022-026,q-unifesp2024-046,q-unifesp2025-066,q-unifesp2026-048,q-uspsp4-031,q-sessp2024-064,q-unifesp2023-047,q-tp20232-097,q-unicampdis2024-046,q-scmsp2026-067,q-usprp2026-066,q-tp20222-098}
- **Se o conservador falhar: sling de uretra média.** Ele cria um **apoio suburetral** que segura a uretra no esforço. Quem recusa tela pode receber **sling autólogo** (fáscia), corrigindo junto um prolapso grande (cistocele III). {q-adap26-048,q-usprp2025-054,q-usp2025-023,q-famerp2025-029,q-adap24-032}` },
      ],
    },
    {
      id: "urgencia", titulo: "Bexiga hiperativa e outras queixas urinárias",
      introducao: `[[A bexiga hiperativa é urgência, com ou sem perda, frequência e noctúria, sem infecção ou outra causa; o detrusor contrai fora de hora (teoria neurogênica e miogênica).|q-simepm89-031,q-uspsp3-072,q-fmabc2021-030,q-amrigs2020-058]] Antes, se excluem infecção, diabetes, insuficiência cardíaca e diuréticos.

[[O tratamento começa por treino vesical e menos cafeína; depois vêm antimuscarínicos (oxibutinina, tolterodina, solifenacina, trospium), que bloqueiam o receptor do detrusor, ou a mirabegrona (agonista beta-3), que o relaxa sem efeito anticolinérgico — preferida na idosa, porque o antimuscarínico piora memória e causa delirium.|q-adap25-066,q-adap21-067,q-sirio2025-024,q-usprp2024-083,q-einstein2023-053,q-uspsp5-029]] Com atrofia, o estrogênio vaginal ajuda os sintomas e previne cistite de repetição.`,
      fragmentos: [
        { id: "urg-tratamento", titulo: "Diagnóstico e tratamento da urgência", conferir: false, diretrizes: ["nice-ng123"],
          questoes: ["q-adap25-066","q-adap21-067","q-amrigs2020-058","q-sessp2022-067","q-usp2026-117","q-usprp2021-067","q-usprp2024-083","q-unicamp2023-059","q-unicampdis2025-034","q-uspsp5-029","q-uspsp3-072","q-simepm89-031","q-sirio2025-024","q-fmabc2021-030","q-fmabc2022-066","q-einstein2023-053","q-tp20251-115","q-tp20261-054","q-scmsp2023-063","q-iamspe2026-050","q-didepm-098","q-usp2024-107"],
          prosa: `[[Úlceras de Hunner na cistoscopia caracterizam a síndrome da bexiga dolorosa (cistite intersticial).|q-iamspe2026-050]] [[Massa pélvica que comprime a uretra causa retenção com perda por transbordamento: primeiro, sondar.|q-usp2024-107]] [[Na idosa que não chega a tempo por limitação de mobilidade, treino vesical e do assoalho são a base.|q-tp20251-115,q-tp20261-054]]`,
          texto: `- **Bexiga hiperativa** é urgência (com ou sem perda) **sem perda aos esforços**, por contração involuntária do detrusor (modelos **neurogênico** e miogênico). Antes, excluir o que aumenta a urina ou irrita a bexiga: **diabetes, insuficiência cardíaca, hipotireoidismo**, infecção. Até perda no orgasmo pode ser bexiga hiperativa (oxibutinina). {q-uspsp3-072,q-fmabc2021-030,q-simepm89-031,q-amrigs2020-058,q-unicamp2023-059}
- **Degraus do tratamento:** **1º comportamental**: treino vesical, menos cafeína, fisioterapia (na idosa com pouca mobilidade, treino vesical e do assoalho). **2º remédio**: **antimuscarínico** (oxibutinina, **tolterodina**) bloqueia a contração do detrusor e é a 1ª linha farmacológica, inclusive quando a urodinâmica confirma a hiperatividade. A banca já incluiu eletroestimulação com oxibutinina. {q-adap25-066,q-tp20251-115,q-tp20261-054,q-sirio2025-024,q-uspsp5-029,q-fmabc2022-066,q-scmsp2023-063,q-sessp2022-067,q-usp2026-117,q-unicampdis2025-034,q-usprp2021-067}
- **Idosa e demência mudam a escolha:** o antimuscarínico que passa ao cérebro piora a cognição. Por isso, com Alzheimer ou aos 80 anos, usa-se **mirabegrona** (beta-3, sem efeito anticolinérgico) ou **trospium** (não atravessa a barreira); a mirabegrona também se soma à fisioterapia. {q-adap21-067,q-einstein2023-053,q-usprp2024-083}
- **Outras queixas urinárias:** úlceras de Hunner na cistoscopia = **bexiga dolorosa** (cistite intersticial); cistite de repetição na atrofia = **estrogênio vaginal**; massa pélvica que comprime a uretra dá retenção com transbordamento = **sondagem vesical** primeiro. {q-iamspe2026-050,q-didepm-098,q-usp2024-107}` },
      ],
    },
    {
      id: "prolapso", titulo: "Prolapso genital",
      introducao: `[[O prolapso é a descida da parede vaginal anterior (bexiga), do ápice (útero ou cúpula) ou da parede posterior (reto) quando o levantador e as fáscias cedem; parto vaginal, multiparidade, obesidade, constipação e tosse crônica (DPOC) aumentam a pressão ou lesam o suporte.|q-iamspe2021-049,q-fmabc2025-061,q-sirio2023-065]]

[[O POP-Q mede pontos em relação ao hímen (zero): Aa e Ba na parede anterior, C no colo ou cúpula, D no fundo de saco posterior, Ap e Bp na posterior. O estádio é dado pelo ponto mais baixo: I quando ele fica **mais de 1 cm acima** do hímen (abaixo de −1); II entre 1 cm acima e 1 cm abaixo (−1 a +1); III mais de 1 cm abaixo, sem eversão total; IV eversão completa.|q-unesp2026-036,q-uspsp2-027,q-fmabc2024-067,q-sirio2022-078,q-usprp2023-037]]

[[Só se trata o prolapso que incomoda: pessário para quem não quer ou não pode operar; cirurgia que corrige o compartimento que caiu (colporrafia anterior ou posterior, histerectomia vaginal, fixação do ápice ao sacro ou ao sacroespinhal); colpocleise para a idosa sem vida sexual e com alto risco.|q-sirio2024-064,q-adap22-026,q-einstein2022-054,q-sessp2023-049,q-amrigs2024-051]]`,
      fragmentos: [
        { id: "pro-popq", titulo: "Classificar pelo POP-Q", conferir: true, diretrizes: ["ics-iuga"],
          figuras: [{ arquivo: "figuras/popq.svg", legenda: "Esquema autoral: os estádios do POP-Q pela posição do ponto mais baixo em relação ao hímen." }],
          questoes: ["q-usprp2023-037","q-tp20252-084","q-unesp2026-036","q-uspsp2-027","q-sirio2022-078","q-fmabc2024-067","q-amrigs2024-051","q-sirio2023-065","q-iamspe2021-049"],
          casos: ["q-tp20252-084","q-amrigs2024-051"],
          texto: `- **Prolapso é falha de suporte, por compartimento:** **anterior** (bexiga, cistocele: esvaziamento difícil e urgência), **apical** (útero ou **cúpula**, quando o útero já saiu) e **posterior** (reto, retocele). Os fatores de risco são o que lesa o assoalho ou aumenta a pressão abdominal: **multiparidade, constipação e DPOC**. {q-sirio2023-065,q-iamspe2021-049}
- **POP-Q mede cada ponto em cm em relação ao hímen** (− acima, + abaixo): Aa e Ba (anterior), **C** (colo ou cúpula) e D (fundo de saco), Ap e **Bp** (posterior), além do hiato genital, do corpo perineal e do **comprimento vaginal total (CVT)**. Também se anotam achados como rotura perineal e histerectomia prévia. Ex.: C = +8 com CVT 8 e sem colo = **prolapso de cúpula**; Ap +3 e Bp +5 = **parede posterior**. {q-usprp2023-037,q-sirio2022-078,q-fmabc2024-067}
- **O estádio é dado pelo ponto mais baixo:** **0**, sem prolapso; **I**, acima de −1; **II**, entre −1 e +1; **III**, além de +1, mas sem eversão total (Bp em +2 e C em +1 = **estádio III**; na figura, **uterino grau 3**); **IV**, eversão total. {q-uspsp2-027,q-unesp2026-036,q-tp20252-084}
- **Trata-se o sintoma, não o número:** cistocele se trata **se sintomática**. {q-amrigs2024-051}` },
        { id: "pro-tratamento", titulo: "Pessário e cirurgia", conferir: false, diretrizes: ["nice-ng123"],
          questoes: ["q-adap22-026","q-scmsp2021-070","q-scmsp2025-066","q-usp2023-026","q-usp2026-098","q-usprp2022-060","q-sessp2023-049","q-tp20212-099","q-uspsp5-033","q-uspsp3-067","q-simepm89-033","q-sirio2024-064","q-fmabc2022-064","q-fmabc2023-075","q-einstein2022-054","q-einstein2024-057"],
          casos: ["q-usprp2022-060"],
          prosa: `[[Colo alongado com desejo de gestar: cirurgia de Manchester (amputação do colo e fixação dos paramétrios).|q-uspsp5-033,q-fmabc2023-075]] [[Corrigir um prolapso anterior grande pode desmascarar incontinência de esforço, que a paciente deve conhecer antes.|q-scmsp2025-066]]`,
          texto: `- **Sem queixa: expectante.** Com queixa, a escolha segue o desejo e a saúde da mulher: quem prefere não operar recebe **pessário** com estrogênio tópico; a idosa sem vida sexual e sem condição cirúrgica (cadeirante) pode fazer **colpocleise**, que fecha a vagina e é curta e definitiva. {q-sirio2024-064,q-adap22-026,q-usprp2022-060,q-einstein2022-054,q-sessp2023-049}
- **Cirurgia pelo compartimento que caiu:** anterior = **colporrafia anterior**; posterior = **colporrafia da fáscia retovaginal**; uterino com colo além do hímen = **histerectomia vaginal com perineocolporrafia**; cúpula = **suspensão ao promontório com tela** (colpossacrofixação, que pode ir junto com mirabegrona se há urgência). {q-scmsp2021-070,q-usp2023-026,q-usp2026-098,q-simepm89-033,q-fmabc2022-064,q-uspsp3-067,q-einstein2024-057}
- **Preservar o útero:** sexualmente ativa que quer manter o útero = **histeropexia sacral**; colo alongado com desejo de gestar = **Manchester** (amputação do colo e fixação dos paramétrios). {q-tp20212-099,q-uspsp5-033,q-fmabc2023-075}
- **Incontinência oculta:** o prolapso anterior grande dobra a uretra e esconde a perda; corrigido, ela aparece. A paciente deve ser **avisada** antes (prolapso total aos 75). {q-scmsp2025-066}` },
      ],
    },
    {
      id: "fistula", titulo: "Fístulas urogenitais",
      introducao: `[[Perda contínua de urina pela vagina dias a semanas após histerectomia é fístula: vesicovaginal (lesão da bexiga) ou ureterovaginal (lesão do ureter). Azul de metileno na bexiga que tinge o tampão vaginal é vesicovaginal; tampão molhado de urina amarela, ou tingido só com corante venoso, é ureterovaginal.|q-adap23-047,q-famerp2026-018,q-einstein2022-047]]`,
      fragmentos: [
        { id: "fis-diagnostico", titulo: "Vesicovaginal × ureterovaginal",
          questoes: ["q-adap23-047","q-famerp2026-018","q-einstein2022-047"],
          texto: `- **Fístula = perda contínua**, que não depende de esforço nem de urgência, típica depois de histerectomia. Para achar a origem, **azul de metileno na bexiga**: sai azul na vagina = **vesicovaginal**. Azul não sai, mas a vagina se molha de urina amarela = vem do ureter, **ureterovaginal**, confirmada com **índigo carmim venoso** (que o rim excreta). {q-famerp2026-018,q-adap23-047,q-einstein2022-047}` },
      ],
    },
    {
      id: "armadilhas", titulo: "Armadilhas e divergências entre provas",
      introducao: `Aqui ficam as respostas que mudam de banca para banca ou que contrariam a diretriz atual. Em cada item, primeiro a regra que se deve aprender; depois, o que a prova cobrou. O gabarito nunca é alterado para caber no resumo.`,
      fragmentos: [
        { id: "arm-divergencias", titulo: "A regra e o que a prova cobrou", conferir: true,
          questoes: ["q-tp20241-096","q-usprp2021-067","q-scmsp2022-047"],
          texto: `- O NICE não pede urodinâmica na incontinência de esforço pura com teste positivo; a prova pediu **exame urodinâmico** antes de tratar. {q-tp20241-096}
- O NICE não usa eletroestimulação de rotina com a fisioterapia; a banca respondeu **eletroestimulação e oxibutinina**. {q-usprp2021-067}
- No quadro misto, o tratamento conservador começa antes de qualquer exame; a banca incluiu o **urodinâmico** na conduta. {q-scmsp2022-047}` },
      ],
    },
  ],
});
