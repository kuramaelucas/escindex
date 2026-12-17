/* resumos/climaterio/resumo.js — resumo adaptativo de climatério: transição e diagnóstico, insuficiência
   ovariana prematura (o essencial; dono: ciclo-menstrual), terapia hormonal (indicação, janela, contraindicações,
   esquema e via), tratamento não hormonal, síndrome geniturinária, sangramento pós-menopausa e osteoporose.
   Molde e regras: resumos/LEIA-ME.md. Conferência: npm run resumo -- climaterio */
(window.EscResumos = window.EscResumos || { lista: [], registrar(r){ this.lista.push(r); } }).registrar({
  id: "climaterio",
  titulo: "Climatério e menopausa",
  assunto: "ass-climaterio",
  criadoEm: "2026-11-19",
  fontes: [
    { id: "nams-2022", texto: "The Menopause Society (NAMS) — The 2022 hormone therapy position statement (Menopause 2022;29:767-794)", lidoEm: null },
    { id: "nams-nao-hormonal", texto: "The Menopause Society — The 2023 nonhormone therapy position statement (Menopause 2023;30:573-590)", lidoEm: null },
    { id: "febrasgo-climaterio", texto: "FEBRASGO — Manual/Protocolo de climatério e terapia hormonal", lidoEm: null },
    { id: "ms-climaterio", texto: "Ministério da Saúde — Protocolos da Atenção Básica: Saúde das Mulheres (2016), climatério", lidoEm: null },
  ],
  foraDoEscopo: [
    { motivo: "Anuladas (duas entram pelas reposições)", questoes: ["q-unifesp2023-048","q-famerp2025-026","q-sirio2025-064","q-sirio2027-075"] },
  ],
  doencas: [
    {
      id: "transicao", titulo: "Transição menopausal e diagnóstico",
      introducao: `[[Com a queda do número de folículos, a inibina B cai e o FSH sobe: primeiro os ciclos encurtam (fase folicular mais rápida), depois vêm atrasos de 60 dias ou mais, até a amenorreia.|q-sirio2026-064,q-sirio2026-067,q-amrigs2022-059,q-fmabc2024-063]] [[A menopausa é a última menstruação, reconhecida após 12 meses de amenorreia depois dos 45 anos; o diagnóstico é clínico e não precisa de dosagem hormonal. O FSH só ajuda abaixo dos 45 anos ou sem útero.|q-tp20222-097,q-tp20232-096,q-tp20251-098,q-tp20241-095,q-scmsp2022-050,q-famema2023-047]]

[[O hipoestrogenismo explica os sintomas: o centro termorregulador do hipotálamo estreita sua faixa e dispara vasodilatação e suor (fogacho); o epitélio vaginal e uretral, dependente de estrogênio, atrofia; humor e sono pioram.|q-iamspe2022-049,q-amrigs2021-055,q-fmabc2022-079]] [[Na obesa, o tecido adiposo converte androgênios em estrona, e os sintomas podem ser menores.|q-sirio2022-062]]

Veja também: **Ciclo menstrual** (insuficiência ovariana prematura em detalhe), **Câncer de mama** (fogachos na sobrevivente), **Câncer de endométrio** (sangramento pós-menopausa com endométrio espesso), **Uroginecologia** (incontinência).`,
      fragmentos: [
        { id: "tra-diagnostico", titulo: "Transição, sintomas e diagnóstico", conferir: true, diretrizes: ["ms-climaterio"],
          questoes: ["q-scmsp2022-050","q-amrigs2022-059","q-amrigs2020-056","q-amrigs2021-055","q-iamspe2022-049","q-famema2023-047","q-famema2025-049","q-tp20222-097","q-tp20232-096","q-tp20241-095","q-tp20251-098","q-sirio2026-064","q-sirio2026-067","q-sirio2022-062","q-fmabc2024-063","q-fmabc2022-079","q-usp2026-083","q-einstein2027-056"],
          prosa: `[[Antes de tratar, investiga-se a intensidade dos sintomas e se orienta o estilo de vida; sangramento irregular e volumoso na transição pede ultrassom transvaginal.|q-usp2026-083,q-famema2025-049,q-einstein2027-056]] [[Ovários resistentes às gonadotrofinas causam amenorreia primária ou secundária com FSH alto.|q-amrigs2020-056]]`,
          texto: `- **A sequência hormonal explica os sintomas:** os folículos acabam, e o 1º a cair é a **inibina B**, que deixa o **FSH subir**. O folículo é recrutado mais cedo e os **ciclos encurtam** (primeiro sinal). Depois vêm falhas de ovulação e atrasos (aos 44 anos, atrasos de 60 dias com **FSH e LH altos e estradiol baixo**). No **final da transição**: amenorreia > 60 dias, **FSH > 25**, AMH e inibina B baixos. {q-sirio2026-064,q-sirio2026-067,q-amrigs2022-059}
- **Pós-menopausa:** **> 45 anos com 12 meses de amenorreia**. O diagnóstico é **clínico**, sem exame, e **não se pede FSH** antes da terapia hormonal; FSH só quando o hormônio é preciso para o diagnóstico (histerectomizada, idade atípica). Depois o estradiol cai (< 20), e o estrogênio que sobra é a **estrona**, feita no tecido adiposo; por isso a obesa pode ter poucos sintomas. {q-tp20222-097,q-tp20232-096,q-tp20251-098,q-tp20241-095,q-scmsp2022-050,q-famema2023-047,q-fmabc2024-063,q-sirio2022-062}
- **O que é do hipoestrogenismo:** fogachos (instabilidade do termostato hipotalâmico), humor e cognição; o **ganho de peso não**. Os **fogachos** são o sintoma mais ligado à depressão (pioram o sono). Ovário resistente às gonadotrofinas dá FSH alto com amenorreia **primária ou secundária**. {q-iamspe2022-049,q-amrigs2021-055,q-fmabc2022-079,q-amrigs2020-056}
- **Abordagem inicial:** medir a **intensidade dos sintomas** e orientar o **estilo de vida**; sangramento irregular e volumoso na transição pede **ultrassom transvaginal**. Com medo da TH e história familiar, a banca escolheu **investigar antes** (gestação, tireoide, trombofilia). {q-usp2026-083,q-famema2025-049,q-einstein2027-056}` },
        { id: "tra-iop", titulo: "Menopausa antes dos 40 anos",
          questoes: ["q-unifesp2024-049","q-unifesp2025-071","q-simepm89-038"],
          prosa: `[[Antes dos 40, FSH alto repetido com estradiol baixo é insuficiência ovariana prematura: a terapia hormonal vai até a idade natural da menopausa, para proteger osso e coração, e não para tratar sintoma.|q-unifesp2024-049,q-unifesp2025-071,q-simepm89-038]] O detalhe está em **Ciclo menstrual**.`,
          texto: `- **Antes dos 40 anos é outra doença:** FSH alto repetido com estradiol baixo = **insuficiência ovariana prematura**. Confirmar com **FSH, LH, estradiol, cariótipo, PRL e TSH**, repetindo o FSH em 4 semanas. A **terapia hormonal** (estradiol e progesterona) vai até a idade natural da menopausa, para proteger osso e coração, não só para tratar sintoma (33 anos com 6 meses de amenorreia; FSH 87 e 61 aos 41). {q-simepm89-038,q-unifesp2024-049,q-unifesp2025-071}` },
      ],
    },
    {
      id: "terapia", titulo: "Terapia hormonal",
      introducao: `[[A terapia hormonal é o tratamento mais eficaz do fogacho e da atrofia, e previne osteoporose; o balanço é favorável quando começa antes dos 60 anos ou nos primeiros 10 anos da menopausa (janela de oportunidade), e desfavorável depois, quando a placa já existe e o estrogênio pode desestabilizá-la.|q-022,q-scmsp2023-061,q-famema2022-060,q-sirio2021-075,q-sirio2022-077,q-fmabc2023-072]]

[[Quem tem útero precisa de progestagênio junto, porque o estrogênio sozinho faz o endométrio proliferar e dá hiperplasia e câncer; sem útero, estrogênio isolado.|q-adap25-071,q-adap24-038,q-sessp2025-065,q-unesp2024-032,q-famerp2022-033,q-unicampdis2022-046]] [[A via transdérmica não passa pelo fígado: não aumenta fatores de coagulação, triglicérides nem PCR; por isso é a escolha com obesidade, hipertensão, tabagismo, hipertrigliceridemia, diabetes ou enxaqueca.|q-usp2024-105,q-fmabc2025-063,q-sessp2022-064,q-tp20252-045,q-tp20261-039,q-tp20231-098]]

[[Contraindicam a terapia sistêmica: câncer de mama ou de endométrio, sangramento sem causa, trombose venosa ou arterial prévia, doença hepática grave e porfiria.|q-unesp2025-030,q-uspsp2-036]]`,
      fragmentos: [
        { id: "ter-indicacao", titulo: "Quando indicar e quando não", conferir: true, diretrizes: ["nams-2022","febrasgo-climaterio"],
          figuras: [{ arquivo: "figuras/terapia-hormonal.svg", legenda: "Esquema autoral: a decisão da terapia hormonal — janela, útero e via." }],
          questoes: ["q-022","q-scmsp2023-061","q-famema2022-060","q-famema2025-050","q-sirio2021-075","q-sirio2022-077","q-fmabc2023-072","q-unicamp2023-058","q-unesp2025-030","q-uspsp3-069","q-tp20212-098","q-unesp2026-034","q-tp20231-098"],
          prosa: `[[Antes de começar, mamografia em dia; no seguimento, perfil lipídico, glicemia e mamografia anual.|q-unicamp2023-058,q-unesp2026-034,q-famema2025-050]]`,
          texto: `- **Para que serve a TH:** tratar **fogachos** moderados a intensos, na **menor dose eficaz** (52 anos, sem contraindicação). Abaixo de 60 anos, com sintomas ou risco de fratura, é **1ª linha também para o osso**; não se prescreve só para prevenção na assintomática. {q-022,q-tp20212-098,q-uspsp3-069,q-scmsp2023-061}
- **Janela de oportunidade:** o risco depende de **quando se começa**. Antes dos 60 anos ou com **menos de 10 anos de menopausa**, o vaso ainda é saudável e a TH pode **reduzir doença cardiovascular**. Depois disso (65 anos, mais de 10 de menopausa), a placa já existe e o estrogênio a desestabiliza: **não iniciar TH sistêmica**. {q-famema2022-060,q-sirio2021-075,q-fmabc2023-072,q-sirio2022-077}
- **Contraindicações:** câncer de mama ou de endométrio, sangramento sem explicação, **trombose prévia**, doença hepática ativa, doença coronariana ou AVC. Obesidade e fatores de risco não contraindicam, mas pedem via **transdérmica**. {q-unesp2025-030,q-tp20231-098}
- **Antes e durante:** **mamografia** em dia antes de começar, com exames normais e riscos explicados (**estroprogestativa**); no seguimento, **lipídios, glicemia e mamografia** anual. {q-unesp2026-034,q-famema2025-050,q-unicamp2023-058}` },
        { id: "ter-esquema", titulo: "Estrogênio isolado ou combinado, e a via", conferir: true, diretrizes: ["nams-2022"],
          questoes: ["q-adap24-038","q-adap25-071","q-adap22-023","q-adap26-042","q-sirio2027-075-ia","q-usp2024-105","q-sessp2022-064","q-sessp2025-065","q-sessp2026-076","q-tp20202-087","q-tp20252-045","q-tp20261-039","q-unesp2021-029","q-unesp2024-032","q-famerp2022-033","q-unicampdis2022-046","q-unicampdis2024-037","q-udisc20262-091","q-uspsp4-034","q-sirio2024-063","q-fmabc2025-063","q-einstein2023-054","q-einstein2024-055"],
          prosa: `[[A progesterona micronizada e a didrogesterona protegem o endométrio com menos efeito na mama; a tibolona é alternativa.|q-adap22-023,q-adap26-042,q-unicampdis2024-037]] [[Depois de câncer de ovário epitelial operado, a terapia hormonal é permitida (estrogênio isolado se o útero saiu); evita-se nos tipos hormoniossensíveis (seroso de baixo grau, tumor de células da granulosa).|q-unicampdis2022-046,q-sirio2024-063]] [[Desejo sexual hipoativo na pós-menopausa, já com estrogênio, pode receber testosterona transdérmica em dose baixa.|q-einstein2024-055]]`,
          texto: `- **Útero presente = estrogênio + progestagênio.** O estrogênio sozinho faz o endométrio proliferar (hiperplasia e câncer), e o progestagênio protege. **Sem útero** (histerectomia total, ou vagina em fundo cego), **estrogênio isolado**. Na histerectomia subtotal que deixou endométrio funcionante (sangramento cíclico), soma-se o progestagênio. {q-adap24-038,q-adap25-071,q-famerp2022-033,q-sirio2027-075-ia,q-sessp2025-065,q-unesp2024-032}
- **Com útero, as opções:** estradiol + **progesterona micronizada** ou didrogesterona (menos efeito na mama), estradiol + noretisterona, ou **tibolona**. Exemplos: 45 anos sem contraindicação; 51 anos com útero; 53 anos com 5 meses de amenorreia, por via transdérmica. {q-adap22-023,q-adap26-042,q-unicampdis2024-037,q-udisc20262-091,q-uspsp4-034}
- **A via muda o risco:** o estrogênio oral passa primeiro pelo fígado e aumenta fatores de coagulação e triglicérides. O **transdérmico** pula essa passagem: **menos trombose**, e é o preferido na **obesa**, na **tabagista hipertensa**, com **triglicérides altos** e com muitos fogachos (8 por dia). {q-usp2024-105,q-fmabc2025-063,q-sessp2026-076,q-tp20252-045,q-tp20261-039,q-sessp2022-064,q-unesp2021-029,q-tp20202-087,q-einstein2023-054}
- **Situações especiais:** depois de câncer de ovário epitelial operado, a TH é **permitida** (estrogênio isolado, já que o útero saiu); evita-se nos tipos hormoniossensíveis (seroso de baixo grau, granulosa). Desejo sexual hipoativo apesar do estrogênio: **testosterona transdérmica** em dose baixa. {q-unicampdis2022-046,q-sirio2024-063,q-einstein2024-055}` },
        { id: "ter-nao-hormonal", titulo: "Tratamento não hormonal", conferir: true, diretrizes: ["nams-nao-hormonal"],
          questoes: ["q-scmsp2026-070","q-usp2026-113","q-usprp2024-086","q-amrigs2024-044","q-amrigs2025-047","q-unicampdis2025-087","q-uspsp2-036","q-didepm-058"],
          prosa: `[[Sem poder ou sem querer hormônio, ISRS e IRSN (paroxetina, venlafaxina, desvenlafaxina), gabapentina, fezolinetanto e terapia cognitivo-comportamental reduzem os fogachos.|q-usprp2024-086,q-amrigs2024-044,q-amrigs2025-047,q-unicampdis2025-087,q-uspsp2-036]] [[Com tamoxifeno, evitam-se paroxetina e fluoxetina, que inibem a enzima que ativa o tamoxifeno.|q-didepm-058]]`,
          texto: `- **Sem poder ou sem querer hormônio** (TVP prévia; 62 anos, longe da janela): **ISRS e IRSN** (paroxetina, a mais efetiva entre as opções; venlafaxina; desvenlafaxina), **gabapentina**, fezolinetanto e **terapia cognitivo-comportamental**, além do estilo de vida. Com insônia e falta de apetite: **sertralina**. {q-usprp2024-086,q-amrigs2024-044,q-amrigs2025-047,q-uspsp2-036,q-unicampdis2025-087,q-usp2026-113}
- **Com câncer de mama:** com **tamoxifeno**, evitam-se paroxetina e fluoxetina, que inibem a enzima (CYP2D6) que ativa o tamoxifeno: **venlafaxina ou gabapentina**. Com inibidor de aromatase (anastrozol): **desvenlafaxina**, com **promestrieno** vaginal para o sintoma local. {q-didepm-058,q-scmsp2026-070}` },
      ],
    },
    {
      id: "genitourinaria", titulo: "Síndrome geniturinária da menopausa",
      introducao: `[[Sem estrogênio, o epitélio vaginal afina e perde glicogênio; os lactobacilos somem, o pH sobe acima de 5 e aparecem células parabasais: secura, ardor, dispareunia, urgência e infecção urinária.|q-usp2024-102,q-usprp2026-067,q-einstein2026-056]] [[O estrogênio vaginal em dose baixa trata a causa sem efeito sistêmico relevante: não precisa de progestagênio nem de vigilância do endométrio, e é seguro mesmo em idosas.|q-amrigs2022-054,q-einstein2026-056,q-uspsp5-028,q-fmabc2026-074]]`,
      fragmentos: [
        { id: "gen-tratamento", titulo: "Estrogênio vaginal e alternativas", conferir: true, diretrizes: ["nams-2022"],
          questoes: ["q-unifesp2026-042","q-usp2024-102","q-usprp2026-067","q-amrigs2022-054","q-unifesp2023-048-ia","q-unesp2023-039","q-uspsp5-028","q-fmabc2026-074","q-einstein2026-056"],
          prosa: `[[Após câncer de mama, começa-se por hidratante e lubrificante; o estrogênio vaginal em dose baixa fica para quem não melhora, combinado com o oncologista.|q-unifesp2023-048-ia]] [[Mesmo com contraindicação à terapia sistêmica (tabagismo, hipertensão, mãe com câncer de mama), o estrogênio vaginal pode ser usado.|q-unesp2023-039]]`,
          texto: `- **O que é:** sem estrogênio, o epitélio da vagina e da uretra afina, perde glicogênio e lactobacilos, e o **pH sobe** (> 5, com **células parabasais**). Daí secura, ardor, **dispareunia** e sintomas urinários. {q-usp2024-102,q-fmabc2026-074}
- **Tratamento local:** **estrogênio vaginal em baixa dose** (estradiol, **estriol**, creme). Age no local, com absorção mínima, por isso **não precisa de progestina** nem de vigilância endometrial de rotina (sangramento se investiga), e pode ser usado mesmo com contraindicação à TH sistêmica (tabagista hipertensa) e aos 74 anos. {q-unifesp2026-042,q-usprp2026-067,q-uspsp5-028,q-amrigs2022-054,q-einstein2026-056,q-unesp2023-039}
- **Depois de câncer de mama** (ou carcinoma in situ): **hidratante e lubrificante** primeiro; o estrogênio vaginal fica para quem não melhora, combinado com o oncologista. {q-unifesp2023-048-ia}` },
      ],
    },
    {
      id: "pos-menopausa", titulo: "Sangramento pós-menopausa e osteoporose",
      introducao: `[[Sangramento depois da menopausa é câncer de endométrio até prova em contrário, embora a causa mais comum seja a atrofia: o ultrassom transvaginal separa os dois pelo eco endometrial — até 4 mm, a chance de câncer é muito baixa; acima, biópsia.|q-adap23-044,q-unifesp2023-044,q-unicampdis2022-043,q-unifesp2022-023,q-famerp2024-044]]

[[A queda do estrogênio acelera a reabsorção óssea; na osteoporose da pós-menopausa, bisfosfonato com cálcio, vitamina D, exercício com carga e prevenção de quedas.|q-adap23-048]] O detalhe do sangramento com endométrio espesso está em **Câncer de endométrio**.`,
      fragmentos: [
        { id: "pos-sangramento", titulo: "Sangramento pós-menopausa",
          questoes: ["q-adap23-044","q-unifesp2022-023","q-unifesp2023-044","q-famerp2024-044","q-unicampdis2022-043"],
          texto: `- **Sangramento após a menopausa é câncer de endométrio até prova em contrário**, embora a causa mais comum seja a **atrofia endometrial**. O ultrassom transvaginal separa as duas: eco **≤ 4 mm** = atrofia, baixo risco (3 mm após sangramento único: **observar**); eco espesso (15 mm) = **biópsia** (cureta de Novak). Assintomática com 4 mm: **rotina**. {q-unicampdis2022-043,q-adap23-044,q-unifesp2023-044,q-famerp2024-044}
- **Tamoxifeno engrossa o endométrio e dá pólipos:** eco de 9 mm em usuária = **histeroscopia com biópsia**. {q-unifesp2022-023}` },
        { id: "pos-osso", titulo: "Osteoporose",
          questoes: ["q-adap23-048"],
          texto: `- **Osteoporose:** sem estrogênio, a reabsorção óssea acelera nos primeiros anos da menopausa. A densitometria com **T-score ≤ −2,5** (ou fratura por fragilidade) confirma (osteoporose aos 58): **alendronato** (bisfosfonato, 1ª linha), **cálcio e vitamina D** e exercício. {q-adap23-048}` },
      ],
    },
    {
      id: "armadilhas", titulo: "Armadilhas e divergências entre provas",
      introducao: `Aqui ficam as respostas que mudam de banca para banca ou que contrariam a diretriz atual. Em cada item, primeiro a regra que se deve aprender; depois, o que a prova cobrou. O gabarito nunca é alterado para caber no resumo.`,
      fragmentos: [
        { id: "arm-divergencias", titulo: "A regra e o que a prova cobrou", conferir: true,
          questoes: ["q-einstein2027-056","q-sirio2022-077","q-tp20231-098"],
          texto: `- Não se pesquisa trombofilia antes da TH sem história pessoal; a banca incluiu **trombofilias** na investigação. {q-einstein2027-056}
- Depois dos 60 anos ou de 10 anos de menopausa, a TH sistêmica **não se inicia** em geral, mas a decisão é individual; a banca tratou como regra fixa. {q-sirio2022-077}
- Obesidade **favorece** a via transdérmica, mas não a obriga; a prova pediu **"desde que transdérmica"**. {q-tp20231-098}` },
      ],
    },
  ],
});
