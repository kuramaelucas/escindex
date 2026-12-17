/* resumos/parto-pretermo-e-rotura/resumo.js — resumo adaptativo de parto pré-termo e rotura prematura de
   membranas (dono do tema; trabalho-de-parto só resume): risco e prevenção (colo curto, progesterona,
   cerclagem), diagnóstico e conduta no trabalho de parto prematuro (corticoide, tocólise, magnésio,
   estreptococo), rotura de membranas (diagnóstico, latência, quando nascer) e corioamnionite.
   Molde e regras: resumos/LEIA-ME.md. Conferência: npm run resumo -- parto-pretermo-e-rotura */
(window.EscResumos = window.EscResumos || { lista: [], registrar(r){ this.lista.push(r); } }).registrar({
  id: "parto-pretermo-e-rotura",
  titulo: "Parto pré-termo e rotura prematura de membranas",
  assunto: "ass-partopretermo",
  criadoEm: "2026-11-19",
  fontes: [
    { id: "oms-corticoide-2022", texto: "OMS — WHO recommendations on antenatal corticosteroids for improving preterm birth outcomes (2022), iris.who.int", lidoEm: "2026-11-19" },
    { id: "oms-tocolise-2022", texto: "OMS — WHO recommendation on tocolytic therapy for improving preterm birth outcomes (2022), iris.who.int", lidoEm: "2026-11-19" },
    { id: "acog-rpmo", texto: "ACOG — Practice Bulletin nº 217: Prelabor rupture of membranes (2020)", lidoEm: null },
    { id: "febrasgo-prematuridade", texto: "FEBRASGO — Protocolos de prematuridade, colo curto e rotura prematura de membranas", lidoEm: null },
    { id: "acog-gbs", texto: "ACOG — Committee Opinion nº 797: Prevention of Group B Streptococcal Early-Onset Disease in Newborns (2020)", lidoEm: null },
  ],
  foraDoEscopo: [
    { motivo: "Desatualizadas (entram pelas reposições)", questoes: ["q-tp20231-087","q-sirio2021-074"] },
  ],
  doencas: [
    {
      id: "prevencao", titulo: "Risco e prevenção",
      introducao: `[[O parto prematuro espontâneo é o fim comum de inflamação ou infecção, distensão uterina, sangramento decidual e insuficiência do colo; o maior fator de risco é um parto prematuro anterior.|q-amrigs2021-050,q-famema2022-046]] [[O colo que encurta no segundo trimestre (abaixo de 25 mm no ultrassom transvaginal) mostra o processo antes das contrações; a progesterona vaginal mantém o colo e reduz o parto prematuro em quem tem colo curto ou prematuro anterior.|q-tp20241-085,q-fmabc2025-071,q-fmabc2024-073,q-uspsp3-059,q-unesp2022-025]] [[A cerclagem fecha mecanicamente o colo: indicada pela história (perdas indolores no segundo trimestre), pelo ultrassom (colo < 25 mm **antes de 24 semanas** em quem já teve parto prematuro antes de 34 semanas) ou pelo exame (colo já dilatando sem contração).|q-tp20232-087,q-unicampdis2025-081,q-sessp2026-064,q-tp20222-087,q-unicampdis2022-038]]

Veja também: **Trabalho de parto e parto** (assistência ao parto), **Pré-natal** (colo curto no rastreio), **Prematuridade** e **Desconforto respiratório do RN** (pediatria: o recém-nascido).`,
      fragmentos: [
        { id: "pre-colo", titulo: "Colo curto, progesterona e cerclagem", conferir: true, diretrizes: ["febrasgo-prematuridade"],
          figuras: [{ arquivo: "figuras/conduta.svg", legenda: "Esquema autoral: o que muda com a idade gestacional no trabalho de parto prematuro e na rotura de membranas." }],
          questoes: ["q-amrigs2021-050","q-famema2022-046","q-sessp2026-064","q-tp20222-087","q-tp20232-087","q-tp20241-085","q-unesp2022-025","q-unicampdis2022-038","q-unicampdis2025-081","q-uspsp3-059","q-fmabc2025-071","q-fmabc2024-073"],
          casos: ["q-uspsp3-059"],
          prosa: `[[O eco glandular endocervical visível ao ultrassom é sinal de colo preservado.|q-famema2022-046]]`,
          texto: `- **Quem tem risco:** o **maior fator de risco é parto pré-termo anterior**; depois, colo curto, gemelar e infecção. O colo que encurta no 2º trimestre avisa antes do sintoma, e o **eco glandular endocervical** visível no ultrassom é sinal de colo preservado (**menos** prematuridade). {q-amrigs2021-050,q-famema2022-046}
- **Progesterona vaginal:** prematuro anterior ou **colo curto** (< 25 mm) = **progesterona**, desde cedo. Colo curto que não foi visto no pré-natal deveria ter recebido progesterona. Em uso, com colo de 35 mm: **manter e seguir com ultrassom**. {q-fmabc2025-071,q-fmabc2024-073,q-tp20241-085,q-uspsp3-059,q-unesp2022-025}
- **Cerclagem: três indicações, por momento.** **Pela história** (insuficiência istmocervical: perdas **indolores** no 2º trimestre), feita com 12–14 semanas. **Pelo ultrassom**: colo < 25 mm antes de 24 semanas em quem já teve prematuro < 34 semanas. **De emergência**: colo dilatado ou afunilado com membranas no canal (ou pessário). {q-tp20232-087,q-unicampdis2025-081,q-sessp2026-064,q-tp20222-087,q-unicampdis2022-038}` },
      ],
    },
    {
      id: "tpp", titulo: "Trabalho de parto prematuro",
      introducao: `[[O diagnóstico exige contrações regulares que modificam o colo; contrações sem mudança, com colo longo no ultrassom ou fibronectina negativa, são falso trabalho de parto, e a gestante volta para casa.|q-famema2025-060,q-sessp2024-077,q-tp20251-090,q-unesp2025-025,q-sirio2021-074-ia]]

[[Entre 24 e 34 semanas, o corticoide (betametasona 12 mg IM, 2 doses em 24 horas) amadurece o pulmão e reduz hemorragia intraventricular e morte; a tocólise com nifedipino segura 48 horas para ele agir e para transferir, e não serve para levar a gestação ao termo.|q-tp20202-099,q-tp20212-091,q-tp20222-089,q-tp20231-090,q-tp20232-090,q-famerp2025-022,q-uspsp4-046]] [[Abaixo de 32 semanas, o sulfato de magnésio antes do parto protege o cérebro contra paralisia cerebral; e, sem cultura, faz-se a profilaxia do estreptococo do grupo B.|q-einstein2027-053,q-uspsp4-043]] [[Não se inibe o parto avançado (dilatação de 6–8 cm), nem com infecção, sofrimento fetal ou acima de 34 semanas.|q-famerp2026-029,q-unicamp2022-049,q-tp20231-087-ia]]`,
      fragmentos: [
        { id: "tpp-conduta", titulo: "Corticoide, tocólise e magnésio", conferir: false, diretrizes: ["oms-corticoide-2022","oms-tocolise-2022"],
          questoes: ["q-sirio2021-074-ia","q-famema2025-060","q-sessp2024-077","q-tp20202-099","q-tp20212-091","q-tp20222-089","q-tp20231-090","q-tp20232-090","q-tp20251-090","q-unesp2025-025","q-famerp2025-022","q-uspsp4-046","q-unicamp2022-049","q-tp20231-087-ia","q-uspsp4-043","q-famerp2026-029","q-einstein2027-053"],
          texto: `- **Primeiro, é trabalho de parto?** O diagnóstico exige **contrações ritmadas com mudança do colo**: aí se **interna**. Contrações sem mudança = **medir o colo ou dosar a fibronectina** antes de tocolisar (colo longo ou fibronectina negativa afastam). Contrações fracas com colo de 1–1,5 cm que não progride = **observação e alta**. {q-famema2025-060,q-sirio2021-074-ia,q-sessp2024-077,q-tp20251-090,q-unesp2025-025}
- **O objetivo é proteger o feto, não parar o parto para sempre:** a **tocólise** (de escolha, **bloqueador de canal de cálcio**, o nifedipino) ganha **48 horas** para o **corticoide** fazer efeito e para a transferência. Com 30–33 semanas e 3–4 cm: **nifedipino e corticoide**. Sem contração, com 29 semanas e 3 cm: **corticoide e acompanhamento**. Na gestante com covid, o corticoide de escolha é a **dexametasona**. {q-tp20212-091,q-famerp2025-022,q-tp20202-099,q-tp20222-089,q-tp20232-090,q-tp20231-090,q-uspsp4-046,q-tp20231-087-ia,q-unicamp2022-049}
- **Parto já em curso:** 8 cm = **parto vaginal com ausculta intermitente**; 6 cm com bolsa íntegra = **assistir o parto e ampicilina**. A profilaxia do estreptococo não espera a cultura: **coletar sem atrasar a penicilina**. {q-famerp2026-029,q-uspsp4-043,q-einstein2027-053}` },
      ],
    },
    {
      id: "rotura", titulo: "Rotura prematura de membranas",
      introducao: `[[O diagnóstico é clínico: líquido saindo pelo colo ao exame especular (com tosse ou Valsalva); pH alcalino (nitrazina), cristalização em folha de samambaia e ultrassom com pouco líquido ajudam na dúvida. O toque vaginal se evita, porque leva bactérias e encurta a latência.|q-famerp2024-040,q-famema2023-056,q-amrigs2020-042]]

[[Antes de 34 semanas, sem infecção nem trabalho de parto, a conduta é expectante: internar, corticoide, antibiótico de latência (ampicilina e azitromicina), que prolonga a gestação e reduz infecção neonatal, e vigilância de infecção; magnésio se o parto vier antes de 32. A partir de 34 semanas, induz-se o parto com profilaxia do estreptococo.|q-simepm89-026,q-einstein2023-057,q-tp20212-092,q-tp20251-088,q-famerp2023-040,q-fmabc2022-075,q-uspsp2-043,q-tp20202-097,q-tp20231-088]] [[Quanto menor a idade gestacional, maior o tempo até o parto (latência).|q-fmabc2023-070]]`,
      fragmentos: [
        { id: "rot-diagnostico", titulo: "Confirmar a rotura",
          questoes: ["q-amrigs2020-042","q-famema2023-056","q-famerp2024-040"],
          texto: `- **Diagnóstico clínico:** **exame especular** e inspeção mostram líquido saindo do colo (com Valsalva). Os testes ajudam na dúvida: **nitrazina** (o pH da vagina é 4–4,5 e o do líquido, 7–7,5; a fita fica azul acima de **6,5**, e um pH "maior que 3" **não ajuda**), cristalização em folha de samambaia e testes de proteínas do líquido (IGFBP-1, PAMG-1). {q-famerp2024-040,q-famema2023-056,q-amrigs2020-042}` },
        { id: "rot-conduta", titulo: "Expectante ou nascer", conferir: false, diretrizes: ["oms-corticoide-2022","acog-rpmo"],
          questoes: ["q-tp20202-097","q-tp20212-092","q-tp20231-088","q-tp20232-088","q-tp20241-086","q-tp20251-088","q-tp20252-060","q-tp20261-104","q-unesp2021-021","q-unesp2024-023","q-famerp2023-040","q-famerp2022-048","q-unicamp2023-052","q-unicampdis2024-103","q-uspsp2-043","q-simepm89-026","q-fmabc2022-075","q-fmabc2023-070","q-einstein2023-057"],
          texto: `- **A decisão pesa a prematuridade contra a infecção.** Sem infecção e **antes de 34 semanas**, ficar com o feto dentro vale mais: **internar, corticoide e antibiótico de latência** (**ampicilina e azitromicina**), que prolonga o tempo até o parto. Antes do corticoide, **afastar corioamnionite**. Quanto mais cedo a rotura, **mais longa a latência**. {q-simepm89-026,q-tp20212-092,q-tp20251-088,q-famerp2023-040,q-unicamp2022-052,q-einstein2023-057,q-fmabc2022-075,q-fmabc2023-070,q-famerp2022-048}
- **Se ela entra em trabalho de parto:** com 30–31 semanas, **magnésio** (neuroproteção abaixo de 32), **corticoide e profilaxia** do estreptococo; com 32, **corticoide e profilaxia**; com 32 semanas, 4 cm e pouco líquido, **evolução espontânea e penicilina**. {q-tp20252-060,q-unesp2021-021,q-unicampdis2024-103,q-unesp2024-023,q-tp20232-088}
- **A partir de 34 semanas** a prematuridade pesa menos que a infecção: **indução e penicilina**. Com 33 semanas, uma banca induziu a multípara com 4 cm. {q-tp20202-097,q-tp20231-088,q-uspsp2-043,q-tp20241-086,q-tp20261-104}` },
        { id: "rot-corio", titulo: "Corioamnionite",
          questoes: ["q-uspsp5-047","q-sirio2026-071","q-fmabc2021-058"],
          prosa: `[[Febre, taquicardia materna ou fetal, útero doloroso, líquido fétido e leucocitose são infecção intra-amniótica: antibiótico e nascimento, em qualquer idade gestacional, de preferência por via vaginal; não se dá tocólise.|q-uspsp5-047,q-sirio2026-071,q-fmabc2021-058]]`,
          texto: `- **Infecção intra-amniótica:** febre, taquicardia materna ou fetal, **útero doloroso**, líquido **fétido** ou purulento, leucocitose e PCR alta. O útero passou a ser pior que o lado de fora: **antibiótico e nascimento em qualquer idade gestacional** (com 29 semanas, também magnésio), de preferência por via vaginal, **sem tocólise**. {q-uspsp5-047,q-sirio2026-071,q-fmabc2021-058}` },
      ],
    },
    {
      id: "armadilhas", titulo: "Armadilhas e divergências entre provas",
      introducao: `Aqui ficam as respostas que mudam de banca para banca ou que contrariam a diretriz atual. Em cada item, primeiro a regra que se deve aprender; depois, o que a prova cobrou. O gabarito nunca é alterado para caber no resumo.`,
      fragmentos: [
        { id: "arm-divergencias", titulo: "A regra e o que a prova cobrou", conferir: true,
          questoes: ["q-tp20241-086","q-tp20261-104","q-sirio2021-074-ia"],
          texto: `- Rotura sem infecção abaixo de 34 semanas: **expectante com corticoide e latência**; a prova induziu com **33 semanas**. {q-tp20241-086,q-tp20261-104}
- A questão original indicava atosibana e magnésio sem confirmar trabalho de parto; o certo é **medir o colo antes**. {q-sirio2021-074-ia}` },
      ],
    },
  ],
});
