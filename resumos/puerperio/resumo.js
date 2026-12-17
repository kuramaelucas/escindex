/* resumos/puerperio/resumo.js — resumo adaptativo de puerpério: involução e lóquios, lactação, infecção
   puerperal (endometrite), mama (fissura, ingurgitamento, mastite, abscesso), transtornos psiquiátricos do
   pós-parto, hemorragia pós-parto (resumo; dono: sangramentos-na-gestacao), trombose e lacerações.
   Molde e regras: resumos/LEIA-ME.md. Conferência: npm run resumo -- puerperio */
(window.EscResumos = window.EscResumos || { lista: [], registrar(r){ this.lista.push(r); } }).registrar({
  id: "puerperio",
  titulo: "Puerpério",
  assunto: "ass-puerperio",
  criadoEm: "2026-11-19",
  fontes: [
    { id: "oms-hpp", texto: "OMS/FIGO/ICM — Consolidated guidelines for the prevention, diagnosis and treatment of postpartum haemorrhage (2025), iris.who.int", lidoEm: "2026-11-19" },
    { id: "ms-aleitamento", texto: "Ministério da Saúde — Saúde da criança: aleitamento materno e alimentação complementar (Cadernos de Atenção Básica nº 23, 2015)", lidoEm: null },
    { id: "ms-alto-risco", texto: "Ministério da Saúde — Manual de Gestação de Alto Risco (2022): infecção puerperal", lidoEm: null },
  ],
  foraDoEscopo: [],
  doencas: [
    {
      id: "fisiologia", titulo: "Involução e lactação",
      introducao: `[[Depois do parto o útero involui: está na altura do umbigo logo após e deixa de ser palpável no abdome por volta de 10 a 14 dias. Os lóquios mudam com a cicatrização do leito placentário: rubros (sangue) nos primeiros dias, serosos depois e brancos (alba, com leucócitos) a partir do 10º dia.|q-sessp2023-060,q-amrigs2025-052]]

[[Na gestação, a progesterona e o lactogênio placentário bloqueiam o efeito da prolactina nos alvéolos; quando a placenta sai, a progesterona despenca e o leite desce. A sucção libera prolactina (produção) e ocitocina (ejeção).|q-sirio2022-069,q-famema2021-041]]

Veja também: **Sangramentos na gestação** (dono da hemorragia pós-parto), **Contracepção** (métodos no pós-parto), **Diabetes na gestação** (reclassificação), **Puericultura** (pediatria: aleitamento do lado do bebê).`,
      fragmentos: [
        { id: "fis-involucao", titulo: "Lóquios, útero e mama",
          questoes: ["q-sessp2023-060","q-amrigs2025-052","q-sirio2022-069","q-famema2021-041"],
          texto: `- **O útero volta ao tamanho em semanas, e os lóquios contam a cicatrização:** logo após o parto o fundo fica perto do umbigo e desce ~1 cm por dia, até **não ser mais palpável** por volta da 2ª semana (10º dia com útero não palpável e lóquios normais: **tranquilizar**). Os lóquios passam de **rubros** (sangue, primeiros dias) a **serosos** e a **alba** (esbranquiçado, com leucócitos) por volta do **10º dia**. {q-amrigs2025-052,q-sessp2023-060}
- **Por que o leite só desce depois do parto:** na gestação, a prolactina já está alta, mas a **progesterona e o lactogênio placentário bloqueiam** sua ação na mama. Com a saída da placenta, esses hormônios caem e a lactação começa; a ocitocina faz a ejeção na sucção. A mama gestante ganha uma rede venosa visível, a **rede de Haller**. {q-sirio2022-069,q-famema2021-041}` },
      ],
    },
    {
      id: "infeccao", titulo: "Infecção puerperal",
      introducao: `[[A endometrite é a infecção do leito placentário por bactérias da vagina e do intestino (aeróbias e anaeróbias, polimicrobiana); a cesárea, sobretudo após trabalho de parto longo e bolsa rota, é o maior fator de risco.|q-unesp2026-028,q-amrigs2024-052,q-tp20251-084]] [[O quadro é febre a partir do 2º–3º dia, lóquios fétidos e o útero da **tríade de Bumm**: amolecido, doloroso e acima do esperado (subinvoluído), porque o miométrio inflamado não contrai.|q-iamspe2023-062,q-amrigs2021-045,q-unicampdis2023-039,q-tp20202-096]] [[O tratamento é venoso e cobre anaeróbios: clindamicina com gentamicina, compatível com a amamentação; sem melhora em 48–72 horas, pensar em abscesso, tromboflebite pélvica séptica ou restos.|q-sessp2024-074,q-unesp2022-021,q-usprp2025-043,q-scmsp2025-073,q-amrigs2025-053]]`,
      fragmentos: [
        { id: "inf-endometrite", titulo: "Endometrite: quadro e tratamento", conferir: true, diretrizes: ["ms-alto-risco"],
          figuras: [{ arquivo: "figuras/febre.svg", legenda: "Esquema autoral: as três fontes de febre e dor no puerpério e a conduta de cada uma." }],
          questoes: ["q-usp2025-021","q-usprp2025-043","q-amrigs2024-052","q-amrigs2025-053","q-amrigs2021-045","q-iamspe2023-062","q-sessp2024-074","q-tp20202-096","q-tp20251-084","q-tp20252-099","q-unesp2022-021","q-unesp2025-026","q-unesp2026-028","q-unicampdis2023-039","q-scmsp2025-073"],
          casos: ["q-usp2025-021"],
          prosa: `[[Febrícula isolada, com útero involuindo e exames normais, só pede observar a curva térmica.|q-unesp2025-026]] [[Endometrite com hipotensão é sepse: volume e antibiótico de amplo espectro.|q-tp20252-099]]`,
          texto: `- **Febre no puerpério: primeiro, separar o que é infecção.** Febrícula isolada (37,9 °C) com útero involuindo e exames normais = **observar a curva térmica**. A fonte mais comum de infecção é o útero; as outras são mama, ferida, urina e trombose. {q-unesp2025-026}
- **Endometrite:** a cesárea é o maior fator de risco. **Tríade de Bumm**: útero **doloroso, amolecido e hipoinvoluído**, com **lóquios fétidos**; às vezes com útero já abaixo do umbigo. {q-tp20251-084,q-unicampdis2023-039,q-amrigs2024-052,q-iamspe2023-062,q-amrigs2021-045}
- **Tratamento pela flora:** a infecção vem da flora vaginal e é **polimicrobiana** (aeróbios e anaeróbios). Por isso o esquema é **clindamicina + gentamicina EV**, que pode ser usado amamentando (inclusive no 8º dia de cesárea com o exame da imagem). Com hipotensão é **sepse**: volume e antibiótico de amplo espectro. {q-unesp2026-028,q-sessp2024-074,q-tp20202-096,q-unesp2022-021,q-usprp2025-043,q-scmsp2025-073,q-amrigs2025-053,q-usp2025-021,q-tp20252-099}` },
      ],
    },
    {
      id: "mama", titulo: "Amamentação e mama puerperal",
      introducao: `[[Quase toda dor e fissura no mamilo vem de pega errada: o bebê abocanha só o mamilo, que é esmagado contra o palato. Corrigir a pega e a posição resolve e previne ingurgitamento e mastite.|q-amrigs2025-054,q-unesp2026-030,q-usprp2021-059,q-sirio2027-052]] [[Leite parado vira mastite: mama vermelha, dolorosa, febre; o agente é o *Staphylococcus aureus* que entra pela fissura. O tratamento é manter a mamada em livre demanda (sem parar, e sem ordenha excessiva nem massagem vigorosa, que pioram o edema), analgésico e, se não melhorar em 24 horas ou houver febre, antibiótico; abscesso se drena.|q-sessp2024-075,q-unicamp2022-055,q-udisc20262-097,q-scmsp2022-056]]`,
      fragmentos: [
        { id: "mam-problemas", titulo: "Pega, fissura, mastite e abscesso", conferir: true, diretrizes: ["ms-aleitamento"],
          questoes: ["q-usprp2021-059","q-amrigs2025-054","q-sessp2023-059","q-sessp2024-075","q-unesp2026-030","q-unicamp2022-055","q-udisc20262-097","q-sirio2025-080","q-sirio2027-052","q-sirio2022-055","q-scmsp2022-056"],
          casos: ["q-usprp2021-059","q-scmsp2022-056"],
          prosa: `[[Mamilo brilhante, dolorido, com o bebê com placas na boca é candidíase: nistatina para os dois.|q-sirio2022-055]] [[A translactação leva leite por sonda junto ao mamilo enquanto o prematuro suga, e mantém a produção.|q-sirio2025-080]] [[Na mãe com HIV, a lactação se inibe com cabergolina; enfaixar não basta.|q-sessp2023-059]]`,
          texto: `- **Quase todo problema da mama começa na pega:** dor, fissura e hiperemia do mamilo = corrigir **pega e posição**, com analgésico e ordenha se preciso, e começar pela **mama não afetada**. {q-amrigs2025-054,q-unesp2026-030,q-usprp2021-059,q-sirio2027-052}
- **Do leite parado à infecção e ao abscesso:** o leite que não sai (ingurgitamento) inflama, e a fissura deixa entrar o ***Staphylococcus aureus***. A **mastite** se trata mantendo a mama esvaziada (a prova deu esvaziar e hidratar; hoje, ABM 2022, mamada em livre demanda sem ordenha excessiva), analgésico e, sem melhora ou com infecção, **antibiótico oral, mantendo a amamentação**. Febre com **coleção** = **abscesso**: drenagem. {q-sessp2024-075,q-unicamp2022-055,q-udisc20262-097,q-scmsp2022-056}
- **Outras situações:** mamilo brilhante e friável **com placas na boca do bebê** = candidíase, **nistatina na mãe e no bebê** (sem sinal no bebê, rever pega, trauma e vasoespasmo antes). Prematuro com sucção fraca = **translactação** (sonda junto ao mamilo). Mãe com **HIV** = **inibir a lactação** com cabergolina (enfaixar não basta). {q-sirio2022-055,q-sirio2025-080,q-sessp2023-059}` },
      ],
    },
    {
      id: "psiquiatria", titulo: "Transtornos mentais do pós-parto",
      introducao: `[[A queda brusca de estrogênio e progesterona, o sono cortado e a nova responsabilidade explicam o baby blues: choro e labilidade nos primeiros dias, que somem até 2 semanas sem tratamento.|q-adap21-059,q-famema2025-087,q-amrigs2020-050]] [[Se dura mais de 2 semanas, com perda de prazer, culpa, dificuldade com o bebê ou ideias de morte, é depressão pós-parto: rede de apoio, psicoterapia e sertralina, compatível com a amamentação.|q-usp2026-096,q-uspsp5-048,q-tp20202-041]] Confusão, delírio e alucinação são psicose puerperal, emergência psiquiátrica.`,
      fragmentos: [
        { id: "psi-depressao", titulo: "Baby blues, depressão e psicose",
          questoes: ["q-adap21-059","q-usp2025-015","q-usp2026-096","q-amrigs2020-050","q-famema2025-087","q-tp20202-041","q-uspsp5-048"],
          texto: `- **Três quadros, pelo tempo e pela gravidade:** **baby blues** (disforia leve, comum, nas primeiras 2 semanas, que passa sozinha: **acolher**; ex. 10º dia com Edimburgo 8 e sem ideia de morte); **depressão pós-parto** (sintomas que duram mais de 2 semanas e prejudicam o cuidado); **psicose puerperal** (rara, começa nos primeiros dias, com delírio: emergência). A tristeza transitória **não leva** necessariamente à depressão. {q-adap21-059,q-famema2025-087,q-amrigs2020-050}
- **Depressão pós-parto se trata, amamentando:** distanciamento do bebê com 4 semanas, ou ideação passiva com 7 semanas = **sertralina** (passa pouco ao leite). Mãe abatida na consulta do recém-nascido = **acionar a rede de apoio**. Sintomas graves com isolamento desde a gestação = **depressão psicótica**. {q-usp2026-096,q-uspsp5-048,q-tp20202-041,q-usp2025-015}` },
      ],
    },
    {
      id: "hemorragia", titulo: "Hemorragia no pós-parto imediato",
      introducao: `Este capítulo resume o que as provas de puerpério cobram; o tema completo está em **Sangramentos na gestação**. [[A causa mais comum é a atonia (útero mole, acima do umbigo); útero contraído com sangramento aponta laceração; placenta incompleta, restos; e, por último, coagulopatia.|q-sessp2026-065,q-fmabc2026-066,q-usprp2026-077,q-einstein2022-052,q-iamspe2026-054,q-fmabc2022-077]] [[O primeiro passo é medir a perda, calcular o índice de choque e pedir ajuda; o pacote inicial é massagem, ocitocina venosa, tranexâmico em até 3 horas e cristaloide.|q-einstein2025-046,q-tp20212-082,q-udisc20262-085,q-simepm89-030,q-unesp2026-026,q-uspsp1-089,q-famema2021-060]]`,
      fragmentos: [
        { id: "hem-conduta", titulo: "Causas e escalonamento", conferir: false, diretrizes: ["oms-hpp"],
          questoes: ["q-usprp2024-098","q-usprp2025-049","q-usprp2026-077","q-iamspe2025-059","q-iamspe2026-054","q-iamspe2026-059","q-famema2021-059","q-famema2021-060","q-sessp2026-065","q-tp20212-082","q-unesp2026-026","q-unicampdis2022-041","q-unicampdis2024-041","q-udisc20262-085","q-uspsp1-089","q-simepm89-030","q-fmabc2022-077","q-fmabc2026-066","q-einstein2022-052","q-einstein2023-050","q-einstein2025-046"],
          casos: ["q-iamspe2026-059"],
          prosa: `[[Sem resposta ao pacote, misoprostol e balão; depois, suturas compressivas (B-Lynch), ligadura das hipogástricas abaixo dos ramos posteriores, e histerectomia, que é a primeira escolha no acretismo.|q-usprp2024-098,q-iamspe2026-059,q-iamspe2025-059,q-unicampdis2024-041,q-einstein2023-050]] [[A ergometrina contrai o útero, mas é proibida na hipertensa.|q-usprp2025-049]]`,
          texto: `- **Prevenir:** **ocitocina 10 UI IM em todo parto**. O risco cresce com o útero distendido e cansado: **macrossomia, polidrâmnio e parto taquitócico**. {q-famema2021-059,q-fmabc2022-077}
- **Organizar:** estimar a perda, calcular o **índice de choque** e **pedir ajuda**. Pensar nos 4 Ts: útero mole = **tônus**; **útero contraído** que sangra = **trauma**, fazer **exame especular** e revisar o canal; útero que não involui com sangramento = **tecido** (restos: revisar a cavidade e curetar). {q-einstein2025-046,q-usprp2026-077,q-einstein2022-052,q-iamspe2026-054,q-unicampdis2022-041}
- **Atonia, em degraus:** **1º massagem uterina** (bimanual) + **ocitocina EV** + **ácido tranexâmico 1 g EV em 10 min**, junto do primeiro uterotônico, e volume. **2º** outros uterotônicos: **misoprostol** e metilergometrina (**proibida na hipertensa**, porque contrai também os vasos; uma banca a usou com hemácias no índice de choque de 1,4). **3º balão** intrauterino. {q-sessp2026-065,q-tp20212-082,q-fmabc2026-066,q-udisc20262-085,q-unesp2026-026,q-simepm89-030,q-famema2021-060,q-uspsp1-089,q-usprp2024-098,q-usprp2025-049}
- **Cirurgia, do mais conservador ao definitivo:** **sutura de B-Lynch**; ligadura das hipogástricas abaixo dos ramos posteriores (preserva **glútea superior, iliolombar e sacral lateral**); **histerectomia**, que é a 1ª escolha quando não há plano de clivagem (acretismo). {q-iamspe2026-059,q-iamspe2025-059,q-unicampdis2024-041,q-einstein2023-050}` },
      ],
    },
    {
      id: "outras", titulo: "Trombose e lacerações",
      introducao: `[[O puerpério é o período de maior risco de trombose: hipercoagulabilidade, estase e lesão vascular; cesárea, obesidade e idade somam risco, e panturrilha edemaciada e dolorosa com dispneia aponta trombose venosa com embolia pulmonar.|q-adap24-039]] [[As lacerações perineais se graduam pela profundidade: 3A atinge menos da metade do esfíncter externo, 3B mais da metade, 3C também o interno; 4º grau chega à mucosa retal.|q-sirio2025-070]]`,
      fragmentos: [
        { id: "out-tev", titulo: "Tromboembolismo e grau das lacerações",
          questoes: ["q-adap24-039","q-sirio2025-070"],
          texto: `- **Trombose:** o puerpério é o período de maior risco (hipercoagulabilidade, estase e lesão vascular da cesárea). Obesa pós-cesárea com panturrilha dolorosa e dispneia = **tromboembolismo pulmonar**. {q-adap24-039}
- **Lacerações, por profundidade:** **1º grau** pele e mucosa; **2º** músculos do períneo; **3º** esfíncter anal (**3A** < 50% do externo, **3B** > 50% do externo, **3C** **externo e interno**); **4º** chega à mucosa anal. {q-sirio2025-070}` },
      ],
    },
    {
      id: "armadilhas", titulo: "Armadilhas e divergências entre provas",
      introducao: `Aqui ficam as respostas que mudam de banca para banca ou que contrariam a diretriz atual. Em cada item, primeiro a regra que se deve aprender; depois, o que a prova cobrou. O gabarito nunca é alterado para caber no resumo.`,
      fragmentos: [
        { id: "arm-divergencias", titulo: "A regra e o que a prova cobrou", conferir: true,
          questoes: ["q-usprp2025-049","q-unicamp2022-055"],
          texto: `- Atonia com choque: o pacote começa por **ocitocina, tranexâmico e massagem**; a banca pulou para **metilergometrina e hemácias**. {q-usprp2025-049}
- Mastite costuma começar por esvaziamento e analgésico, e o antibiótico entra sem melhora em 24 h; a prova já indicou **antibiótico oral**. {q-unicamp2022-055}` },
      ],
    },
  ],
});
