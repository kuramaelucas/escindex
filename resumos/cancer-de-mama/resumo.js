/* resumos/cancer-de-mama/resumo.js — resumo adaptativo de câncer de mama: risco, genética e prevenção,
   rastreamento (Ministério da Saúde × FEBRASGO/SBM) e métodos de imagem, BI-RADS e investigação (nódulo
   palpável, calcificações, biópsia), patologia, subtipos e tratamento. Molde e regras: resumos/LEIA-ME.md.
   Conferência: npm run resumo -- cancer-de-mama */
(window.EscResumos = window.EscResumos || { lista: [], registrar(r){ this.lista.push(r); } }).registrar({
  id: "cancer-de-mama",
  titulo: "Câncer de mama",
  assunto: "ass-camama",
  criadoEm: "2026-11-19",
  fontes: [
    { id: "ms-nt-626-2025", texto: "Ministério da Saúde — Nota Técnica nº 626/2025: rastreamento mamográfico no SUS de 50 a 74 anos, bienal; 40 a 49 anos sob demanda (set. 2025)", lidoEm: "2026-12-17" },
    { id: "inca-mama", texto: "INCA/Ministério da Saúde — Diretrizes para a Detecção Precoce do Câncer de Mama no Brasil (2015) e atualizações do rastreamento no SUS", lidoEm: null },
    { id: "febrasgo-mama", texto: "CBR/SBM/FEBRASGO — Recomendações para o rastreamento do câncer de mama (2023)", lidoEm: null },
    { id: "acr-birads", texto: "American College of Radiology — BI-RADS Atlas, 5ª edição", lidoEm: null },
    { id: "nccn", texto: "NCCN Guidelines — Breast Cancer (versão vigente; exige login)", lidoEm: null },
  ],
  foraDoEscopo: [
    { motivo: "Anuladas ou desatualizada sem reposição", questoes: ["q-unifesp2024-047","q-amrigs2020-055","q-tp20202-081"] },
    { motivo: "Afirmação sobre câncer de endométrio: fica no resumo de câncer de endométrio", questoes: ["q-sirio2021-076"] },
  ],
  doencas: [
    {
      id: "risco", titulo: "Risco, genética e exame das mamas",
      introducao: `[[O câncer de mama da maioria das mulheres é hormônio-dependente: quanto mais tempo o epitélio fica exposto a estrogênio sem a pausa de uma gestação, maior o risco — menarca precoce, menopausa tardia, nuliparidade, primeira gestação tardia, obesidade na pós-menopausa e terapia hormonal com estrogênio e progestagênio.|q-famema2025-051,q-fmabc2022-061,q-sessp2024-067]] Atividade física, peso saudável, menos álcool e amamentar são a prevenção primária.

[[Cerca de 5 a 10% vêm de mutação herdada; BRCA1 e BRCA2 são autossômicos dominantes de alta penetrância e levam também a câncer de ovário, por isso câncer de ovário em parente de primeiro grau pesa tanto.|q-sirio2022-066,q-fmabc2024-070,q-unesp2026-035]] [[Na portadora, o rastreio começa aos 25–30 anos com ressonância e mamografia anuais, e se discute mastectomia e salpingo-ooforectomia redutoras de risco.|q-adap21-010,q-fmabc2021-043,q-einstein2027-046]]

Veja também: **Climatério** (terapia hormonal e risco), **Câncer de endométrio** (tamoxifeno), **Ciclo menstrual**.`,
      fragmentos: [
        { id: "ris-fatores", titulo: "Fatores de risco, alto risco e exame clínico", conferir: true, diretrizes: ["febrasgo-mama"],
          questoes: ["q-famema2025-051","q-sessp2024-067","q-fmabc2024-070","q-fmabc2022-061","q-sirio2022-066","q-unesp2026-035","q-fmabc2021-043","q-adap21-010","q-tp20212-093","q-einstein2027-046","q-sirio2024-079","q-usp2024-113","q-adap21-062"],
          prosa: `[[A palpação se faz com a mulher deitada e o braço acima da cabeça, que espalha o tecido sobre o tórax.|q-usp2024-113]] [[Os ductos levam o leite dos alvéolos ao seio lactífero.|q-sirio2024-079]] [[Mastalgia cíclica, bilateral, com exame normal é hormonal e benigna: tranquilizar, sutiã firme e analgésico.|q-adap21-062]]`,
          texto: `- **Os fatores de risco são, em sua maioria, exposição ao estrogênio sem pausa:** menarca precoce, menopausa tardia, **nuliparidade** (sem a pausa da gestação e da lactação), obesidade na pós-menopausa (a gordura produz estrogênio) e **terapia hormonal estroprogestativa**. Por isso a prevenção primária possível é **atividade física e peso saudável**. {q-famema2025-051,q-fmabc2022-061,q-sessp2024-067}
- **Risco genético:** o BRCA1 e o BRCA2 são **autossômicos dominantes**, de alta penetrância, e somam câncer de mama e de **ovário**. Por isso câncer de ovário em parente de 1º grau é o fator mais forte depois dos 40. Pedem **teste genético** os casos precoces ou múltiplos na família (mãe aos 45 e tia aos 50), câncer de ovário e **câncer de mama em homem** (pai aos 40). {q-sirio2022-066,q-fmabc2024-070,q-unesp2026-035,q-tp20212-093}
- **Alto risco muda o rastreio:** portadoras e mulheres de alto risco fazem **ressonância e mamografia anuais**, a partir dos 30 anos (ou já, se passaram dessa idade); com mutação BRCA1 e prole completa, a **mastectomia e a ooforectomia redutoras de risco** são opção. {q-adap21-010,q-einstein2027-046,q-fmabc2021-043}
- **Exame clínico e anatomia:** a palpação se faz em **decúbito dorsal com o braço elevado**, que espalha a mama sobre o tórax; os ductos levam o leite dos **alvéolos ao seio lactífero**. Mastalgia cíclica com exame normal é hormonal: **tranquilizar**. {q-usp2024-113,q-sirio2024-079,q-adap21-062}` },
      ],
    },
    {
      id: "rastreio", titulo: "Rastreamento",
      introducao: `[[O rastreamento quer reduzir a mortalidade achando o câncer antes de palpável; mas todo rastreio traz falso-positivos, biópsias e sobrediagnóstico, e o ganho depende da idade: a partir dos 50 anos o benefício é maior que o dano.|q-iamspe2022-070,q-tp20261-006,q-amrigs2022-050]]

[[O Ministério da Saúde rastreia a mulher de risco habitual com mamografia a cada 2 anos dos **50 aos 74 anos** (Nota Técnica 626/2025; até setembro de 2025 eram 50 a 69); entre 40 e 49 a mamografia é **garantida a pedido**, em decisão compartilhada, sem convocação ativa; depois dos 74, decide-se pelas doenças associadas e pela expectativa de vida. A FEBRASGO, a SBM e o CBR recomendam mamografia anual dos 40 aos 74 anos.|q-sirio2026-068,q-sirio2021-096,q-iamspe2025-046,q-iamspe2026-046,q-usprp2021-010,q-scmsp2021-062,q-iamspe2022-055,q-famema2023-049]] São duas recomendações válidas, e a prova diz de qual fala.`,
      fragmentos: [
        { id: "ras-quem", titulo: "Quem e quando rastrear", conferir: true, diretrizes: ["inca-mama","febrasgo-mama"],
          questoes: ["q-scmsp2021-062","q-iamspe2022-055","q-famema2023-049","q-iamspe2025-046","q-iamspe2026-046","q-sirio2026-068","q-sirio2021-096","q-usprp2021-010","q-amrigs2022-050","q-iamspe2022-070","q-tp20261-006","q-usp2026-085","q-uspsp2-118","q-sessp2026-093","q-scmsp2026-086","q-unicampdis2024-100","q-unicampdis2022-044"],
          casos: ["q-unicampdis2024-100"],
          prosa: `[[Ultrassom não é método de rastreio na mulher assintomática.|q-uspsp2-118]] [[Homem trans que não fez mastectomia segue o rastreio da mulher.|q-sessp2026-093]] [[Depois de tratar um câncer, a mamografia passa a ser anual.|q-unicampdis2022-044]]

[[**Provas anteriores a setembro de 2025** usam a faixa antiga do MS, **50 a 69 anos**: a resposta segue a data da prova, e a regra atual é 50 a 74.|q-sirio2021-096,q-usprp2021-010,q-scmsp2021-062]]`,
          texto: `- **Por que rastrear e o custo disso:** a meta é **reduzir a mortalidade**, encontrando o câncer antes de dar sintoma. Mas **nenhuma intervenção tem risco zero**: falso-positivo, biópsias e sobrediagnóstico pesam mais onde o câncer é raro (mulheres jovens). {q-tp20261-006,q-iamspe2022-070}
- **As diretrizes divergem na faixa de 40 a 49 anos:** o **MS** recomenda **50 a 74 anos, a cada 2 anos** (desde setembro de 2025; antes, 50 a 69); dos 40 aos 49, **mamografia a pedido**, em decisão compartilhada (uma prova de 2021 respondeu "não indicado" pelo SUS). **FEBRASGO/SBM** recomendam **anual a partir dos 40**. {q-sirio2026-068,q-sirio2021-096,q-iamspe2025-046,q-iamspe2026-046,q-amrigs2022-050,q-usprp2021-010,q-scmsp2021-062,q-iamspe2022-055,q-famema2023-049}
- **Cada resultado segue a rotina:** BI-RADS 1 ou mamografia normal = **manter o intervalo** (pelo MS, 2 anos). Aos 67 anos com exames de colo normais, rastreia-se **só a mama**. Depois de um câncer tratado, a mamografia passa a ser **anual**. {q-scmsp2026-086,q-unicampdis2024-100,q-usp2026-085,q-unicampdis2022-044}
- **Quem entra e o que não serve:** o homem trans sem mastectomia segue o rastreio da mulher (aos 51 anos: **mamografia**). O **ultrassom não é rastreio** da mulher assintomática (aos 38 anos: sem ultrassom). {q-sessp2026-093,q-uspsp2-118}` },
        { id: "ras-metodos", titulo: "Mamografia, ultrassom e ressonância",
          questoes: ["q-iamspe2023-051","q-sessp2023-050","q-sirio2023-081","q-fmabc2023-076","q-einstein2022-069"],
          prosa: `[[A mamografia é a única que reduz mortalidade no rastreio e a melhor para microcalcificações; a mama densa esconde lesões, e o ultrassom complementa. A ressonância é a mais sensível e fica para o alto risco.|q-iamspe2023-051,q-sessp2023-050,q-sirio2023-081,q-fmabc2023-076]] [[Linfonodo axilar ipsilateral à vacina recente pode ser reacional, mas a investigação de suspeita segue.|q-einstein2022-069]]`,
          texto: `- **Cada exame tem seu papel:** a **mamografia** é a única que reduziu mortalidade no rastreio e a melhor para **microcalcificações** (melhor que a ressonância), mas a sensibilidade **depende da densidade**: a mama densa esconde a lesão, e o **ultrassom complementa**. A **ressonância** é a mais sensível e fica para o alto risco. {q-iamspe2023-051,q-sirio2023-081,q-sessp2023-050,q-fmabc2023-076}
- **Linfonodo axilar do lado de uma vacina recente** pode ser reacional, mas a suspeita **se investiga** do mesmo jeito. {q-einstein2022-069}` },
      ],
    },
    {
      id: "investigacao", titulo: "BI-RADS e investigação",
      introducao: `[[O BI-RADS traduz o laudo em conduta: 0 é inconclusivo (precisa de imagem adicional: compressão, ampliação, ultrassom); 1 e 2 são negativo e benigno (rotina); 3 é provavelmente benigno, com menos de 2% de malignidade (controle em 6 meses); 4 é suspeito e 5 é altamente suspeito, com 95% ou mais (biópsia); 6 é câncer já comprovado.|q-adap22-027,q-sessp2025-066,q-famerp2024-043,q-adap24-098]]

[[Microcalcificações finas, pleomórficas, agrupadas ou segmentares são o sinal do carcinoma ductal in situ: amplia-se na mamografia e se biopsia a vácuo (mamotomia) guiada por estereotaxia, porque o ultrassom não as vê.|q-unifesp2023-046,q-unifesp2025-068,q-adap23-046,q-unifesp2022-027,q-uspsp2-030,q-uspsp3-068,q-einstein2026-046]] [[Nódulo suspeito se biopsia por agulha grossa (core) guiada por ultrassom: dá histologia e receptores.|q-uspsp1-080,q-unesp2023-036,q-scmsp2023-065]]`,
      fragmentos: [
        { id: "inv-birads", titulo: "Categorias e imagem adicional", conferir: true, diretrizes: ["acr-birads"],
          figuras: [{ arquivo: "figuras/birads.svg", legenda: "Esquema autoral: categorias BI-RADS e a conduta de cada uma." }],
          questoes: ["q-adap22-027","q-unifesp2023-046","q-unifesp2025-068","q-usprp2024-089","q-usprp2025-051","q-sessp2025-066","q-usprp2021-062","q-adap24-098","q-sessp2026-080","q-famerp2024-043","q-sirio2025-065"],
          casos: ["q-usprp2024-089","q-usprp2021-062"],
          prosa: `[[Calcificação grosseira "em pipoca" é fibroadenoma calcificado, benigno.|q-sessp2026-080]]`,
          texto: `- **BI-RADS é uma escala de probabilidade, e cada número tem uma conduta.** **0** = exame incompleto, falta imagem (**incidências complementares, compressão localizada, ampliação** para calcificações, **ultrassom**, comparar com exames antigos); só depois se fala em risco. **1** negativo e **2** benigno (ex. calcificação grosseira "em pipoca" do fibroadenoma) = **rotina**. **3** provavelmente benigno (< 2%) = **controle em 6 meses**. **4** suspeito (A, B, C, de 2 a 95%) e **5** altamente suspeito (**≥ 95%**) = **biópsia**. **6** = câncer já comprovado. {q-adap22-027,q-usprp2024-089,q-unifesp2023-046,q-unifesp2025-068,q-usprp2025-051,q-sirio2025-065,q-sessp2026-080,q-sessp2025-066,q-usprp2021-062,q-adap24-098,q-famerp2024-043}` },
        { id: "inv-biopsia", titulo: "Calcificações e biópsia", conferir: true, diretrizes: ["acr-birads"],
          questoes: ["q-adap23-046","q-unifesp2022-027","q-amrigs2024-043","q-uspsp2-030","q-uspsp3-068","q-einstein2026-046","q-fmabc2025-068","q-tp20241-093","q-uspsp1-080","q-famema2023-048","q-tp20251-096","q-tp20252-117","q-usprp2024-088"],
          casos: ["q-uspsp3-068","q-einstein2026-046"],
          texto: `- **O método da biópsia é o exame que vê a lesão:** **calcificação** só aparece na mamografia, então se biopsia por **estereotaxia com vácuo (mamotomia)** e se marca o local (pleomórficas, segmentares, BI-RADS 4C; provável **carcinoma ductal in situ**), em **centro de referência**. **Nódulo** aparece no ultrassom: **core biopsy guiada por ultrassom** (BI-RADS 4 ou 5, espiculado). Uma banca disse que a **incisional** dá a melhor amostra. {q-unifesp2022-027,q-uspsp2-030,q-uspsp3-068,q-adap23-046,q-einstein2026-046,q-amrigs2024-043,q-fmabc2025-068,q-tp20241-093,q-uspsp1-080,q-tp20251-096,q-tp20252-117,q-famema2023-048}
- **Lesão de alto risco na agulha pede cirurgia:** a **hiperplasia ductal atípica** subestima carcinoma em 10 a 30%, então se faz a **excisão cirúrgica** da área, mesmo que as calcificações tenham saído na biópsia. {q-usprp2024-088}` },
        { id: "inv-nodulo", titulo: "Nódulo palpável, Paget e gestante", conferir: true, diretrizes: ["inca-mama"],
          questoes: ["q-scmsp2023-065","q-unesp2023-036","q-tp20222-081","q-tp20231-081","q-tp20232-081","q-tp20241-081","q-einstein2022-057","q-unicamp2023-061","q-usprp2026-029","q-fmabc2026-077","q-tp20261-063","q-adap25-068","q-usp2026-101"],
          prosa: `[[O exame de imagem do nódulo palpável depende da idade: abaixo de 30–35 anos, ultrassom primeiro (mama densa); acima, mamografia; o nódulo suspeito vai à biópsia mesmo com imagem tranquila.|q-tp20232-081,q-tp20241-081,q-tp20222-081,q-tp20231-081,q-einstein2022-057,q-unicamp2023-061,q-fmabc2026-077]] [[Fibroadenoma típico na adolescente (oval, regular, homogêneo) se acompanha.|q-tp20241-081]] [[Nódulo duro, irregular, com retração de pele é carcinoma ductal invasivo até prova em contrário.|q-tp20261-063,q-usprp2026-029]] [[Eczema do mamilo que não cede é doença de Paget: biópsia e imagem das mamas, porque costuma esconder um carcinoma.|q-adap25-068]] [[Na gestante, o ultrassom é o primeiro exame do nódulo (a mama da gravidez é densa), mas a mamografia com proteção abdominal é segura e a investigação nunca se adia: o câncer na gestação é achado tarde porque o nódulo é atribuído às mudanças da mama.|q-usp2026-101]]`,
          texto: `- **A idade escolhe o exame do nódulo palpável:** abaixo de 30–35 anos a mama é densa, então **ultrassom primeiro** (30 anos, nódulo fibroelástico móvel). Acima disso, **mamografia** (40 anos, nódulo endurecido irregular; também quando a punção não tira líquido ou há linfonodo palpável). {q-tp20232-081,q-tp20222-081,q-tp20231-081,q-einstein2022-057,q-unicamp2023-061}
- **Clínica e imagem precisam concordar:** fibroadenoma típico na adolescente (17 anos) = **seguimento**. Qualquer achado suspeito vai à **biópsia guiada**, mesmo em mulher jovem: sólido com sombra acústica aos 34, nódulo de limites difíceis, BI-RADS 4 aos 32. Com nódulo e linfonodo suspeitos, encaminhar ao **mastologista com prioridade**. {q-tp20241-081,q-scmsp2023-065,q-unesp2023-036,q-fmabc2026-077,q-usprp2026-029}
- **Sinais de câncer ao exame:** nódulo **duro, irregular, com retração de pele** = **carcinoma ductal invasivo** até prova em contrário. Eczema do mamilo que não cede = **doença de Paget**, que costuma esconder um carcinoma: **biópsia**, mamografia e ultrassom. {q-tp20261-063,q-adap25-068}
- **Gestante:** o nódulo costuma ser atribuído às mudanças da mama, e o diagnóstico atrasa. O ultrassom é o 1º exame, mas a **mamografia com proteção abdominal** é segura: **prosseguir sem adiar**. {q-usp2026-101}` },
      ],
    },
    {
      id: "tratamento", titulo: "Patologia, subtipos e tratamento",
      introducao: `[[O carcinoma in situ fica dentro do ducto; a ruptura da membrana basal define a invasão, que abre caminho aos vasos.|q-tp20232-100,q-tp20261-078,q-iamspe2021-054]] [[Os subtipos moleculares guiam o tratamento: luminal A (receptores hormonais altos, Ki-67 baixo) responde a hormônio; luminal B tem Ki-67 alto; o HER2 positivo recebe anti-HER2; o triplo negativo, só quimioterapia, e tem o pior prognóstico.|q-unesp2025-033,q-sessp2022-068,q-uspsp5-035,q-einstein2025-056]]

[[O tratamento local é cirurgia conservadora com radioterapia (equivalente à mastectomia) e avaliação da axila pelo linfonodo sentinela quando a axila é clinicamente negativa; tumor localmente avançado, triplo negativo ou HER2 positivo começam pela quimioterapia neoadjuvante.|q-didepm-033,q-unesp2026-037,q-sirio2025-033,q-einstein2021-036,q-usp2022-085,q-einstein2024-052]] [[A hormonioterapia muda com a menopausa: tamoxifeno na pré-menopausa (o ovário ainda produz estrogênio) e inibidor de aromatase na pós-menopausa.|q-unesp2022-030,q-adap21-069]]`,
      fragmentos: [
        { id: "tra-patologia", titulo: "In situ, invasão, subtipos e prognóstico",
          questoes: ["q-iamspe2021-054","q-tp20232-100","q-tp20261-078","q-tp20241-100","q-unesp2025-033","q-sessp2022-068","q-uspsp5-035"],
          casos: ["q-tp20232-100"],
          prosa: `| Subtipo | Receptores hormonais | HER2 | Ki-67 | Prognóstico | Tratamento sistêmico |
|---|---|---|---|---|---|
| Luminal A | positivos, altos | negativo | baixo | o melhor | hormonioterapia |
| Luminal B | positivos | negativo ou positivo | alto | intermediário | hormonioterapia + quimioterapia (+ anti-HER2 se HER2+) |
| HER2 superexpresso | negativos | positivo | alto | agressivo, melhora com o alvo | quimioterapia + trastuzumabe |
| Triplo negativo | negativos | negativo | alto | o pior (ligado ao BRCA1) | só quimioterapia |`,
          texto: `- **O que separa in situ de invasor é a membrana basal:** malignidade invasiva é a **ruptura da membrana basal** (na biópsia, **mitoses frequentes** e atipia). O **CDIS** ainda não rompeu, e o de **grau 3** é o de maior chance de evoluir para invasivo. {q-tp20232-100,q-tp20261-078,q-tp20241-100,q-iamspe2021-054}
- **Subtipos moleculares, do melhor para o pior prognóstico:** **luminal A** (receptores hormonais altos, **Ki-67 baixo**: cresce devagar e responde a hormônio); luminal B (receptores positivos com Ki-67 alto ou HER2+); **HER2** superexpresso (agressivo, mas tem alvo); **triplo negativo** (sem receptores nem HER2: **pior prognóstico** e só quimioterapia). Ki-67 elevado indica **alto risco de recidiva**. {q-unesp2025-033,q-sessp2022-068,q-uspsp5-035}` },
        { id: "tra-conduta", titulo: "Cirurgia, axila e terapia sistêmica", conferir: true, diretrizes: ["nccn"],
          questoes: ["q-scmsp2026-080","q-didepm-033","q-unesp2026-037","q-sirio2025-033","q-einstein2021-036","q-usprp2021-069","q-adap21-069","q-unesp2022-030","q-einstein2024-052","q-einstein2025-056","q-usp2022-085","q-scmsp2025-074","q-usp2025-007","q-unicampdis2024-047"],
          casos: ["q-usp2022-085"],
          prosa: `[[Na gestante, a quimioterapia é possível no segundo e terceiro trimestres, mas perto do termo se antecipa o parto e se trata no puerpério.|q-scmsp2025-074]] [[Fogachos com inibidor de aromatase se tratam sem hormônio: gabapentina ou antidepressivo.|q-usp2025-007]] [[Derrame pleural anos depois é metástase até prova em contrário.|q-unicampdis2024-047]]`,
          texto: `- **Local: tirar o tumor e tratar o que fica.** **Cirurgia conservadora** (setorectomia) sempre com **radioterapia** depois, que trata a mama restante (vale para CDIS de 1 cm, tumor inicial e T2N0). Axila clinicamente negativa: **linfonodo sentinela**, que evita o esvaziamento. Um novo tumor na outra mama recebe o mesmo tratamento. {q-scmsp2026-080,q-didepm-033,q-unesp2026-037,q-sirio2025-033,q-einstein2021-036,q-usprp2021-069}
- **Sistêmico: pelo subtipo.** Receptor positivo recebe **hormonioterapia**: **tamoxifeno** na pré-menopausa (44 anos), porque o ovário ainda produz estrogênio, e **inibidor de aromatase** na pós-menopausa. HER2+ recebe **anti-HER2** com quimio (tumor de 2 cm ou mais costuma começar pela neoadjuvância; a banca operou primeiro). Triplo negativo recebe **quimioterapia neoadjuvante**. Doença localmente avançada (axila e supraclavicular comprometidas) recebe **quimioterapia primária**. {q-unesp2022-030,q-adap21-069,q-einstein2025-056,q-einstein2024-052,q-usp2022-085}
- **Situações especiais:** na gestante, a quimio é possível no 2º e 3º trimestres; perto do termo (mastectomia com 34 semanas), **antecipar o parto e fazer a quimio no puerpério**. Fogachos com inibidor de aromatase: **sem hormônio** (**gabapentina** ou antidepressivo). Derrame pleural anos depois = **metástase** até prova em contrário. {q-scmsp2025-074,q-usp2025-007,q-unicampdis2024-047}` },
      ],
    },
    {
      id: "benignas", titulo: "Doenças benignas: dor, nódulo, secreção e mastite",
      introducao: `[[A maior parte das queixas mamárias da mulher jovem é benigna, e o trabalho do médico é **separar o que precisa de investigação sem medicalizar o resto**. A mama responde aos hormônios do ciclo: na fase lútea o estroma retém água e os ductos proliferam, por isso a dor e o "nódulo" que pioram antes da menstruação e somem depois.|q-usp2023-021,q-unesp2021-032]] Antes dos 30–35 anos, o exame de imagem do nódulo é a **ultrassonografia** (a mama densa esconde lesões na mamografia); a mamografia de rastreamento segue a idade, não a queixa benigna.`,
      fragmentos: [
        { id: "ben-mastalgia", titulo: "Mastalgia", conferir: true,
          questoes: ["q-usp2023-021","q-unesp2021-032","q-usprp2023-033","q-usp2025-024"],
          prosa: `[[A **mastalgia cíclica** (bilateral, difusa, pior na fase lútea) com exame normal pede **orientação, tranquilização e sutiã adequado**; câncer quase nunca se apresenta como dor. Se incomoda, **anti-inflamatório tópico ou oral**. Mesmo a dor localizada com história familiar, exame normal e padrão cíclico se conduz assim.|q-usp2023-021,q-unesp2021-032,q-usprp2023-033]] [[Só a mastalgia **grave e refratária** recebe droga hormonal: **tamoxifeno em dose baixa** é a de maior eficácia (danazol e bromocriptina têm mais efeitos adversos).|q-usp2025-024]]`,
          texto: `- Mastalgia cíclica, exame normal: **tranquilizar**, sutiã, AINE tópico. {q-unesp2021-032,q-usprp2023-033}
- Nodularidade pré-menstrual: **seguimento clínico**. {q-usp2023-021}
- Grave e refratária: **tamoxifeno em dose baixa**. {q-usp2025-024}` },
        { id: "ben-nodulo", titulo: "Fibroadenoma, cisto e galactocele", conferir: true,
          questoes: ["q-amrigs2025-041","q-tp20252-071","q-tp20261-099","q-uspsp1-078","q-sirio2021-062","q-fmabc2023-078","q-unicampdis2023-046","q-sirio2026-074"],
          prosa: `[[O **fibroadenoma** é o nódulo da jovem: **móvel, fibroelástico, indolor, de limites regulares**; no ultrassom, **oval, paralelo à pele, circunscrito, com até 3 lobulações** e ecotextura homogênea (BI-RADS 3). Abaixo dos 35 anos, com clínica e imagem concordantes, **seguimento clínico e ultrassonográfico** (semestral no primeiro ano); biópsia se crescer, se a imagem for discordante ou se a mulher quiser retirar.|q-amrigs2025-041,q-tp20261-099,q-uspsp1-078,q-sirio2021-062]] [[A jovem com nódulo e uma tia com câncer de mama: **ultrassonografia e acompanhamento na atenção básica**; caso isolado de segundo grau aos 52 anos não a torna de alto risco.|q-tp20252-071]] [[O **cisto simples** é **anecoico, de parede fina e com reforço acústico posterior** (BI-RADS 2): não precisa de punção, salvo se doer. Na puérpera, nódulo **amolecido, indolor, cístico**, sem sinais inflamatórios, é **galactocele**: **controle clínico**.|q-fmabc2023-078,q-unicampdis2023-046,q-sirio2026-074]]`,
          texto: `- Fibroadenoma: móvel, fibroelástico, oval, **até 3 lobulações** → **seguimento**. {q-amrigs2025-041,q-tp20261-099,q-uspsp1-078,q-sirio2021-062}
- Jovem com nódulo: **ultrassom** e seguimento na UBS. {q-tp20252-071}
- Anecoico, parede fina, reforço posterior: **cisto simples**. {q-fmabc2023-078,q-unicampdis2023-046}
- Puérpera com nódulo cístico indolor: **galactocele**, controle clínico. {q-sirio2026-074}` },
        { id: "ben-descarga", titulo: "Descarga papilar", conferir: true,
          questoes: ["q-unesp2026-038","q-unicampdis2025-033","q-usprp2022-059"],
          prosa: `[[A descarga que preocupa é **espontânea, unilateral, de um ducto, serosa ou sanguinolenta**: a causa mais comum é o **papiloma intraductal**, que se vê no ultrassom como lesão dentro de ducto dilatado e se trata com **exérese do ducto** (o carcinoma é a exceção que a exérese afasta).|q-unesp2026-038,q-unicampdis2025-033]] [[Secreção **bilateral, multiductal, escura ou esverdeada** na mulher na peri ou pós-menopausa é **ectasia ductal**: ductos dilatados com secreção espessa, benigna.|q-usprp2022-059]]`,
          texto: `- Unilateral, uniductal, sanguinolenta: **papiloma intraductal**. {q-unesp2026-038,q-unicampdis2025-033}
- Bilateral, multiductal, escura: **ectasia ductal**. {q-usprp2022-059}` },
        { id: "ben-mastite", titulo: "Mastites: periductal e da lactação", conferir: true,
          questoes: ["q-usprp2025-053","q-tp20222-095","q-famerp2023-047","q-usprp2027-015","q-unicampdis2025-086","q-tp20231-096","q-tp20241-041"],
          prosa: `[[Fora da lactação, inflamação **periareolar** com abscesso ou drenagem na **tabagista** é **mastite periductal**: o fumo lesa os ductos subareolares (metaplasia escamosa, obstrução, infecção por **anaeróbios e estafilococo**). Trata-se com **amoxicilina-clavulanato** por 7 a 14 dias e drenagem do abscesso; a **recidiva com fístula (doença de Zuska)** só se resolve com **parar de fumar e ressecar os ductos terminais**.|q-usprp2025-053,q-tp20222-095,q-famerp2023-047,q-usprp2027-015,q-unicampdis2025-086]] [[Na lactação, dor ao amamentar quase sempre é **pega errada**: **corrigir a técnica**. Prurido, ardor e descamação da aréola com dor em pontada é **candidíase**: antifúngico **na mãe e no bebê**.|q-tp20241-041,q-tp20231-096]]`,
          texto: `- Tabagista, periareolar, drenagem: **mastite periductal**. {q-usprp2025-053,q-tp20222-095}
- Antibiótico **5 a 7 dias, até 10 a 14** (amoxicilina-clavulanato). {q-famerp2023-047,q-usprp2027-015}
- Recidiva com fístula: **parar de fumar** e ressecar os ductos. {q-unicampdis2025-086}
- Dor ao amamentar: **técnica**; prurido e descamação: **candidíase**, tratar mãe e bebê. {q-tp20241-041,q-tp20231-096}` },
      ],
    },
    {
      id: "armadilhas", titulo: "Armadilhas e divergências entre provas",
      introducao: `Aqui ficam as respostas que mudam de banca para banca ou que contrariam a diretriz atual. Em cada item, primeiro a regra que se deve aprender; depois, o que a prova cobrou. O gabarito nunca é alterado para caber no resumo.`,
      fragmentos: [
        { id: "arm-divergencias", titulo: "A regra e o que a prova cobrou", conferir: true,
          questoes: ["q-famema2023-048","q-einstein2025-056","q-usprp2021-010"],
          texto: `- Para nódulo, a biópsia por agulha grossa é a primeira escolha; a banca disse que a **incisional** dá a melhor amostra. {q-famema2023-048}
- Tumor HER2 positivo de 2 cm ou mais costuma começar pela **neoadjuvância**; a prova operou primeiro. {q-einstein2025-056}
- Para o Ministério da Saúde, 40–49 anos é decisão compartilhada; a prova de 2021 respondeu **"não indicado"**, e a FEBRASGO indicaria. {q-usprp2021-010}` },
      ],
    },
  ],
});
