/* resumos/sangramentos-na-gestacao/resumo.js — resumo adaptativo de sangramentos na gestação e no parto:
   gravidez ectópica, placenta prévia, acretismo e vasa prévia, descolamento prematuro de placenta, rotura
   uterina e embolia amniótica, hemorragia pós-parto (dono do tema; o puerpério remete aqui) e tabela
   comparativa. Molde e regras: resumos/LEIA-ME.md. Conferência: npm run resumo -- sangramentos-na-gestacao */
(window.EscResumos = window.EscResumos || { lista: [], registrar(r){ this.lista.push(r); } }).registrar({
  id: "sangramentos-na-gestacao",
  titulo: "Sangramentos na gestação e hemorragia pós-parto",
  assunto: "ass-sangramentos",
  criadoEm: "2026-11-19",
  fontes: [
    { id: "oms-hpp", texto: "OMS/FIGO/ICM — Consolidated guidelines for the prevention, diagnosis and treatment of postpartum haemorrhage (2025), iris.who.int", lidoEm: "2026-11-19" },
    { id: "ms-alto-risco", texto: "Ministério da Saúde — Manual de Gestação de Alto Risco (2022)", lidoEm: null },
    { id: "rcog-placenta", texto: "RCOG — Placenta praevia and placenta accreta: diagnosis and management, Green-top Guideline nº 27a (2018)", lidoEm: null },
    { id: "acog-ectopica", texto: "ACOG — Practice Bulletin nº 193: Tubal ectopic pregnancy (2018)", lidoEm: null },
  ],
  foraDoEscopo: [],
  doencas: [
    {
      id: "ectopica", titulo: "Gravidez ectópica",
      introducao: `[[A gravidez ectópica implanta fora da cavidade, quase sempre na tuba lesada por infecção, cirurgia ou ectópica prévia; a tuba não distende e rompe, sangrando para o peritônio.|q-sessp2022-025,q-einstein2023-049,q-scmsp2022-052]] [[Atraso, dor e sangramento com beta-hCG positivo e útero vazio é ectópica até prova em contrário: acima da zona discriminatória (cerca de 1.500 a 3.500 mUI/mL), o saco intrauterino já deveria aparecer no transvaginal; abaixo, repete-se o hCG em 48 horas.|q-021,q-unesp2024-022,q-famerp2024-033,q-unicampdis2023-048,q-scmsp2026-030]]

[[Com instabilidade ou hemoperitônio, cirurgia imediata (laparotomia na paciente chocada); estável, laparoscopia com salpingectomia; e a ectópica pequena, íntegra, sem batimento e com hCG baixo e caindo pode receber metotrexato, que mata o trofoblasto em divisão.|q-usp2025-010,q-famema2022-048,q-scmsp2025-061,q-fmabc2021-055,q-tp20212-085,q-einstein2026-054]]

Veja também: **Pré-natal**, **Trabalho de parto e parto** (manejo ativo do terceiro período), **Puerpério** (o resto do pós-parto), **Hipertensão na gestação** (dono da pré-eclâmpsia, causa de descolamento).`,
      fragmentos: [
        { id: "ect-conduta", titulo: "Diagnóstico e tratamento", conferir: true, diretrizes: ["acog-ectopica"],
          questoes: ["q-021","q-scmsp2022-052","q-scmsp2025-061","q-scmsp2026-030","q-usp2022-095","q-usp2025-010","q-usprp2023-036","q-famema2022-048","q-sessp2022-025","q-tp20212-085","q-unesp2024-022","q-famerp2024-033","q-unicampdis2023-048","q-fmabc2021-055","q-einstein2023-049","q-einstein2026-054"],
          casos: ["q-usp2022-095","q-usp2025-010"],
          prosa: `[[O metotrexato se acompanha pelo hCG do dia 4 ao dia 7: queda menor que 15% pede nova dose.|q-einstein2026-054]] [[Dor pélvica com pouco líquido livre e hCG negativo (cisto roto) se observa.|q-usprp2023-036]]`,
          texto: `- **Onde a gravidez se implanta fora do útero:** quase sempre na **tuba** (sobretudo a ampola; depois o istmo e a porção intersticial/cornual). Mais raramente no ovário, no colo, na cicatriz de cesárea ou no abdome. O que lesa a tuba aumenta o risco: DIP, cirurgia tubária, ectópica prévia e gravidez com DIU. {q-scmsp2025-061,q-fmabc2021-055}
- **Diagnóstico = hCG + ultrassom:** em mulher com dor e anemia, o **β-hCG** vem antes da tomografia. hCG positivo com útero vazio e sem massa = **gravidez de localização indeterminada**: **hCG quantitativo** e repetir em 48 h (a gestação tópica dobra o hCG; acima da zona discriminatória, o saco já deveria aparecer). Endométrio vazio com dor ou imagem anexial pequena (hCG 1.086) = **ectópica íntegra**, repetir em 48 h. {q-scmsp2026-030,q-021,q-famerp2024-033,q-unesp2024-022,q-unicampdis2023-048,q-usp2022-095}
- **Três condutas, pela estabilidade e pelo tamanho:** **rota e instável** (dor, choque, muito líquido livre) = **cirurgia já, por laparotomia** (algumas bancas usam laparotomia com salpingectomia mesmo com embrião vivo). **Estável, mas massa grande, vascularizada ou recidiva** = **laparoscopia com salpingectomia**. **Estável, hCG baixo e massa pequena, sem batimento** = **metotrexato 50 mg/m²** (hCG 1.360 estável). {q-sessp2022-025,q-einstein2023-049,q-scmsp2022-052,q-usp2025-010,q-famema2022-048,q-tp20212-085}
- **Seguir o metotrexato pelo hCG:** queda **< 15% do 4º ao 7º dia** = **nova dose**. Dor com pouco líquido livre e **hCG negativo** (cisto roto) = **observação**. {q-einstein2026-054,q-usprp2023-036}` },
      ],
    },
    {
      id: "placenta", titulo: "Placenta prévia, acretismo e vasa prévia",
      introducao: `[[A placenta prévia implanta no segmento inferior: quando o colo apaga e dilata, o segmento se estira e a placenta descola — sangramento vermelho vivo, indolor, de repetição, com útero relaxado e feto bem.|q-scmsp2023-074,q-sessp2026-071,q-sirio2027-064,q-fmabc2026-067,q-unesp2022-024,q-famerp2024-037]] [[Cicatriz uterina (cesárea, miomectomia, curetagem), multiparidade, idade e tabagismo são os fatores de risco.|q-sirio2023-072,q-einstein2021-032]] [[Pela nomenclatura atual, placenta que cobre o orifício interno é prévia; a que fica a menos de 2 cm dele, baixa.|q-sirio2026-073,q-unicampdis2023-037]]

[[O toque vaginal pode arrancar a placenta: o diagnóstico é pelo ultrassom transvaginal, seguro.|q-udisc20262-088,q-uspsp3-050]] [[Sobre cicatriz de cesárea, a placenta prévia pode invadir o miométrio (acretismo; percreta quando chega à bexiga): a conduta é cesárea programada e histerectomia com a placenta no lugar, sem tentar descolá-la.|q-scmsp2021-076,q-amrigs2023-058,q-famerp2026-026,q-einstein2024-054]]`,
      fragmentos: [
        { id: "pla-conduta", titulo: "Diagnóstico e conduta", conferir: true, diretrizes: ["rcog-placenta","ms-alto-risco"],
          questoes: ["q-scmsp2021-076","q-scmsp2022-054","q-scmsp2023-074","q-unifesp2023-049","q-amrigs2023-058","q-famema2023-058","q-sessp2026-071","q-tp20202-098","q-unesp2022-024","q-famerp2024-037","q-unicampdis2023-037","q-udisc20262-088","q-uspsp3-050","q-sirio2023-072","q-sirio2026-073","q-sirio2027-064","q-fmabc2026-067","q-einstein2021-032","q-einstein2024-054","q-famerp2026-026"],
          casos: ["q-scmsp2022-054","q-unicampdis2023-037"],
          prosa: `[[Pré-termo e sangramento parado: internar, corticoide e cesárea programada perto de 36–37 semanas; sangramento grave: cesárea em qualquer idade.|q-unifesp2023-049,q-tp20202-098]] [[Na marginal ou lateral, com o trabalho de parto adiantado, romper a bolsa deixa a cabeça comprimir a placenta e pode permitir o parto vaginal.|q-famema2023-058]] [[Vasa prévia é vaso fetal na membrana sobre o colo: rompe com a bolsa, e quem sangra é o feto.|q-scmsp2022-054]]`,
          texto: `- **Placenta prévia:** implantada no **segmento inferior** após 28 semanas. Pela distância ao orifício interno: **centro-total** (cobre o orifício), **parcial**, **marginal** (chega à borda) e **baixa** (bordo a menos de 2 cm; ex. 1 cm). Os fatores de risco são cicatriz e lesão do endométrio (**cesárea prévia, miomectomia, curetagem**), além do **tabagismo**. {q-scmsp2023-074,q-sirio2026-073,q-unicampdis2023-037,q-sirio2023-072,q-einstein2021-032}
- **Quadro e primeira regra:** sangramento **vermelho, indolor, de repetição, com útero normal**. Na suspeita, **não tocar** (o dedo pode descolar a placenta) e fazer **ultrassom transvaginal**. {q-sessp2026-071,q-sirio2027-064,q-unesp2022-024,q-udisc20262-088,q-uspsp3-050,q-fmabc2026-067,q-famerp2024-037}
- **Conduta pelo sangramento e pela idade gestacional:** sangramento que parou no pré-termo = internar, **corticoide** e **cesárea programada após 36 semanas** (3 cesáreas com 33 semanas). Sangramento intenso = **reposição e cesárea** em qualquer idade (35 semanas). Na **marginal** com o trabalho adiantado, **romper a bolsa** deixa a cabeça comprimir a placenta e pode permitir parto vaginal. {q-unifesp2023-049,q-tp20202-098,q-famema2023-058}
- **Acretismo, pela profundidade da invasão:** **acreta** (adere ao miométrio), **increta** (invade o miométrio), **percreta** (atravessa e invade órgãos, como a bexiga: centro-total com percretismo). O risco é a prévia sobre cicatriz de cesárea. Conduta: **cesárea programada** (38 semanas com suspeita), incisão fora da placenta e **histerectomia com a placenta in situ** (arrancá-la sangra). {q-scmsp2021-076,q-einstein2024-054,q-amrigs2023-058,q-famerp2026-026}
- **Vasa prévia:** vaso **fetal** na membrana sobre o colo. Rompe com a bolsa (sangramento na amniotomia), e **quem sangra é o feto**. {q-scmsp2022-054}` },
      ],
    },
    {
      id: "descolamento", titulo: "Descolamento prematuro de placenta, rotura uterina e embolia",
      introducao: `[[No descolamento, um vaso da decídua sangra entre placenta e útero; o hematoma descola mais placenta, irrita o miométrio (hipertonia, dor) e corta a oxigenação fetal. O sangue é escuro e pode ficar retido, por isso o choque pode ser maior que o sangramento visível.|q-unesp2023-026,q-tp20232-089,q-tp20261-092,q-sirio2024-069,q-sirio2022-080,q-sirio2026-076]] [[A hipertensão (pré-eclâmpsia, crônica) é o principal fator de risco; também tabagismo, cocaína, trauma, descolamento prévio e idade.|q-amrigs2020-044,q-sessp2024-076,q-sirio2021-071,q-sessp2022-075]] [[O diagnóstico é clínico; não se espera ultrassom.|q-fmabc2025-078]]

[[Feto vivo: amniotomia (reduz a pressão e a passagem de tromboplastina) e cesárea, salvo parto iminente; feto morto com mãe estável: parto vaginal, porque a coagulopatia piora com a cirurgia.|q-tp20231-089,q-unesp2021-025,q-unesp2024-026,q-famema2023-059,q-unicampdis2024-105,q-uspsp1-090]] [[A coagulopatia de consumo (fibrinogênio baixo) se corrige com hemoderivados enquanto se resolve o parto.|q-adap23-049]]`,
      fragmentos: [
        { id: "des-dpp", titulo: "Descolamento prematuro de placenta", conferir: true, diretrizes: ["ms-alto-risco"],
          questoes: ["q-adap23-049","q-scmsp2026-062","q-usp2022-093","q-amrigs2020-044","q-unesp2023-026","q-famema2023-059","q-sessp2022-075","q-sessp2024-076","q-tp20212-088","q-tp20222-088","q-tp20231-089","q-tp20232-089","q-tp20241-087","q-tp20261-092","q-unesp2021-025","q-unesp2024-026","q-unicamp2022-051","q-unicampdis2024-105","q-uspsp1-090","q-uspsp5-042","q-sirio2024-069","q-sirio2026-076","q-sirio2021-071","q-sirio2022-080","q-fmabc2025-078","q-scmsp2025-029"],
          prosa: `[[Depois de trauma, mesmo sem achado no ultrassom, a gestante fica em observação com monitorização, porque o descolamento pode aparecer horas depois.|q-scmsp2025-029]]`,
          texto: `- **O que acontece:** a placenta normalmente inserida descola antes do parto, e o sangue fica entre ela e o útero. Por isso há **dor, útero hipertônico** e sangue **escuro**, às vezes pouco ou retido, com **BCF alterado ou ausente**. O diagnóstico é **clínico**: o ultrassom pode não mostrar e não deve atrasar a conduta. {q-tp20232-089,q-tp20261-092,q-scmsp2026-062,q-sirio2022-080,q-sirio2026-076,q-tp20241-087,q-sirio2024-069,q-fmabc2025-078}
- **O que lesa o vaso placentário causa:** a **hipertensão** é o fator mais ligado; também idade, **cocaína**, tabagismo (~**2,5×**) e trauma. Depois de trauma, mesmo com ultrassom normal, **observar e monitorar por 24 h**, porque o descolamento pode aparecer horas depois. {q-amrigs2020-044,q-sirio2021-071,q-sessp2024-076,q-sessp2022-075,q-scmsp2025-029}
- **Feto vivo: tirar rápido.** Faz-se **amniotomia** (reduz a pressão e a passagem de tromboplastina) e **cesárea**, salvo **parto vaginal iminente**; a amniotomia não pode atrasar a cesárea. Choque ou bradicardia = **cesárea imediata**. Coagulopatia (fibrinogênio 150) = cesárea **com hemoderivados**. {q-unesp2023-026,q-tp20222-088,q-usp2022-093,q-uspsp1-090,q-famema2023-059,q-tp20231-089,q-tp20212-088,q-unesp2021-025,q-unesp2024-026,q-uspsp5-042,q-adap23-049}
- **Feto morto:** prefere-se o **parto vaginal** se a mãe está estável; com instabilidade, **cesárea** (algumas bancas indicam cesárea direto). {q-unicamp2022-051,q-unicampdis2024-105}` },
        { id: "des-rotura", titulo: "Rotura uterina e embolia amniótica",
          questoes: ["q-scmsp2021-072","q-iamspe2021-061","q-iamspe2022-058","q-scmsp2026-075"],
          casos: ["q-scmsp2021-072"],
          prosa: `[[A rotura uterina acontece sobre cicatriz (cesárea, miomectomia) ou útero muito estimulado: dor súbita, parada das contrações, apresentação que sobe, choque e sofrimento fetal; dor no ombro pelo sangue sob o diafragma (sinal de Laffont).|q-iamspe2021-061,q-iamspe2022-058,q-scmsp2021-072]] [[Dispneia, cianose e choque súbitos no parto ou na cesárea, seguidos de coagulopatia, são embolia amniótica.|q-scmsp2026-075]]`,
          texto: `- **Rotura uterina:** acontece sobre **cicatriz** (cesárea, **miomectomia**) ou em útero muito estimulado. Dor súbita, **contrações param**, a **apresentação sobe**, há choque e sofrimento fetal. O sangue sob o diafragma dá **dor no ombro (sinal de Laffont)**. Conduta: laparotomia/cesárea. {q-iamspe2021-061,q-iamspe2022-058,q-scmsp2021-072}
- **Embolia amniótica:** líquido amniótico na circulação materna desencadeia uma reação anafilactoide. **Dispneia, cianose e hipotensão súbitas** no parto ou na cesárea, seguidas de coagulopatia. {q-scmsp2026-075}` },
      ],
    },
    {
      id: "hpp", titulo: "Hemorragia pós-parto",
      introducao: `[[O útero para de sangrar porque o miométrio se contrai e comprime os vasos do leito placentário; por isso a atonia é a causa mais comum (tônus), seguida de laceração (trauma), restos placentários (tecido) e coagulopatia (trombina). Sobredistensão (macrossomia, gemelar, polidrâmnio), trabalho de parto longo e infecção cansam o útero.|q-unesp2023-022,q-adap22-031,q-didepm-003]]

[[A OMS de 2025 aciona o tratamento com perda medida de 300 mL ou mais junto de qualquer sinal de instabilidade (pulso acima de 100, índice de choque acima de 1, sistólica abaixo de 100) ou com 500 mL, o que vier primeiro, sobretudo nas 2 primeiras horas.|q-adap24-073,q-unifesp2024-055,q-scmsp2021-080]] [[O pacote inicial é simultâneo: massagem uterina, ocitocina venosa, ácido tranexâmico 1 g em até 3 horas, cristaloide, exame do canal de parto e pedido de ajuda; sem resposta, misoprostol 800 µg ou ergometrina, balão intrauterino e, depois, cirurgia (suturas compressivas, ligaduras, histerectomia).|q-adap22-031,q-unifesp2026-050,q-unifesp2022-031,q-usp2023-031,q-usp2022-094]]`,
      fragmentos: [
        { id: "hpp-conduta", titulo: "Reconhecer, tratar e escalar", conferir: false, diretrizes: ["oms-hpp"],
          figuras: [{ arquivo: "figuras/hpp.svg", legenda: "Esquema autoral: critério de acionamento, pacote inicial e escalonamento da hemorragia pós-parto." }],
          questoes: ["q-adap24-073","q-adap22-031","q-adap26-050","q-unifesp2022-031","q-unifesp2024-055","q-unifesp2024-056","q-unifesp2026-050","q-scmsp2021-080","q-usp2022-094","q-usp2023-031","q-usp2026-105","q-unesp2023-022","q-didepm-003"],
          casos: ["q-usp2022-094"],
          prosa: `[[Útero contraído com sangramento é laceração até prova em contrário; placenta retida com útero contraído pede extração manual sob analgesia.|q-didepm-003,q-adap26-050]] [[Hemorragia grande com choque pede protocolo de transfusão maciça.|q-usp2026-105]] [[Tontura e palidez no 2º dia sem sangramento ativo é anemia pós-parto.|q-unifesp2024-056]]`,
          texto: `- **Reconhecer pelos sinais, não só pelo volume:** a definição antiga da FIGO era **500 mL no parto vaginal e 1.000 mL na cesárea**, ou instabilidade. A OMS 2025 aciona com 300 mL e instabilidade ou com 500 mL. O que manda acionar o código é a **instabilidade hemodinâmica** (choque com 400 mL já aciona; índice de choque ≥ 1, como 1,1). {q-scmsp2021-080,q-adap24-073,q-unifesp2024-055,q-unesp2023-022}
- **As causas são os 4 Ts:** **Tônus** (atonia, a mais comum; o risco é a **sobredistensão**), **Trauma** (laceração: útero contraído que sangra, após fórcipe, pede **revisar e suturar**), **Tecido** (placenta retida com útero contraído: **remoção manual** sob analgesia) e **Trombina** (coagulopatia). {q-unesp2023-022,q-didepm-003,q-adap26-050}
- **Tratar a atonia em degraus:** **massagem + ocitocina + ácido tranexâmico 1 g** (na 1ª hora), cristaloide, esvaziar a bexiga e revisar o canal. Sem resposta: outros uterotônicos (**misoprostol**) e **balão** intrauterino. Na laparotomia: **sutura compressiva**, depois ligaduras e histerectomia. Choque grave: **transfusão maciça**. {q-adap22-031,q-unifesp2026-050,q-unifesp2022-031,q-usp2023-031,q-usp2022-094,q-usp2026-105}
- **Depois:** tontura e palidez no 2º dia, sem sangramento ativo, é **anemia pós-parto**. {q-unifesp2024-056}` },
      ],
    },
    {
      id: "trofoblastica", titulo: "Doença trofoblástica gestacional",
      introducao: `[[A doença trofoblástica nasce de um **erro de fertilização**. Na **mola completa**, um óvulo **sem núcleo** é fecundado e o genoma é todo **paterno (46,XX)**: não há embrião, e as **vilosidades do córion** incham em vesículas ("cachos de uva", "flocos de neve" no ultrassom). Na **mola parcial**, um óvulo normal recebe dois espermatozoides (**triploide**): pode haver feto, malformado. Sem embrião para limitar, o trofoblasto prolifera e produz **hCG muito alto**.|q-amrigs2020-048,q-tp20202-006,q-tp20231-100]] [[O hCG alto explica o quadro da mola completa: **útero maior que a idade gestacional**, **sangramento escuro**, **hiperêmese**, **pré-eclâmpsia antes de 20 semanas**, hipertireoidismo (o hCG estimula o receptor do TSH) e cistos tecaluteínicos; e o tecido pode **embolizar** para o pulmão no esvaziamento.|q-usprp2024-100,q-sessp2026-061,q-unesp2026-029]]`,
      fragmentos: [
        { id: "dtg-mola", titulo: "Mola: diagnóstico, esvaziamento e seguimento", conferir: true,
          questoes: ["q-amrigs2020-048","q-tp20202-006","q-tp20231-100","q-usprp2024-100","q-sessp2026-061","q-unesp2026-029","q-adap25-075","q-uspsp5-041","q-unicampdis2025-040"],
          prosa: `[[Tratamento: **esvaziamento uterino por vácuo-aspiração** (com dilatação do colo), não curetagem nem indução com misoprostol, que aumentam embolização e perfuração.|q-usprp2024-100]] [[Seguimento: **hCG semanal** até negativar e ficar normal **3 semanas seguidas**, depois **mensal por 6 meses** (mola completa), com **contracepção eficaz** (hormonal serve; DIU não antes de negativar), porque uma gravidez confundiria o hCG.|q-adap25-075,q-uspsp5-041,q-unicampdis2025-040]]`,
          texto: `- **O espectro da doença trofoblástica:** benigna = **mola completa** e **mola parcial**; maligna (neoplasia trofoblástica) = mola invasora, **coriocarcinoma**, tumor do sítio placentário e tumor epitelioide. **Completa × parcial:** a **completa** é **46,XX de origem paterna** (óvulo sem núcleo), **sem embrião**, com toda a vilosidade **hidrópica**, hCG muito alto e mais risco de neoplasia. A **parcial** é **triploide** (69), com embrião ou partes fetais e hCG menos alto. {q-amrigs2020-048,q-tp20202-006,q-tp20231-100}
- **O hCG alto explica o quadro:** útero maior que o esperado, hiperêmese, hipertireoidismo e **pré-eclâmpsia antes de 20 semanas**. No esvaziamento, o risco é a **embolização** trofoblástica. {q-sessp2026-061,q-unesp2026-029}
- **Tratar com vácuo-aspiração** (com dilatação do colo), não com curetagem nem misoprostol, que aumentam embolização e perfuração. {q-usprp2024-100}
- **Seguir com hCG semanal** até negativar e ficar normal **3 semanas seguidas**, depois **mensal por 6 meses** (na completa), com **contracepção eficaz** (hormonal serve; DIU não antes de negativar), porque uma gravidez confundiria o hCG. {q-adap25-075,q-uspsp5-041,q-unicampdis2025-040}` },
        { id: "dtg-neoplasia", titulo: "Neoplasia trofoblástica: quando tratar", conferir: true,
          questoes: ["q-didepm-068","q-usprp2022-056","q-einstein2027-048","q-unifesp2025-075"],
          prosa: `[[Neoplasia trofoblástica gestacional (FIGO) depois da mola: **hCG em platô** (4 valores em 3 semanas), **em ascensão** (3 valores em 2 semanas), persistente por 6 meses, ou **coriocarcinoma** na histologia. Estadia-se (FIGO) e pontua-se o risco (OMS): **baixo risco** (escore ≤ 6) → **quimioterapia com agente único** (**metotrexato** ou actinomicina D); **alto risco** (≥ 7, metástase de fígado ou cérebro) → **poliquimioterapia EMA-CO**. Cura-se mesmo metastática.|q-didepm-068,q-usprp2022-056,q-einstein2027-048,q-unifesp2025-075]]`,
          texto: `- **Quando a mola vira neoplasia (FIGO):** **hCG em platô** (4 valores em 3 semanas), **em ascensão** (3 valores em 2 semanas), persistente por 6 meses ou **coriocarcinoma** na histologia. Estadia-se (FIGO) e pontua-se o risco (OMS). **Baixo risco** (≤ 6) = agente único (**metotrexato** ou actinomicina D); **alto risco** (≥ 7, metástase de fígado ou cérebro) = **EMA-CO**. Cura-se mesmo metastática, porque o tumor é muito quimiossensível e o hCG mostra a resposta. {q-didepm-068,q-usprp2022-056,q-einstein2027-048,q-unifesp2025-075}` },
      ],
    },
    {
      id: "comparativo", titulo: "Tabela comparativa",
      introducao: `As três causas de sangramento da segunda metade lado a lado.`,
      fragmentos: [
        { id: "cmp-segunda-metade", titulo: "Prévia × descolamento × rotura",
          questoes: ["q-sessp2026-071","q-tp20232-089","q-iamspe2022-058"],
          prosa: `| | Placenta prévia | Descolamento | Rotura uterina |
|---|---|---|---|
| Dor | ausente | **forte, súbita** | **súbita, contrações param** |
| Útero | **relaxado** | **hipertônico** | apresentação sobe |
| Sangue | **vermelho vivo**, de repetição | escuro, pode ficar retido | variável, choque |
| Feto | em geral bem | sofrimento ou óbito | sofrimento |
| Risco | cicatriz, multiparidade | **hipertensão**, cocaína, trauma | **cicatriz**, ocitocina |
| Conduta | ultrassom, sem toque; cesárea | amniotomia e parto | laparotomia |`,
          texto: `- Indolor com útero normal: **prévia**; dor e hipertonia: **descolamento**; choque com apresentação alta: **rotura**. {q-sessp2026-071,q-tp20232-089,q-iamspe2022-058}` },
      ],
    },
    {
      id: "armadilhas", titulo: "Armadilhas e divergências entre provas",
      introducao: `Aqui ficam as respostas que mudam de banca para banca ou que contrariam a diretriz atual. Em cada item, primeiro a regra que se deve aprender; depois, o que a prova cobrou. O gabarito nunca é alterado para caber no resumo.`,
      fragmentos: [
        { id: "arm-divergencias", titulo: "A regra e o que a prova cobrou", conferir: true,
          questoes: ["q-scmsp2021-080","q-famema2022-048","q-unicamp2022-051"],
          texto: `- A OMS de 2025 aciona com **300 mL e instabilidade** ou **500 mL**; a prova cobrou a definição antiga, **500 / 1.000 mL**. {q-scmsp2021-080}
- Ectópica estável vai à **laparoscopia**; a banca respondeu **laparotomia**. {q-famema2022-048}
- No descolamento com feto morto, prefere-se o **parto vaginal** se a mãe está estável; a banca indicou **cesárea**. {q-unicamp2022-051}` },
      ],
    },
  ],
});
