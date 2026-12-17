/* resumos/pre-natal/resumo.js — resumo adaptativo de pré-natal: diagnóstico da gravidez e fisiologia materna,
   placenta e líquido amniótico, idade gestacional e calendário de consultas, exames de rotina (urina, anemia),
   infecções rastreadas (toxoplasmose, sífilis, hepatites, outras), vacinas, ácido fólico e ganho de peso,
   intercorrências e doenças maternas, colo curto e vitalidade anteparto. Molde e regras: resumos/LEIA-ME.md.
   Conferência: npm run resumo -- pre-natal */
(window.EscResumos = window.EscResumos || { lista: [], registrar(r){ this.lista.push(r); } }).registrar({
  id: "pre-natal",
  titulo: "Pré-natal",
  assunto: "ass-prenatal",
  criadoEm: "2026-11-19",
  fontes: [
    { id: "caderneta-gestante", texto: "Ministério da Saúde — Caderneta da Gestante (curvas brasileiras de ganho de peso gestacional, desde a 6ª ed., 2022), gov.br/saude: ganho até 40 semanas por IMC pré-gestacional", lidoEm: "2026-12-17" },
    { id: "calendario-vacinal", texto: "Ministério da Saúde — Calendário Nacional de Vacinação 2026, ciclo de vida: gestante (PNI, gov.br)", lidoEm: "2026-11-19" },
    { id: "ms-prenatal", texto: "Ministério da Saúde — Cadernos de Atenção Básica nº 32: Atenção ao Pré-natal de Baixo Risco (2012) e Caderneta da Gestante", lidoEm: null },
    { id: "ms-alto-risco", texto: "Ministério da Saúde — Manual de Gestação de Alto Risco (2022)", lidoEm: null },
    { id: "pcdt-tv", texto: "Ministério da Saúde — PCDT para Prevenção da Transmissão Vertical de HIV, Sífilis e Hepatites Virais (Portaria SCTIE/MS nº 55/2020; 2ª ed. revisada 2022), gov.br/saude", lidoEm: "2026-11-19" },
    { id: "ms-ferro", texto: "Ministério da Saúde — Programa Nacional de Suplementação de Ferro: manual de condutas gerais (2013)", lidoEm: null },
  ],
  foraDoEscopo: [
    { motivo: "Anuladas pela banca (a de vacina e a de ferro entram pelas reposições)", questoes: ["q-scmsp2023-073","q-amrigs2020-049","q-tp20202-091"] },
    { motivo: "Infecção puerperal (abscesso mamário, endometrite): ficam no resumo de puerpério", questoes: ["q-scmsp2022-056","q-scmsp2025-073"] },
  ],
  doencas: [
    {
      id: "fisiologia", titulo: "Diagnóstico da gravidez e fisiologia materna",
      introducao: `[[O beta-hCG é produzido pelo trofoblasto logo após a implantação e mantém o corpo lúteo, que segura a progesterona até a placenta assumir; por isso ele aparece no sangue e na urina antes do atraso menstrual ficar longo.|q-scmsp2023-071,q-scmsp2026-071,q-usprp2024-096]] [[O cisto do corpo lúteo, sustentado pelo hCG, é achado comum e benigno no primeiro trimestre e regride sozinho.|q-unifesp2023-055]]

[[A gestação é um estado de adaptação: o volume plasmático sobe mais que a massa de hemácias (anemia dilucional), o débito cardíaco aumenta, a progesterona faz hiperventilar e reduz o volume residual, e o metabolismo é anabólico na primeira metade e catabólico na segunda, para levar glicose ao feto.|q-iamspe2021-059,q-amrigs2020-043,q-scmsp2021-071,q-einstein2027-049]]

Veja também: **Trabalho de parto e parto**, **Diabetes gestacional**, **Hipertensão na gestação**, **Sangramentos na gestação**, **Parto pré-termo e rotura de membranas** (dono do colo curto e da progesterona), **Infecções congênitas** (pediatria: o recém-nascido), **Calendário vacinal** e **IST** (dono da sífilis).`,
      fragmentos: [
        { id: "fis-diagnostico", titulo: "Diagnóstico da gravidez",
          questoes: ["q-scmsp2023-071","q-scmsp2026-071","q-usprp2024-096","q-iamspe2021-057","q-sessp2026-069","q-sirio2023-062","q-sirio2021-069","q-unifesp2023-055"],
          prosa: `Os sinais de gravidez se dividem em três grupos, pela origem: **presunção** (o que a mulher sente: atraso, náusea, mamas doloridas, polaciúria), **probabilidade** (o que o examinador acha no útero e na vagina: amolecimento do istmo de Hegar, assimetria de Piskacek, colo amolecido de Goodell, mucosa violácea de Chadwick/Jacquemier, aumento do útero) e **certeza** (o que vem do feto: batimentos, movimentos palpados pelo examinador, imagem no ultrassom). [[Os sinais de presunção (mamas doloridas, náusea) vêm antes; os de probabilidade, ao toque, depois: o amolecimento do istmo (Hegar) aparece por volta de 6 a 8 semanas.|q-sirio2021-069,q-iamspe2021-057]] [[No ultrassom transvaginal, a sequência de aparecimento é reação decidual, saco gestacional, vesícula vitelínica, embrião e batimentos.|q-sessp2026-069]] [[Teste de urina negativo com atraso curto pode ser cedo demais: repete-se em 15 dias.|q-usprp2024-096]]`,
          texto: `- **O hCG existe para manter o corpo lúteo** produzindo progesterona até a placenta assumir essa função (entre ~7 e 10 semanas). Por isso ele é o marcador do diagnóstico: **teste imunológico de urina** diante de atraso, mamas doloridas e náusea; negativo com atraso curto (1 semana) pode ser cedo, **repetir em 15 dias**. Falso-positivo raro: **hipotireoidismo, anticonvulsivantes**. O corpo lúteo pode formar cisto (até ~6 cm, vascularização periférica) que regride sozinho: **expectante**. {q-scmsp2023-071,q-scmsp2026-071,q-usprp2024-096,q-sirio2023-062,q-unifesp2023-055}
- **Os sinais aparecem na ordem presunção → probabilidade → certeza:** com 3 dias de atraso espera-se só **sensibilidade mamária**; o **Hegar** (istmo amolecido) surge por volta de **6–8 semanas** e com 10 já está presente. {q-sirio2021-069,q-iamspe2021-057}
- **No ultrassom transvaginal, o que se forma primeiro aparece primeiro:** **decídua → saco → vesícula vitelínica → embrião → batimentos** (estes por volta de 6 semanas). {q-sessp2026-069}` },
        { id: "fis-modificacoes", titulo: "Modificações maternas e queixas comuns",
          questoes: ["q-scmsp2021-071","q-amrigs2020-043","q-iamspe2021-059","q-einstein2027-049","q-tp20251-082","q-usp2024-108","q-usp2023-036","q-famema2025-063","q-fmabc2022-070"],
          casos: ["q-usp2023-036"],
          prosa: `[[O estrogênio e a progesterona fazem a mama crescer por hiperplasia glandular.|q-tp20251-082]] [[Dor no baixo ventre e no ligamento inguinal com colo fechado é estiramento do ligamento redondo, não trabalho de parto.|q-usp2024-108]] [[A gengiva fica hiperemiada e sangra (gengivite gravídica, às vezes com granuloma piogênico); trata-se com higiene e dentista, porque a doença periodontal se associa a prematuridade.|q-usp2023-036,q-famema2025-063]] [[A frequência cardíaca fetal normal é 110 a 160 bpm e sobe com a movimentação.|q-fmabc2022-070]]`,
          texto: `- **O corpo se adapta para nutrir o feto e aguentar a perda do parto.** A **volemia sobe à custa do plasma** (mais que das hemácias, daí a anemia dilucional); o débito cardíaco aumenta e a PA cai no 2º trimestre. {q-iamspe2021-059}
- **Respiração:** o útero eleva o diafragma, então **o volume residual e a capacidade residual funcional caem**; a progesterona aumenta o volume corrente (alcalose respiratória leve). {q-amrigs2020-043}
- **Metabolismo em duas metades:** no início, **anabólico** (a mãe estoca gordura); no fim, **catabólico**, com resistência à insulina pelos hormônios placentários, para desviar glicose ao feto (é a base do diabetes gestacional). {q-scmsp2021-071,q-einstein2027-049}
- **Queixas benignas que a prova testa:** mama cresce por **hiperplasia glandular** (estrogênio e progesterona); dor inguinal no 3º trimestre com colo fechado = **ligamento redondo**; gengiva vermelha que sangra = gengivite gravídica, **higiene e dentista** (a doença periodontal se associa a prematuridade). {q-tp20251-082,q-usp2024-108,q-usp2023-036,q-famema2025-063}
- **FCF normal: 110 a 160 bpm**, subindo com a movimentação. {q-fmabc2022-070}` },
        { id: "fis-placenta", titulo: "Placenta e líquido amniótico",
          questoes: ["q-scmsp2023-072","q-amrigs2024-053","q-amrigs2024-058","q-sessp2025-071","q-sessp2025-072","q-sirio2021-068","q-amrigs2022-044","q-amrigs2022-045","q-iamspe2026-058","q-amrigs2025-057"],
          casos: ["q-amrigs2024-058"],
          prosa: `[[A placenta troca por difusão simples (gases), transporte ativo (aminoácidos) e pinocitose (imunoglobulina G e albumina).|q-amrigs2024-053,q-sessp2025-072]] [[Na segunda metade, o líquido amniótico é sobretudo urina fetal e sai pela deglutição; por isso agenesia renal ou insuficiência placentária reduzem o líquido, e obstrução digestiva ou diabetes o aumentam.|q-scmsp2023-072,q-amrigs2022-045,q-iamspe2026-058]] [[O índice de líquido abaixo de 5 cm é oligodrâmnio; ausência de líquido no termo é indicação de interromper a gestação.|q-amrigs2022-044,q-amrigs2025-057]]`,
          texto: `- **Cada molécula atravessa a placenta pelo mecanismo do seu tamanho:** gases por **difusão simples**, glicose por difusão facilitada, aminoácidos por **transporte ativo**, moléculas grandes (**IgG, albumina**) por **pinocitose**. {q-amrigs2024-053,q-sessp2025-072}
- **Anexos:** o córion em contato com a decídua basal fica viloso e vira a placenta (**córion frondoso**); o resto alisa (córion liso). O âmnio tem camadas, e as células de **Hofbauer** (macrófagos) ficam na **fibroblástica**. {q-amrigs2024-058,q-sessp2025-071}
- **O líquido é urina fetal que sai pela deglutição** (na 2ª metade): por isso ele se regula por **diurese e deglutição**; o que tira urina (agenesia renal, insuficiência placentária) **reduz**, e o que impede engolir (atresia, malformação neurológica) ou aumenta a diurese (diabetes) **aumenta**. Perto do termo fica **turvo** por células descamadas. {q-scmsp2023-072,q-sirio2021-068}
- **Medir:** **oligodrâmnio = ILA < 5 cm** (ou maior bolsão < 2 cm); polidrâmnio = ILA ≥ 25 (ou bolsão ≥ 8), cuja causa mais comum é **idiopática** (o pós-datismo reduz, não aumenta). Adramnia a termo (41 semanas): **interromper**. {q-amrigs2022-044,q-amrigs2022-045,q-iamspe2026-058,q-amrigs2025-057}` },
      ],
    },
    {
      id: "acompanhamento", titulo: "Idade gestacional, consultas e risco",
      introducao: `[[A idade gestacional conta da data da última menstruação (DUM); a regra de Nägele dá a data provável do parto somando 7 dias e 9 meses (ou subtraindo 3).|q-famema2021-050,q-unesp2025-021,q-fmabc2025-073,q-fmabc2022-069]] [[O ultrassom mais precoce é o mais exato, porque no início todos os embriões crescem igual; a DUM é trocada pelo ultrassom do primeiro trimestre quando a diferença passa de 7 dias.|q-tp20261-035,q-fmabc2023-061,q-amrigs2024-060]]

[[O pré-natal de risco habitual tem no mínimo seis consultas, mensais até 28 semanas, quinzenais até 36 e semanais depois, com a primeira até o 4º mês e a classificação de risco revista a cada consulta.|q-scmsp2026-087,q-uspsp4-048,q-sessp2024-072,q-unesp2025-099,q-amrigs2023-043]]`,
      fragmentos: [
        { id: "aco-idade", titulo: "Calcular a idade gestacional e a data do parto",
          questoes: ["q-famema2021-050","q-unesp2025-021","q-fmabc2025-073","q-fmabc2022-069","q-sirio2021-073","q-tp20261-035","q-fmabc2023-061","q-amrigs2024-060","q-amrigs2024-050"],
          casos: ["q-amrigs2024-060"],
          prosa: `[[O ultrassom de 11 a 14 semanas mede a translucência nucal e faz a primeira avaliação morfológica.|q-amrigs2024-050]] [[A fecundação acontece cerca de 14 dias após a DUM no ciclo de 28 dias; a relação dessa data aponta a paternidade.|q-sirio2021-073]]`,
          texto: `- **Nägele:** DUM **+ 7 dias − 3 meses** (+1 ano se passar de março). Ex.: DUM 10/08/2024 → DPP **17/05/2025**; DUM 26/01/24 → DPP **01/11/24**, e em 12/03/24 a IG é **6 semanas e 4 dias**, quando os batimentos **já são visíveis** ao transvaginal. {q-fmabc2025-073,q-unesp2025-021,q-fmabc2022-069}
- **DUM ou ultrassom?** No 1º trimestre todos os embriões têm quase o mesmo tamanho, então o ultrassom precoce data com erro pequeno, que **cresce com a IG** (no 3º trimestre o tamanho já reflete o crescimento de cada feto). Por isso o **ultrassom precoce prevalece** e substitui a DUM se a diferença passa de **7 dias**; dele se calcula a IG de hoje (ex.: **25 semanas e 2 dias**) e a DPP. {q-famema2021-050,q-tp20261-035,q-fmabc2023-061,q-amrigs2024-060}
- **Fecundação ~14 dias após a DUM** (ciclo de 28): a relação perto dessa data aponta a paternidade (DUM 28/10, DPP **04/08**, pai **A**). {q-sirio2021-073}
- **Entre 11 e 14 semanas:** **morfológico de 1º trimestre**, com translucência nucal. {q-amrigs2024-050}` },
        { id: "aco-consultas", titulo: "Consultas, risco e cuidado", conferir: true, diretrizes: ["ms-prenatal","ms-alto-risco"],
          questoes: ["q-scmsp2026-087","q-amrigs2023-043","q-uspsp4-048","q-sessp2024-072","q-unesp2025-099","q-usp2023-109","q-usp2026-074","q-sirio2024-084","q-unicamp2022-054","q-scmsp2025-062","q-fmabc2021-052","q-usp2024-109","q-amrigs2023-054"],
          casos: ["q-amrigs2023-054"],
          prosa: `[[Epilepsia, óbito fetal anterior e doenças crônicas levam ao pré-natal de alto risco, que investiga a causa e antecipa a vigilância.|q-sirio2024-084,q-unicamp2022-054,q-scmsp2025-062]] [[Para a gestante que falta, a pergunta aberta sobre as barreiras funciona melhor que a cobrança; a gestante tem estabilidade no emprego.|q-usp2023-109,q-usp2026-074]] [[O cinto de três pontos passa abaixo do abdome, sobre a pelve, e a faixa diagonal entre as mamas.|q-amrigs2023-054]] Altura uterina maior que o esperado no termo pede ultrassom para estimar o peso.`,
          texto: `- **Ritmo das consultas acompanha o risco, que cresce no fim:** **mensais até 28** semanas, **quinzenais até 36**, **semanais** depois (com 22 semanas sem queixa: retorno em **30 dias**); mínimo de **6 consultas** (MS), com odontológica e puerperal; primeira **até o 4º mês** e reavaliação do risco em toda consulta. {q-scmsp2026-087,q-uspsp4-048,q-amrigs2023-043,q-sessp2024-072,q-unesp2025-099}
- **Alto risco é quem tem doença ou história que muda a vigilância:** **epilepsia**, doenças crônicas, **óbito fetal anterior** (investigar a causa; banca: trombofilias; ácido fólico, vitalidade **após 32 semanas**, parto com **39**). Idade avançada com antecedentes: **ecocardiograma fetal** por volta de 28 semanas. {q-sirio2024-084,q-unicamp2022-054,q-scmsp2025-062,q-fmabc2021-052}
- **Cuidado é também vínculo e direitos:** para quem falta, perguntar **o que impede** a vinda (cobrança afasta); com risco psicossocial, orientar **direitos trabalhistas** (estabilidade no emprego). {q-usp2023-109,q-usp2026-074}
- **Detalhes práticos:** altura uterina grande a termo, **ultrassom para peso fetal**; cinto de três pontos **abaixo do abdome**, diagonal entre as mamas. {q-usp2024-109,q-amrigs2023-054}` },
      ],
    },
    {
      id: "exames", titulo: "Exames de rotina, urina e anemia",
      introducao: `[[Os exames de rotina buscam o que se trata e muda o desfecho: anemia, diabetes, sífilis, HIV, hepatites, toxoplasmose e bacteriúria.|q-uspsp2-099,q-iamspe2025-049,q-unifesp2022-037]] HIV e sífilis se repetem no terceiro trimestre; o teste de tolerância à glicose fica para 24–28 semanas.

[[A bacteriúria assintomática se trata na gestação porque a progesterona dilata os ureteres e o útero comprime, e a infecção sobe para o rim e provoca parto prematuro.|q-uspsp2-048,q-einstein2022-060]] [[A anemia mais comum é a ferropriva: a demanda de ferro triplica e as reservas costumam ser baixas.|q-unifesp2025-076,q-uspsp4-038]]`,
      fragmentos: [
        { id: "exa-rotina", titulo: "O que pedir e quando", conferir: true, diretrizes: ["ms-prenatal"],
          questoes: ["q-unifesp2022-037","q-scmsp2023-092","q-iamspe2025-049","q-uspsp2-099","q-einstein2023-061","q-sirio2021-079","q-unesp2026-022"],
          casos: ["q-sirio2021-079"],
          prosa: `[[Doar sangue não substitui as sorologias da gestação: hepatite B, hepatite C e HIV se pedem do mesmo jeito.|q-einstein2023-061]] [[No terceiro trimestre se repetem hemograma, HIV e sífilis.|q-unifesp2022-037,q-sirio2021-079]] [[Toxoplasmose IgG positiva antes da gestação é imunidade; HTLV positivo contraindica o aleitamento.|q-unesp2026-022]]`,
          texto: `- Exames de rotina: detectam **anemia, diabetes e infecções**. {q-uspsp2-099}
- 1ª consulta **não** inclui o TOTG 75 g. {q-iamspe2025-049}
- 3º trimestre: **hemograma, HIV e sífilis**. {q-unifesp2022-037}
- Repetir **sífilis e HIV** no 2º e 3º trimestres. {q-sirio2021-079}
- Com 30 semanas no risco habitual, **não** pede cultura para estreptococo. {q-scmsp2023-092}
- Doadora de sangue: **hepatite B, hepatite C e HIV**. {q-einstein2023-061}
- TOTG com 24–28 sem; toxo IgG+ é **imune**; HTLV positivo: **sem aleitamento**. {q-unesp2026-022}` },
        { id: "exa-urina", titulo: "Bacteriúria e infecção urinária",
          questoes: ["q-uspsp2-048","q-einstein2022-060","q-unesp2025-028","q-uspsp1-085"],
          texto: `- **Por que tratar mesmo sem sintoma:** a progesterona relaxa o ureter e o útero o comprime, a urina para e a bactéria sobe; sem tratamento, parte das bacteriúrias vira **pielonefrite**, que desencadeia parto prematuro. Bacteriúria assintomática ou cistite: **antibiótico oral** guiado pela cultura (a **fosfomicina** é opção em dose única) e **urocultura de controle**, porque a recidiva é comum. {q-uspsp2-048,q-einstein2022-060}
- **Germe resistente** (*E. coli* ESBL): **carbapenêmico** no hospital. **Segunda infecção** na gestação: **profilaxia** até o fim da gestação. {q-unesp2025-028,q-uspsp1-085}` },
        { id: "exa-anemia", titulo: "Anemia e suplementação de ferro", conferir: true, diretrizes: ["ms-ferro"],
          questoes: ["q-unifesp2025-076","q-tp20202-091-ia","q-unicamp2023-055","q-uspsp4-038","q-sirio2025-069","q-uspsp5-045","q-unesp2026-031","q-usp2026-097"],
          prosa: `[[Toda gestante recebe 40 mg de ferro elementar ao dia da primeira consulta até o fim da gestação; hemoglobina abaixo de 11 g/dL é anemia e pede dose de tratamento (160–200 mg).|q-tp20202-091-ia,q-unicamp2023-055,q-unifesp2025-076,q-uspsp4-038]] [[O cálcio do leite atrapalha a absorção do ferro.|q-uspsp5-045]] [[Anemia macrocítica aponta folato ou B12; plaquetas um pouco baixas no fim da gestação, com o resto normal, são plaquetopenia gestacional.|q-sirio2025-069,q-unesp2026-031]] [[Sopro e cansaço na gestante anêmica, com sopro sistólico funcional, são da anemia, não da valva.|q-usp2026-097]]`,
          texto: `- **Por que todas recebem ferro:** o feto e a expansão das hemácias maternas consomem o estoque. Toda gestante toma **40 mg de ferro elementar** da 1ª consulta até o fim; **Hb < 11 g/dL** é anemia e pede **dose de tratamento (160–200 mg/dia)**, com investigação e reavaliação em 4 semanas (ferritina 10 = ferropriva). Ferro **sem leite**: o cálcio bloqueia a absorção. {q-tp20202-091-ia,q-unicamp2023-055,q-unifesp2025-076,q-uspsp4-038,q-uspsp5-045}
- **Classificar pelo VCM:** microcítica = ferro (a mais comum); **macrocítica = folato ou B12**. {q-sirio2025-069}
- **A anemia explica sintomas que parecem de outra coisa:** cansaço e sopro sistólico funcional na anêmica (mesmo com prolapso mitral) = **anemia sintomática**. {q-usp2026-097}
- **Plaquetas:** queda leve no fim da gestação (ex. 98 mil com 35 semanas), com o resto normal, é **plaquetopenia gestacional**, por hemodiluição e consumo: **observação**. {q-unesp2026-031}` },
      ],
    },
    {
      id: "infeccoes", titulo: "Infecções no pré-natal",
      introducao: `[[Na toxoplasmose, a IgG que existe antes da gestação protege; o perigo é a infecção aguda na gestação, e a transmissão ao feto aumenta com a idade gestacional, enquanto a gravidade diminui.|q-sessp2022-071,q-famema2021-048,q-amrigs2021-049]] [[IgM e IgG positivas no primeiro trimestre pedem avidez: avidez alta antes de 16 semanas data a infecção como anterior à gestação; baixa, ou idade acima de 16 semanas, trata com espiramicina, que diminui a passagem pela placenta.|q-adap21-049,q-uspsp3-060,q-tp20241-088,q-fmabc2025-069,q-unicampdis2022-039]] [[Quando o feto já pode estar infectado (soroconversão na segunda metade, ou PCR do líquido positiva), o tratamento passa a sulfadiazina, pirimetamina e ácido folínico, que atravessam a placenta.|q-unesp2023-027,q-iamspe2023-058]]

[[A sífilis na gestação se trata só com penicilina benzatina, a única que trata o feto; alérgica é dessensibilizada.|q-iamspe2025-054,q-famerp2023-039]]`,
      fragmentos: [
        { id: "inf-toxo", titulo: "Toxoplasmose", conferir: true, diretrizes: ["ms-prenatal"],
          questoes: ["q-adap21-049","q-scmsp2021-075","q-scmsp2022-057","q-usprp2022-046","q-iamspe2023-058","q-unesp2023-027","q-famema2021-048","q-sessp2022-071","q-tp20241-088","q-tp20261-075","q-unicampdis2022-039","q-uspsp3-053","q-uspsp3-060","q-fmabc2025-069","q-amrigs2021-049"],
          casos: ["q-unesp2023-027"],
          figuras: [{ arquivo: "figuras/toxoplasmose.svg", legenda: "Esquema autoral: a sorologia de toxoplasmose no primeiro trimestre e o que fazer com cada resultado." }],
          prosa: `[[IgG e IgM negativas é gestante suscetível: orienta-se a prevenção (carne bem passada, lavar frutas e verduras, luvas para terra e areia de gato) e se repete a sorologia.|q-uspsp3-053,q-famema2021-048]]`,
          texto: `- **A regra que organiza tudo:** quanto mais tarde a infecção, **maior a chance de passar** ao feto (a placenta fica mais permeável) e **menor a gravidade** (o feto já se formou). {q-sessp2022-071,q-amrigs2021-049}
- **Ler a sorologia:** IgG+ IgM− = **imune**, sem conduta; IgG− IgM− = **suscetível**, prevenção e repetir; IgG− IgM+ = pode ser início ou falso positivo, **repetir em 2 semanas**. {q-famema2021-048,q-uspsp3-053}
- **IgG+ e IgM+ no 1º trimestre:** pode ser infecção antiga com IgM que persiste. A **avidez** data: **alta** antes de 16 semanas = infecção anterior à gestação, **não tratar**; **baixa (< 30%)** = recente, **espiramicina** (age na placenta e reduz a transmissão). {q-tp20241-088,q-tp20261-075,q-fmabc2025-069,q-usprp2022-046,q-unicampdis2022-039,q-adap21-049,q-uspsp3-060}
- **Já pode ter passado ao feto?** Após 16 semanas, **amniocentese (PCR)** decide; feto infectado, ou soroconversão tardia (30 semanas, quando a transmissão é muito provável), troca-se para o esquema que trata o feto: **sulfadiazina, pirimetamina e ácido folínico** (a pirimetamina antagoniza o folato e deprime a medula, daí o folínico e a vigilância, inclusive da anemia fetal pelo Doppler da cerebral média). {q-scmsp2021-075,q-scmsp2022-057,q-unesp2023-027,q-iamspe2023-058}` },
        { id: "inf-sifilis", titulo: "Sífilis e hepatites", conferir: false, diretrizes: ["pcdt-tv"],
          questoes: ["q-iamspe2025-054","q-famerp2023-039","q-famerp2024-039","q-udisc20262-089","q-fmabc2024-078","q-fmabc2022-073","q-tp20252-047","q-unicamp2023-050","q-sirio2023-079"],
          casos: ["q-tp20252-047"],
          prosa: `[[Teste rápido treponêmico reagente na gestante já dispara a penicilina, sem esperar o confirmatório, porque cada semana conta para o feto; VDRL baixo isolado pede o treponêmico.|q-fmabc2022-073,q-fmabc2024-078]] [[O seguimento é com VDRL mensal na gestação; tratamento adequado é penicilina completa iniciada até 30 dias antes do parto, e a parceria não entra mais no critério.|q-famerp2024-039,q-udisc20262-089]] [[Hepatite B com HBeAg positivo ou carga viral alta recebe tenofovir no terceiro trimestre, e o recém-nascido, vacina e imunoglobulina; anti-HBs e anti-HBc positivos são infecção passada.|q-unicamp2023-050,q-sirio2023-079]] O detalhe da sífilis está em **IST**.`,
          texto: `- **Só a penicilina trata o feto**, porque atravessa a placenta: **benzilpenicilina**; na alérgica, **dessensibilizar** e dar 2,4 milhões/semana × 3. {q-iamspe2025-054,q-famerp2023-039}
- **Não esperar confirmação:** teste rápido (treponêmico) reagente = **penicilina já**, gestante e parceria; VDRL baixo isolado (1/2) = pedir o **treponêmico**, porque pode ser falso positivo ou cicatriz. {q-fmabc2022-073,q-fmabc2024-078}
- **Adequadamente tratada:** penicilina completa, iniciada **mais de 30 dias antes do parto**, com título caindo; seguimento com **VDRL mensal**. O diagnóstico tardio é pior no **Nordeste**. {q-udisc20262-089,q-famerp2024-039,q-tp20252-047}
- **Hepatite B — ler o perfil:** HBsAg+ é infecção; HBeAg+ ou carga alta = muito vírus, **tenofovir** no 3º trimestre e RN com **vacina e imunoglobulina**; **anti-HBs+ e anti-HBc+** = infecção passada e curada (só vacina dá anti-HBs isolado). {q-unicamp2023-050,q-sirio2023-079}` },
        { id: "inf-outras", titulo: "Citomegalovírus, parvovírus, varicela, influenza e estreptococo", conferir: true, diretrizes: ["ms-alto-risco"],
          questoes: ["q-adap24-076","q-unifesp2024-061","q-iamspe2023-061","q-sessp2026-084","q-sirio2024-067","q-usprp2021-049","q-simepm89-025","q-didepm-038"],
          prosa: `[[No citomegalovírus, IgG antes da gestação significa infecção passada; IgM nova com IgG antiga indica infecção não primária (reativação ou reinfecção), de risco fetal menor e sem tratamento a oferecer — a IgM isolada engana (persiste, dá falso positivo), e o rastreio não é universal; soroconversão com avidez baixa pede amniocentese a partir de 21 semanas e 6 semanas após a infecção.|q-adap24-076,q-unifesp2024-061]] [[O parvovírus destrói precursores de hemácias e pode causar anemia e hidropisia fetal.|q-iamspe2023-061]] [[Gestante suscetível exposta à varicela recebe imunoglobulina, porque a vacina é de vírus vivo.|q-sessp2026-084,q-sirio2024-067]] [[A gestante com síndrome gripal grave recebe oseltamivir sem esperar o teste.|q-usprp2021-049]] [[Cultura positiva para estreptococo do grupo B ou bacteriúria por ele indicam penicilina cristalina no trabalho de parto.|q-simepm89-025,q-didepm-038]]`,
          texto: `- **CMV:** a **primoinfecção** é a que mais lesa o feto; IgG prévia com IgM nova é infecção não primária, de risco menor e sem tratamento: **observação**. Soroconversão com avidez baixa: **amniocentese** após 21 semanas e 6 semanas da infecção (antes disso o feto ainda não excretou o vírus na urina). {q-adap24-076,q-unifesp2024-061}
- **Parvovírus B19** (febre, exantema, artralgia): destrói os precursores de hemácias e pode dar **anemia e hidropisia fetal**; confirmar com **sorologia**. {q-iamspe2023-061}
- **Vacina de vírus vivo é proibida na gestação**, por isso a suscetível exposta à **varicela** recebe **imunoglobulina** (CRIE). {q-sessp2026-084,q-sirio2024-067}
- **Influenza:** a gestante é grupo de risco; síndrome gripal grave = **oseltamivir sem esperar o teste** (obesa e acamada: também heparina profilática e antibiótico). {q-usprp2021-049}
- **Estreptococo do grupo B** (cultura positiva ou bacteriúria): **penicilina cristalina** no trabalho de parto, 5 milhões e depois 2,5–3 milhões a cada 4 h. {q-simepm89-025,q-didepm-038}` },
      ],
    },
    {
      id: "prevencao", titulo: "Vacinas, ácido fólico, nutrição e ganho de peso",
      introducao: `[[Vacina de vírus vivo (tríplice viral, varicela, febre amarela na maioria dos casos) não se dá na gestação pelo risco teórico ao feto; a suscetível à rubéola se vacina no puerpério.|q-adap24-072,q-amrigs2021-042,q-fmabc2025-077,q-fmabc2021-051,q-sessp2026-062,q-sirio2027-065]] [[A dTpa se aplica em toda gestação a partir de 20 semanas: os anticorpos contra coqueluche passam pela placenta e protegem o recém-nascido antes de ele poder ser vacinado.|q-adap25-076,q-unifesp2024-052,q-unesp2021-023]] Pelo calendário de 2026, a gestante recebe também hepatite B, influenza e covid-19 em qualquer fase e a vacina contra o vírus sincicial respiratório a partir de 28 semanas.

[[O tubo neural fecha entre 21 e 28 dias após a concepção, antes de muitas mulheres saberem que estão grávidas: por isso o ácido fólico começa pelo menos um mês antes.|q-amrigs2023-055,q-famema2025-064,q-adap25-098]]`,
      fragmentos: [
        { id: "pre-vacinas", titulo: "Vacinas na gestação", conferir: false, diretrizes: ["calendario-vacinal"],
          questoes: ["q-adap24-072","q-adap25-076","q-unifesp2024-052","q-scmsp2023-073-ia","q-scmsp2026-061","q-usp2024-115","q-amrigs2021-042","q-unesp2023-024","q-unesp2021-023","q-unesp2025-022","q-sessp2026-062","q-sirio2027-065","q-fmabc2025-077","q-fmabc2021-051","q-famema2025-062"],
          casos: ["q-unesp2025-022"],
          prosa: `[[O esquema contra tétano se completa na gestação: sem doses, três; com uma, mais uma dT e a dTpa a partir de 20 semanas; com duas ou mais, só a dTpa.|q-scmsp2023-073-ia,q-unesp2021-023]] [[Hepatite B sem registro de vacina e HBsAg não reagente: iniciar ou completar o esquema.|q-unesp2023-024,q-unesp2025-022]] [[Cardiopata crônica tem indicação de pneumocócica no CRIE.|q-scmsp2026-061]]`,
          texto: `- **A regra que decide tudo:** vacina **inativada pode** na gestação; vacina de **vírus vivo atenuado não** (risco teórico de infectar o feto). Por isso a **tríplice viral** (sarampo, caxumba, rubéola) é contraindicada, e a gestante com rubéola IgG negativa a recebe **no puerpério**. Varicela e febre amarela seguem a mesma lógica. {q-adap24-072,q-amrigs2021-042,q-fmabc2025-077,q-fmabc2021-051,q-sessp2026-062,q-sirio2027-065}
- **dTpa em toda gestação, a partir de 20 semanas:** a mãe produz anticorpos contra coqueluche que atravessam a placenta e protegem o recém-nascido antes da vacina dele. {q-adap25-076,q-unifesp2024-052,q-famema2025-062}
- **Completar o tétano conforme as doses prévias:** nenhuma dose = 3 doses (a última como dTpa); **uma** dose = **dT + dTpa** (dTpa já, se passou de 20 semanas); **duas ou mais** = só **a dTpa**. {q-unesp2021-023,q-scmsp2023-073-ia}
- **As outras inativadas da carteira:** **influenza, covid, hepatite B** (HBsAg negativo sem registro: **iniciar ou completar**); **pneumocócica** para doenças crônicas como a cardiopatia (CRIE). {q-unesp2025-022,q-usp2024-115,q-unesp2023-024,q-scmsp2026-061}` },
        { id: "pre-nutricao", titulo: "Ácido fólico, nutrição, álcool e ganho de peso", conferir: true, diretrizes: ["ms-prenatal"],
          questoes: ["q-adap25-098","q-amrigs2023-055","q-famema2025-064","q-fmabc2023-062","q-sirio2024-075","q-fmabc2024-075","q-usprp2021-060","q-tp20222-082","q-tp20232-082","q-tp20252-053","q-tp20231-082","q-tp20241-109","q-unifesp2025-098"],
          casos: ["q-tp20252-053"],
          prosa: `[[Filho anterior com defeito de tubo neural pede 4 mg de ácido fólico; para as demais, 0,4 mg.|q-adap25-098]] [[O ganho de peso se mede pela curva de IMC por semana: a inclinação deve acompanhar a faixa do estado nutricional inicial; quem começa com sobrepeso ganha menos (7 a 11,5 kg), e quem começa obesa ainda menos.|q-usprp2021-060,q-tp20222-082,q-tp20232-082,q-tp20252-053,q-tp20231-082]] [[Não há dose segura de álcool: a exposição causa o espectro alcoólico fetal.|q-unifesp2025-098]] [[Atividade física moderada, como caminhar, vale do início ao fim sem contraindicação.|q-tp20241-109]]`,
          texto: `- **Ácido fólico antes de engravidar:** o tubo neural fecha **21–28 dias após a concepção**, antes de muitas saberem da gestação. Por isso **toda mulher que pode engravidar** toma **0,4 mg/dia** (~1 mês antes até 12 semanas), e quem teve filho com defeito do tubo neural toma **4 mg/dia**. Banca: **metilfolato** desde a pré-concepção. {q-amrigs2023-055,q-famema2025-064,q-adap25-098,q-fmabc2023-062}
- **Outros nutrientes:** a necessidade de **cálcio é igual** em não grávida, grávida e lactante (a absorção aumenta); suplementos isolados **não mudam** o peso ao nascer. {q-sirio2024-075,q-fmabc2024-075}
- **Ganho de peso pelo IMC inicial:** quem já começa com reserva precisa ganhar menos. Na **Caderneta da Gestante do MS** (curvas brasileiras, desde 2022), o ganho até 40 semanas é: baixo peso **9,7–12,2 kg**, eutrofia **8–12**, sobrepeso **7–9**, obesidade **5–7,2**. As questões mais antigas usam as faixas do IOM norte-americano (2009): adequado 11,5–16, **sobrepeso 7–11,5** (ex. IMC 25,6: mínimo ~230 g/semana, **7 kg** no total), obesa 5–9. {q-usprp2021-060}
- **Ler a curva:** se acompanha a faixa = **adequado**; se sobe acima ou fica parada (0,5 kg em 10 semanas) = **reavaliar e orientar dieta e atividade**. {q-tp20222-082,q-tp20232-082,q-tp20252-053,q-tp20231-082}
- **Hábitos:** **caminhada** do início ao fim; álcool, **abstinência** (não há dose segura). {q-tp20241-109,q-unifesp2025-098}` },
      ],
    },
    {
      id: "intercorrencias", titulo: "Intercorrências e doenças maternas",
      introducao: `[[A hiperêmese é o vômito que desidrata e emagrece; o hCG alto estimula a tireoide e dá TSH baixo com T4 livre normal ou pouco alto, que não se trata. O risco imediato é a hipopotassemia com alcalose metabólica e a encefalopatia de Wernicke: repõe-se potássio e se dá tiamina antes de glicose.|q-adap21-060,q-usp2022-091,q-usp2026-102,q-unesp2024-025]]

[[A demanda de hormônio tireoidiano sobe 25–30% logo no início, quando o feto ainda depende da tiroxina materna.|q-adap21-057,q-einstein2027-050]] [[A anti-D protege a Rh negativa não sensibilizada: com 28 semanas, depois de procedimento invasivo e após o parto se o recém-nascido for Rh positivo.|q-adap23-055,q-uspsp5-043]]`,
      fragmentos: [
        { id: "int-hiperemese", titulo: "Náuseas e hiperêmese",
          questoes: ["q-adap21-060","q-usp2022-091","q-usp2026-102","q-unesp2024-025"],
          casos: ["q-usp2022-091"],
          texto: `- **Náusea comum × hiperêmese:** a náusea do 1º trimestre acompanha o pico de hCG e é benigna; **hiperêmese** é quando os vômitos causam desidratação, perda de peso e distúrbio eletrolítico. Vômitos que pioram: **internação e suporte**. {q-unesp2024-025}
- **Tratar o que os vômitos tiraram:** **hidratar**, repor **potássio** (hipocalemia no ECG = potássio **endovenoso**), antiemético e **tiamina antes da glicose** (a glicose consome a tiamina restante e precipita Wernicke). {q-adap21-060,q-usp2022-091}
- **TSH suprimido com T4 livre normal ou pouco alto:** o hCG se parece com o TSH e estimula a tireoide; é o **hipertiroidismo transitório gestacional**, que passa com o hCG: **só suporte**, sem antitireoidiano. {q-usp2026-102}` },
        { id: "int-cronicas", titulo: "Tireoide, Rh, cardiopatia, trombose e remédios", conferir: true, diretrizes: ["ms-alto-risco"],
          questoes: ["q-adap21-057","q-einstein2027-050","q-adap22-037","q-sirio2026-075","q-adap23-055","q-uspsp5-043","q-amrigs2022-041","q-usprp2023-023","q-sirio2023-084","q-uspsp4-039"],
          prosa: `[[O ácido acetilsalicílico em baixa dose, de 12 a 16 semanas, reduz a pré-eclâmpsia nas de alto risco (hipertensa crônica, gemelar).|q-adap22-037,q-sirio2026-075]] [[A hipertensão pulmonar é a cardiopatia que mais mata na gestação, porque o ventrículo direito não suporta o aumento do volume.|q-amrigs2022-041]] [[Varfarina é teratogênica no primeiro trimestre e se troca por enoxaparina; IECA e espironolactona também se suspendem antes de engravidar.|q-usprp2023-023,q-uspsp4-039]] [[TEV prévio é o maior fator de risco de trombose na gestação.|q-sirio2023-084]]`,
          texto: `- **Tireoide:** a gestação aumenta a necessidade de hormônio (mais proteína carreadora, o feto depende do T4 materno no começo). Hipotireoidea que engravida: **aumentar a levotiroxina 25–30%** e TSH a cada 4 semanas; diagnosticada na gestação: **~2 µg/kg/dia**. {q-adap21-057,q-einstein2027-050}
- **AAS contra a pré-eclâmpsia:** a pré-eclâmpsia nasce da placentação ruim no começo da gestação, então o **AAS 81–150 mg à noite** entra **de 12 a 16 semanas** nas de alto risco (hipertensa crônica, obesa, **gemelar**). {q-adap22-037,q-sirio2026-075}
- **Rh negativo não sensibilizada:** **anti-D 300 µg com 28 semanas** e após o parto se o RN for Rh+ (também se já recebeu na amniocentese). O detalhe está em **Aloimunização**. {q-adap23-055,q-uspsp5-043}
- **Cardiopatia:** a volemia sobe ~50%; quem não tolera volume sofre. **Hipertensão pulmonar** é a de maior mortalidade (o ventrículo direito não aguenta). {q-amrigs2022-041}
- **Remédios a trocar antes ou cedo:** **varfarina** é teratogênica no 1º trimestre → **enoxaparina** (com 16 semanas, em dose terapêutica); **IECA e espironolactona** se suspendem antes de engravidar (metildopa no lugar). {q-usprp2023-023,q-uspsp4-039}
- **Trombose:** a gestação já é pró-trombótica; **TEV prévio** (sobretudo ligado a hormônio) é o maior fator de risco: **alto risco**. {q-sirio2023-084}` },
        { id: "int-colo", titulo: "Colo curto",
          questoes: ["q-usp2026-111","q-usprp2022-041","q-usprp2026-072"],
          casos: ["q-usp2026-111"],
          prosa: `[[O colo que encurta no segundo trimestre antecipa o parto prematuro: progesterona vaginal reduz o risco, e a cerclagem entra no colo que já dilata ou encurta muito com prematuro anterior.|q-usp2026-111,q-usprp2022-041,q-usprp2026-072]] O detalhe está em **Parto pré-termo e rotura de membranas**.`,
          texto: `- **O colo curto avisa o parto prematuro antes do sintoma.** No 2º trimestre, colo < 25 mm pede **progesterona vaginal** (se já usa e o colo está em 2,6 cm: **manter**); colo normal segue no **risco habitual**; colo que já **dilata**, com prematuro anterior: **cerclagem de emergência**. {q-usp2026-111,q-usprp2022-041,q-usprp2026-072}` },
      ],
    },
    {
      id: "aloimunizacao", titulo: "Aloimunização Rh e doença hemolítica perinatal",
      introducao: `[[A mãe **RhD negativo** que recebe hemácias D positivas (do feto, no parto, no aborto, no sangramento ou num trauma) produz **anticorpo anti-D**. A primeira resposta é IgM e chega tarde; na **gestação seguinte**, a IgG atravessa a placenta e **destrói as hemácias do feto D positivo**: anemia, eritropoese extramedular, hepatoesplenomegalia e, no extremo, **hidropisia** (ascite, derrames, edema) por insuficiência cardíaca de alto débito e hipoalbuminemia. Por isso a primigesta raramente adoece e a doença piora a cada gestação.|q-usp2025-014,q-simepm89-023,q-famerp2026-028]]

[[O **Coombs indireto** procura o anticorpo no soro da mãe. **Positivo** pede **identificação e título** do anticorpo: só alguns (anti-D, anti-Kell, anti-c) causam doença grave, e o título diz o risco.|q-einstein2025-053]]`,
      fragmentos: [
        { id: "rh-profilaxia", titulo: "Prevenção: quem recebe imunoglobulina anti-D", conferir: true,
          questoes: ["q-adap25-074","q-usprp2022-042","q-famerp2025-021","q-famema2023-057","q-famerp2022-045","q-usprp2024-092","q-didepm-063","q-uspsp3-055","q-fmabc2022-074","q-unicampdis2025-089"],
          prosa: `[[A gestante Rh negativo **não sensibilizada** (Coombs indireto negativo) com parceiro Rh positivo ou desconhecido recebe **imunoglobulina anti-D com 28 semanas** e **nova dose em até 72 horas após o parto** se o recém-nascido for Rh positivo, **qualquer que seja o Coombs** no parto (a dose de 28 semanas pode deixá-lo positivo). Também recebe depois de **sangramento, aborto, ectópica, procedimento invasivo ou trauma**, em qualquer idade gestacional.|q-adap25-074,q-usprp2022-042,q-famerp2025-021,q-famema2023-057,q-famerp2022-045]] [[**Parceiro comprovadamente Rh negativo** (pai certo): o feto será Rh negativo, **dispensa a imunoglobulina**. Sem profilaxia na 28ª semana, o Coombs indireto se repete **mensalmente** a partir do 2º trimestre.|q-didepm-063,q-uspsp3-055]] [[Coombs indireto positivo depois da imunoglobulina costuma ser **anticorpo passivo** (título baixo, dura semanas): pergunte quando ela recebeu a dose antes de chamar de aloimunização. E um anticorpo **diferente do anti-D** (anti-Jk, anti-Kell) não protege contra a sensibilização ao D: a gestante **continua recebendo anti-D**.|q-fmabc2022-074,q-unicampdis2025-089,q-usprp2024-092]]`,
          texto: `- Rh neg, Coombs neg: **anti-D com 28 semanas** e **até 72 h após o parto** se RN Rh+. {q-adap25-074,q-usprp2022-042,q-famerp2025-021}
- Sangramento, aborto, procedimento: **anti-D** se Coombs negativo. {q-famema2023-057,q-famerp2022-045}
- Pai comprovadamente Rh neg: **dispensa**. {q-didepm-063}
- Sem profilaxia: **Coombs indireto mensal**. {q-uspsp3-055}
- Coombs positivo após a imunoglobulina: **anticorpo passivo**. {q-fmabc2022-074,q-unicampdis2025-089}
- Anticorpo anti-Jk: ainda **recebe anti-D**. {q-usprp2024-092}` },
        { id: "rh-sensibilizada", titulo: "Gestante sensibilizada: Doppler da cerebral média e cordocentese", conferir: true,
          questoes: ["q-einstein2025-053","q-famerp2024-034","q-unifesp2025-074","q-uspsp3-057","q-famerp2026-028","q-amrigs2022-043","q-fmabc2025-070","q-usp2025-014","q-uspsp3-054","q-simepm89-023","q-iamspe2026-053"],
          prosa: `[[Título de anti-D **acima do crítico (1:16)**, ou antecedente de feto afetado, manda investigar anemia fetal **sem invadir**: **Doppler do pico de velocidade sistólica da artéria cerebral média**, semanal, a partir de cerca de **18 semanas**. O sangue anêmico é **menos viscoso** e o débito aumenta: o fluxo cerebral acelera.|q-famerp2024-034,q-unifesp2025-074,q-uspsp3-057,q-famerp2026-028,q-amrigs2022-043,q-fmabc2025-070]] [[Pico **acima de 1,5 MoM** ou **hidropisia** = anemia fetal moderada a grave: **cordocentese**, que mede a hemoglobina e já permite a **transfusão intrauterina**. A cordocentese direta com título alto é a conduta antiga que algumas provas ainda cobram.|q-usp2025-014,q-simepm89-023,q-iamspe2026-053,q-uspsp3-054]]`,
          texto: `- Coombs positivo: **identificar e titular** o anticorpo. {q-einstein2025-053}
- Título > 1:16: **Doppler da ACM** (semanal, desde ~18 semanas). {q-famerp2024-034,q-unifesp2025-074,q-uspsp3-057,q-famerp2026-028,q-fmabc2025-070}
- Fluxo acelera por **menor viscosidade**. {q-amrigs2022-043}
- ACM > 1,5 MoM ou hidropisia: **cordocentese** e transfusão intrauterina. {q-usp2025-014,q-simepm89-023,q-iamspe2026-053,q-uspsp3-054}` },
      ],
    },
    {
      id: "gemelar", titulo: "Gestação múltipla",
      introducao: `[[Gêmeos **dizigóticos** vêm de dois óvulos: são sempre **dicoriônicos e diamnióticos**, e sua frequência sobe com idade materna, raça negra, história familiar e reprodução assistida. **Monozigóticos** vêm de um zigoto que se divide; a **época da divisão** define a placentação: até o 3º dia, **dicoriônica diamniótica**; do 4º ao 8º, **monocoriônica diamniótica** (a mais comum); do 8º ao 12º, **monocoriônica monoamniótica**; depois, gêmeos unidos. Por isso gêmeos idênticos podem ter qualquer das três placentações.|q-amrigs2021-048,q-iamspe2022-062,q-sirio2022-064]] [[A gemelaridade aumenta a **morbimortalidade materna** (pré-eclâmpsia, hemorragia, diabetes, anemia) e **fetal e neonatal** (prematuridade, restrição, paralisia cerebral).|q-amrigs2020-047]]`,
      fragmentos: [
        { id: "gem-corionicidade", titulo: "Corionicidade e as complicações da placenta única", conferir: true,
          questoes: ["q-scmsp2023-078","q-sessp2026-068","q-iamspe2025-051","q-didepm-073","q-einstein2027-052"],
          prosa: `[[A corionicidade é o dado que mais muda o risco e se determina pela **ultrassonografia do 1º trimestre** (entre 11 e 14 semanas): **sinal do lambda** (o córion entra entre as membranas) = **dicoriônica**; **sinal do T** (membrana fina, sem córion) = **monocoriônica**. Depois, as placentas se fundem e o sinal some.|q-scmsp2023-078,q-sessp2026-068]] [[Na placenta única os fetos dividem vasos (anastomoses). Desequilíbrio do fluxo é a **síndrome de transfusão feto-fetal**, **só das monocoriônicas**: o **doador** fica com oligoâmnio e **bexiga não visível**, o **receptor** com polidrâmnio e sobrecarga. Tratamento: **fotocoagulação a laser** das anastomoses por fetoscopia, em centro de medicina fetal. A divisão desigual da placenta dá **restrição seletiva** de um gêmeo, com morbimortalidade maior pela resistência placentária do menor.|q-iamspe2025-051,q-didepm-073,q-einstein2027-052]]`,
          texto: `- **Os tipos nascem do dia em que o embrião se divide** (nos monozigóticos): até ~3 dias, duas placentas e duas bolsas (**dicoriônica diamniótica**, igual às dizigóticas); 4–8 dias, uma placenta e duas bolsas (**monocoriônica diamniótica**, a mais comum entre os monozigóticos); 8–13 dias, uma placenta e uma bolsa (**monoamniótica**, com risco de enovelar o cordão); depois disso, gêmeos unidos. Quanto mais tarde a divisão, mais se divide e maior o risco. **Diagnóstico no 1º trimestre** (11–14 semanas, antes de as placentas se fundirem): **sinal do lambda** (o córion entra entre as membranas) = **dicoriônica**; **sinal do T** (membrana fina, sem córion) = **monocoriônica**. {q-scmsp2023-078,q-sessp2026-068}
- **Placenta única = vasos compartilhados:** o desequilíbrio do fluxo é a **transfusão feto-fetal**, **só das monocoriônicas**: o doador fica com oligoâmnio e **bexiga não visível**, o receptor com polidrâmnio e sobrecarga; tratamento: **laser** das anastomoses por fetoscopia. A divisão desigual da placenta dá **restrição seletiva** (ex. discordância de 30%), com risco pela **resistência placentária** do menor. {q-iamspe2025-051,q-didepm-073,q-einstein2027-052}` },
        { id: "gem-conduta", titulo: "Pré-natal, momento e via de parto", conferir: true,
          questoes: ["q-amrigs2024-054","q-usprp2025-050","q-scmsp2026-074","q-unifesp2025-079","q-adap25-079","q-sirio2023-061","q-usp2023-033"],
          prosa: `[[Gemelaridade é fator de risco para pré-eclâmpsia: **AAS em dose baixa (e cálcio) de 12 a 16 semanas até 36**; começado depois de 20 semanas, **não se prescreve** (perde o efeito sobre a placentação).|q-amrigs2024-054,q-usprp2025-050]] [[Momento do parto da gestação sem complicações: **dicoriônica, 37–38 semanas**; monocoriônica diamniótica, 36–37; monoamniótica, 32–34 por cesárea. Dicoriônica a termo com diabetes controlado: **induzir**.|q-scmsp2026-074,q-unifesp2025-079]] [[A via depende do **primeiro gemelar**: **cefálico** → **parto vaginal** possível (o segundo, mesmo pélvico, com equipe treinada); **primeiro pélvico** → **cesárea**.|q-adap25-079,q-sirio2023-061,q-usp2023-033]]`,
          texto: `- **Mais placenta, mais pré-eclâmpsia:** gemelar recebe **AAS (e cálcio) de 12 a 16 semanas até 36**; iniciado depois de 20 semanas **não se prescreve**, porque a placentação já terminou. {q-amrigs2024-054,q-usprp2025-050}
- **Momento do parto pelo tipo de placenta (risco crescente):** **dicoriônica 37–38 semanas** (com diabetes controlado a termo: **induzir**); monocoriônica diamniótica 36–37; monoamniótica 32–34, por cesárea. {q-scmsp2026-074,q-unifesp2025-079}
- **A via depende do primeiro gemelar**, que abre o caminho: **cefálico → vaginal** possível (o segundo, mesmo pélvico, com equipe treinada); **primeiro pélvico → cesárea**. {q-adap25-079,q-sirio2023-061,q-usp2023-033}` },
      ],
    },
    {
      id: "vitalidade", titulo: "Vitalidade e crescimento fetal",
      introducao: `[[A cardiotocografia anteparto reativa (acelerações com os movimentos) mostra um feto bem oxigenado; a não reativa pede mais tempo, estímulo ou perfil biofísico, e o padrão sinusoidal sugere anemia fetal grave.|q-usprp2023-026,q-usp2023-037,q-iamspe2025-058,q-usprp2021-057]] [[Restrição de crescimento por insuficiência placentária aumenta a resistência na artéria umbilical; o feto pequeno com Doppler normal é apenas pequeno para a idade gestacional e nasce perto do termo.|q-iamspe2021-062,q-unesp2023-030,q-amrigs2022-042,q-usp2025-018]]`,
      fragmentos: [
        { id: "vit-anteparto", titulo: "Cardiotocografia e perfil biofísico", conferir: true, diretrizes: ["ms-alto-risco"],
          questoes: ["q-usp2022-097","q-usp2023-037","q-usprp2021-057","q-usprp2023-026","q-usprp2024-093","q-usprp2026-071","q-iamspe2025-058","q-usp2023-107"],
          casos: ["q-iamspe2025-058","q-usprp2024-093"],
          texto: `- **A lógica dos testes:** o feto bem oxigenado se mexe, acelera o coração quando se mexe e tem variabilidade. A hipóxia tira essas respostas aos poucos. **Cardiotocografia reativa** (acelerações, boa variabilidade) = **bem-estar fetal**. Se a mãe não sente o feto: **auscultar após estímulo**. {q-usp2023-037,q-usprp2021-057}
- **Não reativo não é sofrimento:** pode ser sono fetal. Complementa-se com o **perfil biofísico**: cardiotocografia, movimentos respiratórios, movimentos corporais, tônus e líquido, 2 pontos cada. Perfil alterado a termo (37 semanas) = **indução**. {q-usprp2023-026,q-usprp2026-071}
- **Traçado de alerta:** **sinusoidal** (ondas regulares, sem variabilidade) = anemia ou hipóxia grave, **alto risco de óbito**; patológico em hipertensa com 33 semanas = **cesárea imediata**. Taquicardia fetal com mãe febril: a causa é a febre, então **oxigênio, tratar a febre e manter a monitorização**. {q-iamspe2025-058,q-usprp2024-093,q-usp2022-097}
- **Placenta doente e feto pequeno a termo:** não há o que ganhar esperando: **não aguardar** o trabalho espontâneo. {q-usp2023-107}` },
        { id: "vit-crescimento", titulo: "Feto pequeno e restrição de crescimento", conferir: true, diretrizes: ["ms-alto-risco"],
          questoes: ["q-amrigs2022-042","q-iamspe2021-062","q-unesp2023-030","q-usp2025-018"],
          texto: `- **Pequeno não é sinônimo de doente.** Feto abaixo do percentil 10 pode ser **constitucionalmente pequeno** (PIG, Doppler normal) ou ter **restrição de crescimento** (placenta que falha: abaixo do p3, ou p10 com Doppler alterado). Ex.: p8 com Doppler normal = **PIG**. {q-unesp2023-030}
- **O Doppler mostra a placenta:** a placentação inadequada (vilosidades mal formadas) **aumenta a resistência na artéria umbilical**; a piora segue umbilical → cerebral média (centralização) → ducto venoso. {q-iamspe2021-062}
- **Quando nascer:** p3–10 sem comprometimento, parto **a partir de 39 semanas** (fontes de 37 a 39); Doppler normal (ex. adolescente com feto pequeno): **40 semanas**. {q-amrigs2022-042,q-usp2025-018}` },
      ],
    },
    {
      id: "armadilhas", titulo: "Armadilhas e divergências entre provas",
      introducao: `Aqui ficam as respostas que mudam de banca para banca ou que contrariam a diretriz atual. Em cada item, primeiro a regra que se deve aprender; depois, o que a prova cobrou. O gabarito nunca é alterado para caber no resumo.`,
      fragmentos: [
        { id: "arm-divergencias", titulo: "A regra e o que a prova cobrou", conferir: true,
          questoes: ["q-fmabc2023-062","q-unicamp2022-054","q-unesp2026-022","q-scmsp2023-073-ia","q-amrigs2022-042"],
          texto: `- Ácido fólico comum (0,4 mg) basta; a banca cobrou **metilfolato**. {q-fmabc2023-062}
- Óbito fetal anterior: investigar a causa; a banca escolheu **trombofilias** como resposta. {q-unicamp2022-054}
- HTLV contraindica a amamentação; o gabarito **liberou o aleitamento**. {q-unesp2026-022}
- A questão de vacina original foi anulada (dTpa "a partir de 28 semanas"); vale **20 semanas**. {q-scmsp2023-073-ia}
- Feto entre os percentis 3 e 10 com Doppler normal: as fontes vão de **37 a 39 semanas**; a prova pediu **39**. {q-amrigs2022-042}` },
      ],
    },
  ],
});
