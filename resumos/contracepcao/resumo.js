/* resumos/contracepcao/resumo.js — resumo adaptativo de contracepção: eficácia e escolha (LARC, adolescentes,
   sigilo), uso dos hormonais, critérios de elegibilidade da OMS (cardiovascular e trombose; remédios e outras
   condições), pós-parto, DIU, emergência, métodos comportamentais e laqueadura (Lei 14.443/2022).
   Molde e regras: resumos/LEIA-ME.md. Conferência: npm run resumo -- contracepcao */
(window.EscResumos = window.EscResumos || { lista: [], registrar(r){ this.lista.push(r); } }).registrar({
  id: "contracepcao",
  titulo: "Contracepção",
  assunto: "ass-contracepcao",
  criadoEm: "2026-11-19",
  fontes: [
    { id: "oms-mec", texto: "OMS — Medical eligibility criteria for contraceptive use, 6ª edição (2025), iris.who.int", lidoEm: "2026-11-19" },
    { id: "cdc-mec", texto: "CDC — U.S. Medical Eligibility Criteria for Contraceptive Use (2024)", lidoEm: null },
    { id: "lei-14443", texto: "Lei nº 14.443, de 2 de setembro de 2022 (altera a Lei nº 9.263/1996, planejamento familiar)", lidoEm: null },
    { id: "ms-saude-sexual", texto: "Ministério da Saúde — Cadernos de Atenção Básica nº 26: Saúde Sexual e Saúde Reprodutiva", lidoEm: null },
  ],
  foraDoEscopo: [
    { motivo: "Anuladas ou desatualizada; a de laqueadura e a de puerpério entram pelas reposições", questoes: ["q-amrigs2020-057","q-amrigs2021-056","q-sirio2025-078","q-famema2021-051"] },
  ],
  doencas: [
    {
      id: "escolha", titulo: "Eficácia e escolha do método",
      introducao: `[[A eficácia de um método depende mais de quanto ele exige de quem usa do que do mecanismo: implante e DIU não dependem de lembrar, e falham menos de 1 vez em 100 mulheres por ano, como a laqueadura; pílula, injetável e preservativo falham bem mais no uso real.|q-iamspe2023-049,q-iamspe2021-053,q-sessp2022-090]] O índice de Pearl mede isso: gestações por 100 mulheres em um ano de uso.

[[Por isso os métodos reversíveis de longa duração (implante e DIU) são a primeira escolha para adolescentes e nulíparas, sem restrição de idade nem de paridade, e se oferecem no mesmo dia.|q-tp20241-112,q-tp20261-098,q-tp20202-084,q-adap24-035,q-unifesp2024-050,q-sirio2022-061,q-sirio2025-063]] [[A adolescente tem direito a consulta e sigilo; o profissional orienta e prescreve sem revelar aos pais, salvo risco à vida ou violência — e abaixo de 14 anos a relação sexual é presumida violência, o que muda a conduta.|q-usp2024-091,q-tp20252-013]]

Veja também: **Ciclo menstrual** (SOP, sangramento e dismenorreia tratados com hormônio), **Puerpério**, **Climatério** (contracepção na perimenopausa), **IST** (preservativo e profilaxias).`,
      fragmentos: [
        { id: "esc-eficacia", titulo: "Eficácia, LARC e adolescentes", conferir: true, diretrizes: ["ms-saude-sexual"],
          questoes: ["q-iamspe2023-049","q-iamspe2021-053","q-tp20241-112","q-tp20261-098","q-tp20202-084","q-adap24-035","q-unifesp2024-050","q-unesp2023-040","q-sirio2025-063","q-sirio2022-061","q-usp2024-091","q-tp20252-013","q-iamspe2025-097","q-famerp2025-030","q-scmsp2023-091","q-sessp2022-090","q-sirio2025-073","q-usprp2021-072"],
          prosa: `[[Antes de um contraceptivo hormonal combinado, o único exame essencial é a pressão arterial; para progestagênio isolado ou DIU de cobre, nenhum exame é obrigatório.|q-usprp2021-072]] [[Quem recusa hormônio e DIU e tem mais de um parceiro fica com o preservativo, que também protege de IST.|q-sirio2025-073]] [[Educação sexual abrangente na escola, com a família, é a estratégia que mais reduz gravidez na adolescência.|q-iamspe2025-097,q-famerp2025-030]]`,
          texto: `- **A eficácia depende de quanto o método depende da pessoa.** O índice de Pearl (gestações por 100 mulheres/ano) mostra três degraus. **LARC** (implante, DIU-LNG, DIU de cobre) falha < 1%, igual à laqueadura, porque não dá para esquecer. Pílula, anel, adesivo e injetável funcionam muito no uso perfeito, mas falham ~4–9% no uso real (o injetável fica no limite inferior). Barreira e métodos comportamentais falham mais. O menor Pearl é o **implante de etonogestrel**; o **DIU-LNG** é **semelhante à laqueadura**. {q-iamspe2023-049,q-iamspe2021-053}
- **Adolescente:** é quem mais esquece e mais sofre com a gravidez não planejada. Por isso a **LARC é a 1ª escolha**, com **inserção imediata** (implante ou DIU) e preservativo junto se tem vários parceiros. A idade sozinha não contraindica nada: aos 15 anos, sem doença, **todos os métodos** servem, e o **DIU de cobre serve a nuligestas**. Adolescente obesa com ciclos longos: **DIU hormonal**. {q-tp20241-112,q-tp20261-098,q-tp20202-084,q-unifesp2024-050,q-adap24-035,q-unesp2023-040,q-sirio2022-061,q-sirio2025-063}
- **Sigilo e seus limites:** a adolescente com capacidade de decidir recebe contraceptivo (e PrEP) **sem revelar a um adulto**. Abaixo de 14 anos a relação configura vulnerabilidade: prescreve-se e **se informam os responsáveis** (e a rede de proteção). {q-usp2024-091,q-tp20252-013}
- **Sem barreira de acesso:** o único exame obrigatório antes do combinado é a **pressão arterial** (o estrogênio é o que tem restrição vascular); progestagênio isolado e DIU não exigem exame. Médico treinado oferece **DIU na UBS**. Quem quer muita eficácia sem hormônio: **DIU de cobre 380A**. {q-usprp2021-072,q-scmsp2023-091,q-sessp2022-090}
- **Quem recusa hormônio e DIU** e tem mais de um parceiro: **preservativo**, que também protege de IST. Na população, o que mais reduz gravidez na adolescência é a **educação sexual** abrangente com a família, e a queda da fecundidade vem do **planejamento familiar**. {q-sirio2025-073,q-iamspe2025-097,q-famerp2025-030}` },
      ],
    },
    {
      id: "hormonais", titulo: "Como os hormonais funcionam e como se usam",
      introducao: `[[O contraceptivo combinado inibe o pico de LH e a ovulação (o estrogênio segura o FSH e estabiliza o endométrio); o progestagênio isolado em dose contraceptiva (desogestrel) também inibe a ovulação, enquanto o DIU de levonorgestrel age sobretudo engrossando o muco e afinando o endométrio, com a ovulação mantida.|q-usprp2026-065,q-einstein2021-031,q-famerp2024-046]] [[Na pausa da cartela, o sangramento é só privação hormonal: some com o tempo, porque o endométrio fica fino, e isso é normal.|q-unicampdis2024-045,q-amrigs2025-045]]

[[O estrogênio é o que dá trombose: aumenta fatores de coagulação no fígado. A drospirenona é derivada da espironolactona e o desogestrel é pró-fármaco (vira etonogestrel).|q-einstein2023-063,q-amrigs2022-055]]`,
      fragmentos: [
        { id: "hor-uso", titulo: "Uso, esquecimento e efeitos",
          questoes: ["q-adap21-064","q-amrigs2025-045","q-unicampdis2024-045","q-usprp2026-065","q-amrigs2022-055","q-einstein2023-063","q-einstein2021-031","q-famerp2024-046","q-usp2024-101","q-sirio2024-076","q-uspsp4-033","q-uspsp2-029"],
          prosa: `[[Esquecer **dois ou mais** comprimidos seguidos (48 h ou mais) pede tomar o último esquecido, seguir a cartela e usar preservativo por 7 dias; a emergência entra se o esquecimento foi na primeira semana (a pausa acabou de deixar os folículos crescerem) e houve relação desprotegida.|q-adap21-064]] Um só comprimido atrasado (menos de 48 h): toma-se ao lembrar e segue, sem método adicional. [[Cefaleia menstrual pela queda do estrogênio melhora com progestagênio contínuo, que tira a pausa.|q-usp2024-101]]`,
          texto: `- **Como cada hormônio impede a gravidez:** o **estrogênio** suprime o FSH (o folículo não cresce) e estabiliza o endométrio (menos escape). O **progestagênio** bloqueia o pico de LH (sem ovulação), **espessa o muco** e atrofia o endométrio. Sem o estrogênio, o método de progestagênio isolado tem mais sangramento irregular, mas cabe em quase todas as contraindicações. {q-usprp2026-065}
- **Esquecimento:** a pausa deixa os folículos voltarem a crescer, por isso o perigo é esquecer perto dela. **Um** comprimido atrasado (< 48 h): tomar e seguir. **Dois ou mais**: tomar o último esquecido, seguir a cartela e usar **preservativo por 7 dias**; a emergência só entra se foi na 1ª semana com relação desprotegida (na 2ª semana sem relação: **sem emergência**). {q-adap21-064}
- **Sangramentos esperados:** escape nos primeiros meses é **adaptação** (reforçar o uso correto); não sangrar na pausa é **normal** (endométrio fino). {q-amrigs2025-045,q-unicampdis2024-045}
- **Diferenças entre progestagênios:** o **desogestrel** é pró-fármaco (**bioativado** a etonogestrel) e inibe a ovulação, mas numa dosagem isolada FSH, LH e estradiol podem estar **normais**; a **drospirenona isolada** tem o **menor risco trombótico**. {q-amrigs2022-055,q-einstein2023-063}
- **Escolher pelo benefício extra:** o **DIU-LNG** atrofia o endométrio e trata **dismenorreia secundária** e fluxo intenso (benefício **não contraceptivo**); cólica e cefaleia menstrual (queda do estrogênio na pausa): **pílula de progestagênio contínua**; quer ciclo regular e tratar acne: combinado (obesa, por exemplo, com **injetável combinado**); quer método não oral, ou tem cefaleia que afasta o estrogênio: **implante**. {q-einstein2021-031,q-famerp2024-046,q-usp2024-101,q-sirio2024-076,q-uspsp4-033,q-uspsp2-029}` },
      ],
    },
    {
      id: "elegibilidade", titulo: "Critérios de elegibilidade da OMS",
      introducao: `[[A OMS classifica cada método em cada condição: 1, sem restrição; 2, vantagens superam riscos; 3, riscos geralmente superam (só sem alternativa); 4, risco inaceitável.|q-usprp2025-060,q-scmsp2025-076]] Quase toda restrição nasce do estrogênio, que aumenta trombose venosa e arterial; por isso o progestagênio isolado e o DIU de cobre são a saída na maioria das contraindicações.

[[Enxaqueca com aura, em qualquer idade, é categoria 4 para o combinado: aura e estrogênio somam risco de AVC isquêmico.|q-sessp2022-065,q-adap26-043,q-tp20231-095,q-einstein2026-057,q-didepm-048]] [[Tabagismo a partir dos 35 anos é 3 (menos de 15 cigarros) ou 4 (15 ou mais) para o combinado.|q-024,q-uspsp1-077,q-famerp2022-038]] [[Trombose venosa prévia é 4 para o combinado; trombofilia conhecida também; história familiar é 2 e não se rastreia trombofilia antes de prescrever.|q-famerp2023-050,q-usp2026-018,q-sirio2021-066,q-fmabc2021-049]] [[Lúpus com antifosfolípide positivo é 4 para o combinado e 3 para os progestagênios; o DIU de cobre é 1.|q-unesp2024-039,q-usp2026-116,q-unicamp2023-053]]`,
      fragmentos: [
        { id: "ele-vascular", titulo: "Enxaqueca, tabaco, hipertensão, trombose e lúpus", conferir: false, diretrizes: ["oms-mec"],
          figuras: [{ arquivo: "figuras/categorias.svg", legenda: "Esquema autoral: as quatro categorias da OMS e as condições vasculares que mais caem." }],
          questoes: ["q-024","q-adap26-043","q-sessp2022-065","q-tp20231-095","q-einstein2026-057","q-didepm-048","q-uspsp1-077","q-famerp2022-038","q-tp20241-092","q-sirio2026-079","q-tp20251-095","q-famerp2023-050","q-unicampdis2024-104","q-usp2026-018","q-sirio2021-066","q-fmabc2021-049","q-udisc20262-099","q-usp2026-116","q-unesp2024-039","q-unicamp2023-053","q-usprp2025-060","q-unifesp2026-052"],
          casos: ["q-usprp2025-060"],
          prosa: `[[Hipertensão, mesmo controlada, é 3 para o combinado; progestagênio isolado e DIU servem.|q-tp20241-092,q-sirio2026-079,q-tp20251-095,q-udisc20262-099]] [[Diabetes com lesão de órgão alvo ou longa duração afasta o estrogênio.|q-usprp2025-060]] [[Na trombofilia (fator V de Leiden), o DIU hormonal é seguro e ainda trata endometriose.|q-unifesp2026-052]]`,
          texto: `- **Dois riscos somam ao estrogênio, o arterial (AVC, infarto) e o venoso (trombose).** Risco arterial: **enxaqueca com aura**, em qualquer idade, = **categoria 4** (a aura já é isquemia cortical); alternativas: **desogestrel**, pílula de progestágeno, DIU ou implante. **Tabagismo a partir dos 35 anos** = 3 (< 15 cigarros) ou 4 (≥ 15): evitar o combinado; ex.: 37–38 anos fumando, **injetável trimestral (medroxiprogesterona)**, que ainda reduz o fluxo volumoso. {q-sessp2022-065,q-adap26-043,q-tp20231-095,q-einstein2026-057,q-didepm-048,q-024,q-uspsp1-077,q-famerp2022-038}
- **Hipertensão**, mesmo controlada, = 3 para o combinado: a hipertensa em uso **troca por progestagênio**; aos 45 anos, em amenorreia, **DIU**. **Diabetes** com lesão de órgão-alvo ou longa duração também afasta o estrogênio, e com tudo junto (TVP, HAS, DM, fenitoína) sobra o **DIU de cobre**. {q-tp20241-092,q-sirio2026-079,q-tp20251-095,q-usprp2025-060,q-udisc20262-099}
- **Risco venoso:** **TVP prévia** e **trombofilia conhecida** = 4 para o combinado: **progestagênio oral isolado** ou **DIU de cobre** (internada com trombose). No fator V de Leiden com endometriose, o **DIU hormonal** é seguro e ainda trata a dor. **História familiar** só é categoria 2 e **não pede rastreio** de trombofilia (a banca às vezes escolheu progestagênio isolado). {q-famerp2023-050,q-fmabc2021-049,q-unifesp2026-052,q-usp2026-018,q-sirio2021-066,q-unicampdis2024-104}
- **Lúpus com antifosfolípide** soma os dois riscos: combinado 4, progestagênios 3; **DIU de cobre** é 1, e na anticoagulada o **DIU-LNG** ainda reduz o sangramento. {q-unesp2024-039,q-usp2026-116,q-unicamp2023-053}` },
        { id: "ele-outras", titulo: "Remédios, fígado, bariátrica e outras condições", conferir: false, diretrizes: ["oms-mec"],
          questoes: ["q-unifesp2022-025","q-unifesp2026-043","q-tp20212-081","q-tp20251-117","q-unicampdis2025-032","q-tp20222-084","q-amrigs2025-050","q-unicamp2022-061","q-scmsp2025-076","q-uspsp3-065","q-usprp2024-087","q-usprp2023-040","q-usprp2025-040"],
          prosa: `[[Anticonvulsivantes indutores do fígado (carbamazepina, fenitoína, topiramato) aceleram o metabolismo do estrogênio e do progestagênio: combinado e pílula de progestágeno ficam categoria 3; medroxiprogesterona e DIU não perdem efeito.|q-unifesp2022-025,q-tp20212-081,q-tp20251-117,q-unicampdis2025-032,q-tp20222-084]] [[A lamotrigina é o inverso: o estrogênio baixa o nível dela e as crises voltam.|q-unifesp2026-043]] [[Bariátrica disabsortiva tira a confiança na via oral; DIU e métodos não orais resolvem.|q-amrigs2025-050,q-unicamp2022-061]] [[Hepatite aguda é 3 ou 4 para começar o combinado e 2 para continuar; hiperplasia nodular focal não restringe nada.|q-scmsp2025-076,q-uspsp3-065]] [[Depressão não restringe métodos.|q-usprp2024-087]] [[O homem trans em testosterona pode engravidar: o estrogênio sai e fica o progestagênio ou o DIU.|q-usprp2023-040]]`,
          texto: `- **Interação pelo fígado:** indutores enzimáticos (**carbamazepina, fenitoína, topiramato**) aceleram a eliminação dos hormônios orais: combinado e pílula de progestágeno (até o desogestrel) ficam **categoria 3**. A dose alta (**medroxiprogesterona**), o **implante** e o **DIU** não perdem efeito. Na epiléptica que também fuma e amamenta, a escolha fica entre **progestagênio isolado ou DIU**, e ela não precisa parar de amamentar. {q-unifesp2022-025,q-tp20251-117,q-tp20212-081,q-unicampdis2025-032,q-tp20222-084}
- **Lamotrigina é o inverso:** é o estrogênio que baixa o nível dela, e as crises voltam: **medroxiprogesterona trimestral**. {q-unifesp2026-043}
- **Absorção:** a bariátrica disabsortiva tira a confiança na via oral: **DIU-LNG** ou método não oral (a banca usou o **injetável combinado**). {q-amrigs2025-050,q-unicamp2022-061}
- **Fígado:** hepatite aguda é 3 ou 4 para **começar** o combinado e 2 para continuar (a banca, na que começou a pílula naquela semana: **suspender**); a **hiperplasia nodular focal não restringe**. {q-scmsp2025-076,q-uspsp3-065}
- **Sem restrição ou outra lógica:** **depressão** não restringe nenhum método; o **homem trans** em testosterona pode engravidar, e se for hipertenso troca para **progestágeno isolado**, mantendo a testosterona. Lactante que não pode engravidar de jeito nenhum: **pílula de progestágeno** (não afeta o leite). {q-usprp2024-087,q-usprp2023-040,q-usprp2025-040}` },
      ],
    },
    {
      id: "posparto", titulo: "Contracepção no pós-parto",
      introducao: `[[Nas primeiras semanas após o parto, a mulher está em estado de hipercoagulabilidade e o estrogênio aumenta a trombose; na que amamenta, ainda pode reduzir o leite: o combinado é categoria 4 antes de 21 dias; na lactação, categoria 4 antes de 6 semanas, 3 de 6 semanas a 6 meses e 2 depois (OMS 2025).|q-adap22-025,q-sirio2025-078-ia,q-sirio2027-072]] [[Progestagênio isolado (implante, pílula) pode começar logo após o parto, inclusive amamentando.|q-sessp2026-077,q-tp20231-084,q-tp20232-084,q-simepm89-029,q-einstein2022-059,q-fmabc2026-079,q-uspsp3-070]] [[O DIU entra até 48 horas após o parto (inclusive na cesárea) ou depois de 4 semanas; entre esses momentos, o risco de expulsão e perfuração é maior.|q-famema2021-052,q-tp20202-093,q-udisc20262-087]] [[A amenorreia da lactação protege enquanto houver três condições: amenorreia, amamentação exclusiva e menos de 6 meses.|q-adap21-072]]`,
      fragmentos: [
        { id: "pos-metodos", titulo: "Métodos por tempo de pós-parto", conferir: false, diretrizes: ["oms-mec"],
          questoes: ["q-adap22-025","q-adap21-072","q-famema2021-052","q-sessp2026-077","q-tp20202-093","q-tp20231-084","q-tp20232-084","q-tp20252-058","q-tp20261-032","q-udisc20262-087","q-uspsp3-070","q-simepm89-029","q-sirio2025-078-ia","q-sirio2027-072","q-fmabc2026-079","q-einstein2022-059"],
          texto: `- **Por que o pós-parto muda as regras:** nas primeiras semanas o risco de **trombose** é alto (nada de estrogênio) e o estrogênio **reduz o leite**. Na lactante, o combinado é **categoria 4 antes de 6 semanas** e 3 até 6 meses (pílula combinada com 15 dias, anel com 28 dias: **não**). Na não lactante, é 4 antes de 21 dias, e o tabagismo depois dos 35 só piora. {q-adap22-025,q-sirio2025-078-ia,q-sirio2027-072}
- **O progestagênio isolado pode já:** não aumenta trombose nem reduz o leite. **Implante** e pílula de progestágeno entram desde o pós-parto imediato (3º dia, antes da alta após atonia estável, 1 semana, 21 dias, 35–56 dias, 6 semanas), inclusive em quem não vai voltar logo ou tem útero septado. {q-sessp2026-077,q-tp20252-058,q-tp20261-032,q-simepm89-029,q-udisc20262-087,q-einstein2022-059,q-tp20231-084,q-uspsp3-070,q-fmabc2026-079}
- **DIU tem duas janelas:** **até 48 h** após o parto (inclusive na cesárea, no **mesmo ato**) ou **depois de 4 semanas**, quando o útero já involuiu. Entre as duas, a expulsão e a perfuração são mais prováveis. Com 40 dias, a adolescente pode escolher **DIU de cobre, pílula de progestágeno ou implante**. {q-famema2021-052,q-tp20202-093,q-tp20232-084}
- **LAM (amenorreia da lactação):** a sucção frequente mantém a prolactina, que inibe a ovulação. Só vale com **as três condições**: **amenorreia, aleitamento exclusivo e < 6 meses**. {q-adap21-072}` },
      ],
    },
    {
      id: "diu", titulo: "Dispositivo intrauterino",
      introducao: `[[O DIU de cobre libera íons que inflamam o endométrio e são tóxicos ao espermatozoide; o hormonal acrescenta muco espesso e endométrio fino.|q-sirio2022-061,q-iamspe2021-053]] [[O que impede o DIU é cavidade deformada (mioma submucoso, útero bicorno ou septado com distorção), gravidez possível, infecção ativa e câncer do colo ou do endométrio.|q-fmabc2022-067,q-fmabc2021-044,q-sessp2024-084]] [[A inserção pede toque bimanual (posição e tamanho do útero), pinça de Pozzi para tracionar o colo e histerômetro.|q-fmabc2021-046,q-amrigs2024-046,q-usp2022-082]]`,
      fragmentos: [
        { id: "diu-uso", titulo: "Inserção, contraindicações e gravidez com DIU", conferir: false, diretrizes: ["oms-mec"],
          questoes: ["q-usp2022-082","q-amrigs2024-046","q-usprp2021-064","q-unesp2026-033","q-famerp2023-051","q-famerp2026-019","q-fmabc2022-067","q-fmabc2021-046","q-fmabc2021-044","q-sessp2024-084"],
          casos: ["q-amrigs2024-046"],
          prosa: `[[Gravidez com DIU e fio visível: retirar, porque reduz aborto e infecção; sem fio visível, deixar a gestação seguir.|q-usprp2021-064,q-famerp2023-051,q-famerp2026-019]] [[Cólica com DIU bem posicionado melhora com anti-inflamatório.|q-unesp2026-033]]`,
          texto: `- **Contraindicação nasce da cavidade e da infecção:** não se insere com **gravidez possível** (relação desprotegida há 10 dias: **não inserir** ainda), DIP ou cervicite atual, sangramento sem explicação ou **cavidade deformada**: **mioma submucoso**, malformação como o útero bicorno (a banca indicou **barreira**). {q-sessp2024-084,q-fmabc2022-067,q-fmabc2021-044}
- **Técnica:** **toque bimanual** obrigatório (posição e tamanho do útero), **pinça de Pozzi** no colo, **histerômetro** para medir a cavidade, e então o insertor. {q-fmabc2021-046,q-amrigs2024-046,q-usp2022-082}
- **Gravidez com DIU:** com **fio visível, retirar**, porque reduz aborto e infecção; **sem fio visível, deixar a gestação evoluir** (tentar tirar lesaria a bolsa). Lembre que pode ser ectópica. {q-usprp2021-064,q-famerp2023-051,q-famerp2026-019}
- **Cólica com DIU bem posicionado:** é a inflamação do endométrio que o cobre provoca (é ela que torna o ambiente tóxico ao espermatozoide; o levonorgestrel age espessando o muco e atrofiando o endométrio, e nenhum dos dois é abortivo): **manter e usar AINE**. {q-unesp2026-033}` },
      ],
    },
    {
      id: "emergencia", titulo: "Contracepção de emergência e métodos comportamentais",
      introducao: `[[A contracepção de emergência atrasa ou impede a ovulação (levonorgestrel até 72 horas, mais eficaz quanto antes; ulipristal até 120 horas); não interrompe gravidez implantada. O DIU de cobre até 5 dias é o mais eficaz e não perde efeito com o peso.|q-adap22-041,q-adap26-052,q-sessp2024-099,q-udisc20262-095,q-tp20222-094]] O levonorgestrel perde efeito com IMC acima de 30; nesses casos, DIU ou ulipristal. Depois do ulipristal, esperam-se **5 dias** para começar ou retomar o método hormonal (o progestagênio reduz seu efeito), com preservativo nesse intervalo.

[[Os métodos comportamentais tentam achar o período fértil: o estrogênio da fase folicular deixa o muco abundante, transparente e elástico até a ovulação; depois a progesterona o torna espesso.|q-iamspe2022-050,q-usp2026-115]] [[Pela tabela (Ogino-Knaus), o período fértil começa no dia do ciclo mais curto menos 18 e termina no dia do mais longo menos 11.|q-unifesp2022-041,q-usprp2022-058]]`,
      fragmentos: [
        { id: "eme-uso", titulo: "Emergência",
          questoes: ["q-adap22-041","q-adap26-052","q-scmsp2026-066","q-sessp2024-099","q-tp20222-094","q-udisc20262-095"],
          texto: `- **Como funciona:** a pílula de emergência **atrasa ou impede a ovulação** e não age se ela já aconteceu, por isso **quanto antes, melhor**. O **DIU de cobre** impede a fecundação e a implantação e é o **mais eficaz**, até **5 dias** (relação há 4 dias: **DIU de cobre**). {q-sessp2024-099}
- **Peso muda a escolha:** com IMC alto (ex. 34), o levonorgestrel perde eficácia; prefira **DIU de cobre** ou ulipristal (até 120 h). {q-adap22-041,q-adap26-052}
- **Esquema:** **levonorgestrel 1,5 mg** (dose única ou duas de 0,75), depois um método regular; é **mais eficaz** e dá menos náusea que o Yuzpe (combinado em dose alta). Indicada após relação sem método eficaz, inclusive quando se usou **só espermicida**. {q-tp20222-094,q-udisc20262-095,q-scmsp2026-066}` },
        { id: "eme-comportamental", titulo: "Muco, tabela e temperatura",
          questoes: ["q-unifesp2022-041","q-usp2026-115","q-usprp2022-058","q-iamspe2022-050"],
          texto: `- **Tabela (Ogino-Knaus):** a ovulação ocorre ~14 dias antes da menstruação e o espermatozoide vive alguns dias. O período fértil vai do **menor ciclo − 18** até o **maior ciclo − 11**. Ciclos de 29 a 32 dias: do **11º ao 21º** dia; ciclos de 24 a 33: do **6º ao 22º**. {q-unifesp2022-041,q-usprp2022-058}
- **Muco (Billings) e temperatura:** o estrogênio do pico pré-ovulatório deixa o muco **transparente e escorregadio**, como clara de ovo (fértil). Depois da ovulação a progesterona o deixa **espesso** e sobe a temperatura basal ~0,3–0,5 °C. {q-usp2026-115,q-iamspe2022-050}` },
      ],
    },
    {
      id: "laqueadura", titulo: "Esterilização e a Lei 14.443/2022",
      introducao: `[[Desde a Lei 14.443/2022, a esterilização voluntária vale para quem tem mais de 21 anos ou pelo menos dois filhos vivos, com 60 dias entre a manifestação da vontade e a cirurgia, sem autorização do cônjuge; pode ser feita no parto se esse prazo foi cumprido.|q-adap24-086,q-unifesp2024-080,q-sessp2024-069,q-sirio2024-085,q-usp2024-089,q-famema2021-051-ia]]`,
      fragmentos: [
        { id: "laq-lei", titulo: "Quem pode e quando", conferir: true, diretrizes: ["lei-14443"],
          questoes: ["q-adap24-086","q-unifesp2024-080","q-usp2024-089","q-famema2021-051-ia","q-sessp2024-069","q-sirio2024-085"],
          texto: `- **Lei 14.443/2022, três regras:** pode quem tem **21 anos ou mais**, ou dois filhos vivos; **não precisa de autorização do cônjuge**; e entre a manifestação da vontade e a cirurgia devem passar **60 dias**. O prazo é para evitar a decisão impulsiva e permitir o arrependimento. {q-unifesp2024-080,q-adap24-086}
- **No parto:** a laqueadura **é permitida no parto (ou na cesárea)** se os 60 dias foram cumpridos. Manifestou com 35 semanas = menos de 60 dias até o parto: **não dá** no pós-parto imediato. {q-sessp2024-069,q-sirio2024-085,q-usp2024-089,q-famema2021-051-ia}` },
      ],
    },
    {
      id: "armadilhas", titulo: "Armadilhas e divergências entre provas",
      introducao: `Aqui ficam as respostas que mudam de banca para banca ou que contrariam a diretriz atual. Em cada item, primeiro a regra que se deve aprender; depois, o que a prova cobrou. O gabarito nunca é alterado para caber no resumo.`,
      fragmentos: [
        { id: "arm-divergencias", titulo: "A regra e o que a prova cobrou", conferir: true,
          questoes: ["q-scmsp2025-076","q-unicampdis2024-104","q-einstein2023-063"],
          texto: `- Hepatite aguda: **3 ou 4 para iniciar**, **2 para continuar**; quem já tomava a pílula pode seguir. A banca mandou **suspender**. {q-scmsp2025-076}
- História familiar de trombose é **categoria 2** para o combinado (outra prova cobrou isso); a dissertativa só aceitou **progestagênio isolado**. {q-unicampdis2024-104}
- Entre os combinados, menor risco é com levonorgestrel; a banca deu **drospirenona**. {q-einstein2023-063}` },
      ],
    },
  ],
});
