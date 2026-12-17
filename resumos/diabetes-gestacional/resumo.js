/* resumos/diabetes-gestacional/resumo.js — resumo adaptativo de hiperglicemia na gestação: fisiopatologia,
   rastreio e diagnóstico (glicemia de jejum no 1º trimestre, TOTG 75 g, diabetes diagnosticado na gestação),
   metas e tratamento (dieta, insulina, metformina), diabetes pré-gestacional e malformações, parto,
   recém-nascido e reclassificação no pós-parto. Molde e regras: resumos/LEIA-ME.md.
   Conferência: npm run resumo -- diabetes-gestacional */
(window.EscResumos = window.EscResumos || { lista: [], registrar(r){ this.lista.push(r); } }).registrar({
  id: "diabetes-gestacional",
  titulo: "Diabetes na gestação",
  assunto: "ass-dmg",
  criadoEm: "2026-11-19",
  fontes: [
    { id: "opas-dmg-2017", texto: "OPAS/Ministério da Saúde/FEBRASGO/SBD — Rastreamento e diagnóstico de diabetes mellitus gestacional no Brasil (2017), iris.paho.org", lidoEm: "2026-11-19" },
    { id: "febrasgo-dmg", texto: "OPAS/MS/FEBRASGO/SBD — Tratamento do diabetes mellitus gestacional no Brasil (2019)", lidoEm: null },
    { id: "acog-dmg", texto: "ACOG — Gestational diabetes mellitus (Practice Bulletin 190, atualização clínica de julho/2024)", lidoEm: null },
    { id: "sbd-2025", texto: "SBD — Diretriz da Sociedade Brasileira de Diabetes, capítulo de diabetes na gestação (2025)", lidoEm: null },
  ],
  foraDoEscopo: [
    { motivo: "Anuladas (entram pelas reposições)", questoes: ["q-scmsp2023-079","q-unesp2021-024"] },
  ],
  doencas: [
    {
      id: "diagnostico", titulo: "Fisiopatologia e diagnóstico",
      introducao: `[[A placenta produz hormônios contrainsulínicos (lactogênio placentário, progesterona, cortisol) que crescem a partir do segundo trimestre, para desviar glicose ao feto; quem não consegue aumentar a insulina na mesma medida fica hiperglicêmica — é o diabetes gestacional, que some quando a placenta sai e marca o risco de diabetes tipo 2 no futuro.|q-famema2021-057,q-iamspe2025-060]] [[A glicose atravessa a placenta e a insulina não: o feto responde com hiperinsulinismo, que é hormônio de crescimento — macrossomia, polidrâmnio, e hipoglicemia ao nascer quando a glicose materna para de chegar.|q-fmabc2021-060,q-uspsp4-041,q-unicampdis2025-035]]

[[No Brasil, toda gestante faz glicemia de jejum na primeira consulta (antes de 20 semanas): 92 a 125 mg/dL já é diabetes gestacional; 126 ou mais (ou glicada ≥ 6,5%, ou glicemia ao acaso ≥ 200 com sintomas) é diabetes diagnosticado na gestação (overt), que já existia antes; abaixo de 92, faz o TOTG de 75 g entre 24 e 28 semanas.|q-scmsp2023-079-ia,q-sessp2026-067,q-sirio2027-063,q-unesp2023-021,q-fmabc2022-071,q-sirio2022-070]] [[No TOTG, um valor basta: jejum ≥ 92, 1 hora ≥ 180 ou 2 horas ≥ 153 é diabetes gestacional; jejum ≥ 126 ou 2 horas ≥ 200 é overt.|q-020,q-adap22-033,q-einstein2027-071,q-iamspe2026-055,q-sirio2025-076]]

Veja também: **Diabetes** (clínica médica: tipos 1 e 2, insulinas), **Prematuridade** (pediatria: hipoglicemia do filho de mãe diabética), **Pré-natal**.`,
      fragmentos: [
        { id: "dia-jejum", titulo: "Glicemia de jejum no início do pré-natal", conferir: false, diretrizes: ["opas-dmg-2017"],
          figuras: [{ arquivo: "figuras/diagnostico.svg", legenda: "Esquema autoral: o rastreio em duas etapas e os pontos de corte." }],
          questoes: ["q-unifesp2023-056","q-unifesp2025-072","q-scmsp2021-074","q-scmsp2022-058","q-scmsp2023-079-ia","q-unesp2021-024-ia","q-amrigs2020-041","q-iamspe2025-060","q-unesp2023-021","q-famema2023-054","q-sessp2026-067","q-tp20222-086","q-unesp2025-024","q-unesp2026-023","q-famerp2023-038","q-uspsp4-047","q-simepm89-021","q-sirio2027-063","q-sirio2022-070","q-fmabc2022-071","q-usprp2024-097"],
          texto: `- **Três situações diferentes:** **diabetes gestacional** é a hiperglicemia que surge porque os hormônios da placenta (lactogênio placentário, cortisol, progesterona) criam **resistência à insulina** na 2ª metade da gestação, e o pâncreas não compensa. **Diabetes diagnosticado na gestação (overt)** é o que já cumpre **critério de diabetes fora da gravidez**: jejum ≥ 126, glicada ≥ 6,5% ou glicemia ao acaso ≥ 200 (ex. 210). **Pré-gestacional** é o diabetes já conhecido. {q-iamspe2025-060,q-fmabc2022-071,q-sirio2022-070}
- **Jejum na 1ª consulta (critério IADPSG):** **< 92** = normal por enquanto, **sem exames adicionais** agora e **TOTG 75 g com 24–28 semanas**. **92 a 125** = **diabetes gestacional** já (jejum 112 com 12 semanas; 94 com macrossomia anterior), e se começa **dieta, atividade física e glicemias** de jejum e pós-prandiais. **≥ 126**, ou glicada 6,8% (ex. jejum 116 e 108) = **diabetes, não gestacional**, a tratar como tal; uma banca tratou a glicada de 6,8% só com dieta e atividade. {q-scmsp2023-079-ia,q-unifesp2025-072,q-unesp2023-021,q-famerp2023-038,q-unifesp2023-056,q-sessp2026-067,q-sirio2027-063,q-scmsp2021-074,q-simepm89-021,q-amrigs2020-041,q-famema2023-054,q-scmsp2022-058,q-unesp2025-024,q-uspsp4-047,q-unesp2026-023,q-usprp2024-097,q-tp20222-086,q-unesp2021-024-ia}` },
        { id: "dia-totg", titulo: "TOTG de 75 g", conferir: false, diretrizes: ["opas-dmg-2017"],
          questoes: ["q-020","q-adap22-033","q-iamspe2021-060","q-iamspe2026-055","q-famema2021-057","q-sessp2026-086","q-unicamp2023-051","q-uspsp3-052","q-sirio2025-076","q-fmabc2026-062","q-einstein2023-058","q-einstein2027-071","q-tp20212-084","q-unicampdis2025-035"],
          prosa: `[[Feto no percentil 97 com polidrâmnio pede o TOTG, mesmo fora da janela.|q-unicampdis2025-035]] [[O TOTG feito antes de 24 semanas não substitui o da janela; a glicemia de jejum da primeira consulta é que vale nessa fase.|q-uspsp3-052,q-einstein2023-058]]`,
          texto: `- **Por que 24–28 semanas:** é quando a resistência à insulina já apareceu e ainda dá tempo de tratar. Com viabilidade, **toda gestante** faz o jejum no início e o **TOTG** na janela. O TOTG feito antes (21 semanas) não substitui o da janela: nessa fase vale a **glicemia de jejum** do início. Fora da janela, um feto P97 com polidrâmnio também pede **TOTG**. {q-iamspe2021-060,q-uspsp3-052,q-einstein2023-058,q-unicampdis2025-035}
- **Pontos de corte: jejum ≥ 92, 1 h ≥ 180, 2 h ≥ 153.** **Um valor alterado basta** (glicemia 95 com 27 semanas = diabetes gestacional, com risco de DM2 depois). Dieta e atividade começam **já**. Se algum valor atinge critério de diabetes (ex. 2 h de 200), é **overt**. Jejum ≥ 126 já é diagnóstico e **não** vai ao TOTG. {q-020,q-adap22-033,q-einstein2027-071,q-unicamp2023-051,q-fmabc2026-062,q-tp20212-084,q-famema2021-057,q-sessp2026-086,q-sirio2025-076,q-iamspe2026-055}` },
      ],
    },
    {
      id: "tratamento", titulo: "Metas e tratamento",
      introducao: `[[As metas são jejum abaixo de 95 mg/dL, 1 hora após as refeições abaixo de 140 e 2 horas abaixo de 120; elas existem para tirar o feto do hiperinsulinismo.|q-sirio2021-077,q-didepm-008]] [[Dieta e atividade física controlam a maioria; se mais de 30% das medidas ficam fora da meta em 1 a 2 semanas, ou se o feto já cresce demais (circunferência abdominal ≥ percentil 75), entra a insulina, que não atravessa a placenta.|q-adap25-072,q-unifesp2022-038,q-tp20231-086,q-tp20241-084,q-uspsp5-040,q-scmsp2025-064]] [[A insulina se ajusta pelo horário que falha: jejum alto, aumenta a NPH da noite; pós-prandial alto, a regular (ou rápida) da refeição anterior.|q-udisc20262-081,q-usprp2026-074]]

[[Hipoglicemias e queda da necessidade de insulina no fim da gestação sugerem que a placenta está falhando (menos hormônio contrainsulínico).|q-unifesp2022-033,q-unicampdis2024-038]]`,
      fragmentos: [
        { id: "tra-insulina", titulo: "Quando e como usar insulina", conferir: true, diretrizes: ["febrasgo-dmg","acog-dmg"],
          questoes: ["q-adap25-072","q-unifesp2022-038","q-scmsp2025-064","q-usp2025-013","q-usprp2023-030","q-usprp2026-074","q-iamspe2022-061","q-tp20202-095","q-tp20231-086","q-tp20232-086","q-tp20241-084","q-tp20261-047","q-unesp2022-022","q-unesp2022-023","q-unicamp2022-053","q-udisc20262-081","q-uspsp5-040","q-sirio2021-077","q-didepm-008"],
          casos: ["q-tp20232-086","q-scmsp2025-064"],
          prosa: `[[A metformina atravessa a placenta e é alternativa quando a insulina não é possível.|q-usprp2023-030]] [[Glicemias muito altas com infecção pedem internação para iniciar insulina.|q-unicamp2022-053]]`,
          texto: `- **Metas:** jejum **< 95**, 1 h **< 140**, 2 h **< 120**. Perfil dentro da meta = **manter dieta e atividade**. {q-sirio2021-077,q-didepm-008,q-iamspe2022-061}
- **Insulina quando a dieta não basta, ou quando o feto mostra o excesso.** A glicose passa ao feto, a insulina não: o feto produz a própria insulina, cresce demais e acumula líquido. Por isso entram **insulina**: jejum acima da meta, muitos valores fora (42,8% alterados: **internar**, insulina e vitalidade), **feto grande** (P90–97) mesmo com médias aceitáveis, ou líquido aumentado (insulina e parto a partir de 37 semanas). {q-adap25-072,q-unifesp2022-038,q-tp20202-095,q-tp20231-086,q-tp20232-086,q-tp20261-047,q-usp2025-013,q-scmsp2025-064,q-tp20241-084,q-uspsp5-040,q-unesp2022-022,q-unesp2022-023}
- **Ajuste por horário:** a **NPH da noite** controla o jejum (jejum 110 com pós-prandiais bons: **aumentar a NPH noturna**); a regular, a refeição seguinte. {q-udisc20262-081,q-usprp2026-074}
- **Metformina** atravessa a placenta e é **alternativa** quando a insulina não é possível (uma banca a escolheu como terapia farmacológica). Glicemias de 220 com infecção (síndrome gripal) = **internar para insulina**. {q-usprp2023-030,q-unicamp2022-053}` },
        { id: "tra-placenta", titulo: "Hipoglicemia no fim da gestação",
          questoes: ["q-unifesp2022-033","q-unicampdis2024-038"],
          texto: `- **Hipoglicemias a partir de 35 semanas,** em quem usa insulina, podem significar que a placenta envelhece e produz menos hormônio contrainsulínico: pensar em **insuficiência placentária** e avaliar vitalidade e crescimento (o achado sozinho não indica o parto). {q-unifesp2022-033,q-unicampdis2024-038}` },
      ],
    },
    {
      id: "pregestacional", titulo: "Diabetes pré-gestacional",
      introducao: `[[No diabetes que já existia, o perigo começa na organogênese: a glicose alta nas primeiras 8 semanas causa malformações (cardiopatia, defeito de tubo neural, regressão caudal), proporcionais à glicada; por isso a gestação se planeja com glicada abaixo de 6,5%.|q-fmabc2023-065,q-sessp2024-080,q-einstein2025-048]] [[Na gestação, morfológico detalhado e ecocardiograma fetal entre 20 e 28 semanas, AAS para prevenir pré-eclâmpsia, e rastreio de retinopatia e nefropatia.|q-adap23-056,q-tp20252-004,q-sirio2024-073,q-amrigs2021-041]]`,
      fragmentos: [
        { id: "pre-malformacoes", titulo: "Malformações e cuidados", conferir: true, diretrizes: ["sbd-2025"],
          questoes: ["q-adap23-056","q-amrigs2021-041","q-sessp2024-080","q-tp20252-004","q-sirio2024-073","q-fmabc2023-065","q-einstein2025-048","q-usprp2025-044"],
          prosa: `[[O controle ruim no fim da gestação, com feto grande, antecipa o parto.|q-usprp2025-044]]`,
          texto: `- **A diferença do pré-gestacional é a organogênese:** a hiperglicemia nas primeiras 8 semanas causa malformações, na proporção da glicada. A mais comum é a **cardiopatia** (CIV); a mais característica, a **regressão caudal** (glicada 9,6%). Glicada muito alta antes de engravidar = **adiar a gestação** até controlar. {q-sessp2024-080,q-einstein2025-048,q-fmabc2023-065}
- **Pré-natal da diabética:** **morfológico e ecocardiograma fetal** (24–28 semanas), **AAS** desde a 1ª consulta (risco de pré-eclâmpsia) e rastreio de órgãos-alvo. Ultrassom seriado, mas não a cada 2 semanas, segundo a banca. Descompensada com feto grande no fim (36 semanas) = **resolver já**. {q-adap23-056,q-tp20252-004,q-sirio2024-073,q-amrigs2021-041,q-usprp2025-044}` },
      ],
    },
    {
      id: "parto", titulo: "Parto, recém-nascido e pós-parto",
      introducao: `[[Diabetes gestacional controlado só com dieta e feto adequado pode esperar o trabalho de parto até 40 semanas e 6 dias; com insulina e bom controle, parto entre 39 0/7 e 39 6/7; com mau controle ou macrossomia, antes. Feto estimado acima de 4.500 g em diabética indica cesárea pelo risco de distocia de ombro.|q-adap25-077,q-unifesp2025-077,q-unifesp2026-057,q-adap21-053,q-usprp2021-053]] [[No dia da indução, com dieta oferecida, reduz-se a NPH e se usa regular conforme a glicemia; logo após o parto, a necessidade de insulina cai — no diabetes gestacional, suspende-se; no pré-gestacional, volta-se à dose de antes ou metade.|q-usp2026-099,q-adap26-057,q-unicampdis2024-099]]

[[No recém-nascido, a hipoglicemia vem do hiperinsulinismo que continua depois de cortado o cordão; também policitemia, icterícia, hipocalcemia e desconforto respiratório.|q-amrigs2022-061,q-unesp2023-004]] [[A mãe com diabetes gestacional repete o TOTG de 75 g entre 6 e 12 semanas após o parto (ou glicemia de jejum) e depois todo ano, porque metade terá diabetes tipo 2 em 10 anos.|q-adap22-038,q-tp20251-086,q-unesp2024-029,q-unesp2025-023,q-einstein2024-060]]`,
      fragmentos: [
        { id: "par-momento", titulo: "Momento e via de parto", conferir: true, diretrizes: ["acog-dmg"],
          questoes: ["q-adap25-077","q-adap21-053","q-unifesp2025-077","q-unifesp2026-057","q-usp2026-099","q-usprp2021-053","q-tp20251-092"],
          prosa: `[[Com uma cesárea anterior e colo desfavorável, o preparo é com sonda de Foley.|q-tp20251-092]]`,
          texto: `- **Quanto mais tratamento e mais repercussão, mais cedo nasce:** **só dieta** com feto normal (P60) = **aguardar até 40 semanas e 6 dias**; **insulina** com feto adequado = **indução entre 39 0/7 e 39 6/7**; feto grande com insulina (circunferência abdominal P95) = **induzir já com 37**; mau controle com 35 semanas = **resolver**, controlando a glicemia no parto. {q-adap25-077,q-unifesp2025-077,q-unifesp2026-057,q-usprp2021-053}
- **Via e indução:** feto **> 4.500 g** = **cesárea eletiva** (risco de distocia de ombro). Na indução, **NPH reduzida** e regular conforme a glicemia; com cesárea anterior e colo desfavorável, **sonda de Foley**. {q-adap21-053,q-usp2026-099,q-tp20251-092}` },
        { id: "par-puerperio", titulo: "Recém-nascido e pós-parto", conferir: true, diretrizes: ["opas-dmg-2017"],
          questoes: ["q-adap22-038","q-adap26-057","q-tp20251-086","q-unesp2024-029","q-unesp2025-023","q-unicampdis2024-099","q-einstein2024-060","q-amrigs2022-061","q-unesp2023-004","q-fmabc2021-060","q-uspsp4-041"],
          texto: `- **O feto da diabética (hipótese de Pedersen):** glicose materna alta → hiperglicemia fetal → **hiperinsulinemia fetal**. Daí a **macrossomia** (o maior risco), o polidrâmnio (altura uterina grande), a **hipoglicemia neonatal** (a insulina continua alta quando o cordão é cortado), policitemia, icterícia, hipocalcemia e atraso da maturidade pulmonar. Hipermagnesemia **não** é do filho de diabética. RN assintomático com glicemia baixa = **gel de dextrose** e nova glicemia em 30 min. {q-fmabc2021-060,q-uspsp4-041,q-unesp2023-004,q-amrigs2022-061}
- **Pós-parto: a placenta saiu, a resistência some.** DMG em insulina = **suspender**. Pré-gestacional = **reduzir a dose à metade** (ex. 40 UI de NPH). {q-adap26-057,q-unicampdis2024-099}
- **Reclassificar:** **TOTG entre 6 e 12 semanas** pós-parto e depois anual, porque metade terá DM2 em anos. Jejum 99 com 2 h de 142–155 = **intolerância à glicose**: estilo de vida. {q-adap22-038,q-tp20251-086,q-unesp2024-029,q-unesp2025-023,q-einstein2024-060}` },
      ],
    },
    {
      id: "armadilhas", titulo: "Armadilhas e divergências entre provas",
      introducao: `Aqui ficam as respostas que mudam de banca para banca ou que contrariam a diretriz atual. Em cada item, primeiro a regra que se deve aprender; depois, o que a prova cobrou. O gabarito nunca é alterado para caber no resumo.`,
      fragmentos: [
        { id: "arm-divergencias", titulo: "A regra e o que a prova cobrou", conferir: true,
          questoes: ["q-usprp2023-030","q-tp20222-086","q-unicamp2022-053"],
          texto: `- A insulina é a primeira escolha; a metformina, alternativa. A banca escolheu **metformina** como terapia farmacológica. {q-usprp2023-030}
- Glicada de 6,8% no início é **diabetes diagnosticado na gestação**; a prova tratou só com dieta e atividade. {q-tp20222-086}
- Hiperglicemia com síndrome gripal: a internação é pela glicemia; a prova juntou **RT-PCR e isolamento** à conduta. {q-unicamp2022-053}` },
      ],
    },
  ],
});
