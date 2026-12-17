# Projeto: resumos adaptativos de todo o banco

Iniciado em 18/11/2026. O formato e as condições de criação estão em `resumos/LEIA-ME.md`. Este documento traz o **plano**: a ordem dos resumos, a previsão de quantos serão, como marcar o que depende de diretriz e o andamento.

## 1. Decisão: escrever agora e atualizar por fragmento

Não se espera diretriz nova para escrever um resumo. O motivo é o custo:
- A maior parte de um resumo não muda com diretriz: fisiopatologia, epidemiologia, quadro clínico e armadilhas. Isso só se escreve uma vez.
- O que muda (conduta, ponto de corte, dose, esquema) fica em **seções próprias**, marcadas com a diretriz de que dependem (seção 4). Quando sai uma edição nova, edita-se só essas seções.

Exceção: um tema com edição nova **já anunciada** para os próximos meses vai para o fim da fila do seu bloco.

## 2. Previsão de quantos resumos

Estado do banco em 18/11/2026 (`npm run dados -- resumo-assuntos`): 237 assuntos e 9.305 questões reais.

| Faixa de questões reais por assunto | Assuntos | Destino |
|---|---|---|
| ≥ 40 | 92 | um resumo cada |
| 15–39 | 96 | resumo próprio ou agrupado com assunto vizinho (≈ 2 por resumo) |
| < 15 | 49 | agrupados no resumo do assunto vizinho, ou `foraDoEscopo` até ter questões |

**Previsão: cerca de 150 resumos** no banco inteiro (92 + ≈ 50 agrupados + ajustes). Prontos: 18 (`exantematicas`, `puericultura`, `calendario-vacinal`, `pneumonia-bronquiolite`, `crescimento-puberdade`, `emergencias-respiratorias-pcr`, `diarreia-desidratacao`, `infeccoes-congenitas`, `reanimacao-neonatal`, `vias-aereas-superiores`, `ictericia-neonatal`, `triagem-neonatal`, `abdome-agudo-rn`, `maus-tratos`, `convulsao-febril`, `prematuridade`, `desconforto-respiratorio-rn`, `insuficiencia-cardiaca`).

Na **pediatria** (25 assuntos de Neonatologia, Crescimento e Desenvolvimento, Infectologia Pediátrica e Emergências Pediátricas) a previsão é de **cerca de 20 resumos**.

## 3. Ordem: os 10 assuntos de pediatria que mais caem

A ordem segue o número de questões reais. Os prontos ficam na lista para entrar a tabela comparativa (seção 5) e a marcação de diretrizes (seção 4).

| # | Assunto | Questões reais | Tema (pasta) | Situação | Diretrizes de que depende (a conferir na escrita) |
|---|---|---|---|---|---|
| 1 | `ass-puericultura` | 146 | `puericultura` | pronto; diretrizes marcadas | curvas da OMS, SBP (aleitamento, suplementação de ferro e vitaminas), Caderneta da Criança |
| 2 | `ass-calendariovacinal` | 93 | `calendario-vacinal` | pronto (fontes a ler) | Calendário Nacional do PNI (muda todo ano), SBP/SBIm |
| 3 | `ass-infectoped-pneumonia` | 71 | `pneumonia-bronquiolite` | pronto (fontes a ler), com coqueluche | SBP, OMS (AIDPI), AAP (bronquiolite), profilaxia do VSR (nirsevimabe/palivizumabe) |
| 4 | `ass-crescimentopuberdade` | 66 | `crescimento-puberdade` | pronto (fontes a ler) | estágios de Tanner (estável), SBEM/SBP (puberdade precoce) |
| 5 | `ass-emergped-respiratoria` | 64 | `emergencias-respiratorias-pcr` | pronto (fontes a ler) | AHA PALS (suporte avançado de vida pediátrico), GINA (crise de asma) |
| 6 | `ass-exantematicas` | 60 | `exantematicas` | pronto, com tabela comparativa; falta coqueluche | Guia de Vigilância do MS, AHA Kawasaki 2024, PNI |
| 7 | `ass-dda` | 59 | `diarreia-desidratacao` | pronto (fontes a ler) | OMS/MS (planos A, B e C de hidratação, zinco) |
| 8 | `ass-neo-infeccoescongenitas` | 56 | `infeccoes-congenitas` | pronto (fontes a ler) | PCDT de transmissão vertical do MS (sífilis, HIV, hepatites), toxoplasmose congênita, RN exposto à tuberculose |
| 9 | `ass-reanimacao` | 52 | `reanimacao-neonatal` | pronto (fontes a ler) | SBP Reanimação Neonatal, ILCOR/AHA |
| 10 | `ass-ivas` | 46 | `vias-aereas-superiores` | pronto (fontes a ler) | SBP/AAP (otite média aguda), IDSA (faringite), SBORL (sinusite) |

**Bloco seguinte da pediatria:** icterícia neonatal (45; AAP 2022), triagem neonatal (43; PNTN do MS), abdome agudo do RN (41), maus-tratos (27), convulsão febril (27), prematuridade (25), desconforto respiratório do RN (23), exame do RN (20), corpo estranho (18), transmissão vertical do HIV (16; se não entrar em infecções congênitas), sepse neonatal (15), intussuscepção e Meckel (11) e febre sem foco (11), estes dois agrupados com emergências.

**Coqueluche** está hoje em `foraDoEscopo` de `exantematicas`. Decidido na escrita de `calendario-vacinal`: entra como capítulo de `pneumonia-bronquiolite` (tosse do lactente); o calendário cobre só a dTpa da gestante.

## 3-B. Clínica médica: os 15 assuntos que mais caem

Ordem pedida em 18/11/2026 (questões reais contadas por `npm run dados -- resumo-assuntos` no mesmo dia). As diretrizes ficam **a conferir na escrita**; quando a fonte está em `ferramentas/edicoes-vigentes.json`, o id é o mesmo.

| # | Assunto | Questões reais | Tema (pasta) | Situação | Diretrizes de que depende (a conferir na escrita) |
|---|---|---|---|---|---|
| 1 | `ass-ist` | 188 | `ist` | pronto (fontes a ler) | PCDT de IST do MS (sífilis, corrimentos, úlceras), PCDT de PEP/PrEP, CDC STI 2021 |
| 2 | `ass-dm` | 132 | `diabetes` | pronto (fontes a ler) | `ada` (Standards of Care 2026), SBD |
| 3 | `ass-has` | 101 | `hipertensao` | pronto (fontes a ler) | `sbc-has` (Diretriz Brasileira 2025), ESC/ACC-AHA |
| 4 | `ass-cirrose` | 78 | `cirrose` | pronto (fontes a ler) | Baveno VII, AASLD/EASL (ascite, PBE, síndrome hepatorrenal, encefalopatia) |
| 5 | `ass-tireoide` | 76 | `tireoide` | pronto (fontes a ler) | `ata-dtc` (2025), ATA hipertireoidismo, SBEM, Bethesda |
| 6 | `ass-hemato-anemias` | 70 | `anemias` | pronto (fontes a ler) | `kdigo-anemia` (2026), BSH/ASH (ferropriva, B12, hemolíticas) |
| 7 | `ass-nefro-glomerulopatias` | 70 | `glomerulopatias` | pronto (fontes a ler) | KDIGO glomerulopatias 2021/2025, `kdigo-lupica` (2024) |
| 8 | `ass-tuberculose` | 69 | `tuberculose` | pronto (fontes a ler) | Manual de Recomendações para o Controle da TB do MS, OMS (esquemas curtos, ILTB) |
| 9 | `ass-asma` | 76 | `asma` | pronto (fontes a ler) | `gina` (2026), SBPT |
| 10 | `ass-arritmias` | 70 | `arritmias` | pronto (fontes a ler) | `aha-rcp` (2025), ESC fibrilação atrial 2024, ESC síncope |
| 11 | `ass-hidroeletrolitico` | 69 | `hidroeletrolitico` | pronto (fontes a ler) | consenso europeu de hiponatremia, KDIGO potássio |
| 12 | `ass-sca` | 61 | `doenca-coronariana` | pronto (fontes a ler) | `acc-sca` (2025), ESC SCA 2023, ESC síndrome coronariana crônica 2024 |
| 13 | `ass-derm-infeccoes` | 60 | `infeccoes-de-pele` | pronto (fontes a ler) | IDSA pele e partes moles, PCDT de hanseníase do MS, SBD |
| 14 | `ass-hemato-neoplasias` | 59 | `neoplasias-hematologicas` | pronto (fontes a ler) | `nccn`, classificação da OMS/ICC 2022, ELN (LMA) |
| 15 | `ass-emerg-intoxicacoes` | 58 | `intoxicacoes` | pronto (fontes a ler) | AHA toxicologia (parte de `aha-rcp`), manuais do MS/CIATox |

## 3-C. Ginecologia e obstetrícia: os 15 assuntos que mais caem

Ordem pedida em 19/11/2026 (questões reais contadas no mesmo dia por assunto das especialidades de GO). Diretrizes **a conferir na escrita**; quando a fonte está em `ferramentas/edicoes-vigentes.json`, o id é o mesmo.

| # | Assunto | Questões reais | Tema (pasta) | Situação | Diretrizes de que depende (a conferir na escrita) |
|---|---|---|---|---|---|
| 1 | `ass-trabalhoparto` | 180 | `trabalho-de-parto` | escrito | OMS 2018 (cuidado intraparto), Diretriz Nacional de Assistência ao Parto Normal (MS/Conitec), `acog` |
| 2 | `ass-prenatal` | 150 | `pre-natal` | escrito | Caderno/Manual de Pré-natal do MS (2022), FEBRASGO |
| 3 | `ass-ciclomenstrual` | 107 | `ciclo-menstrual` | escrito | FIGO PALM-COEIN, FEBRASGO (SOP: Rotterdam/consenso internacional 2023) |
| 4 | `ass-contracepcao` | 99 | `contracepcao` | escrito | `oms-mec` (6ª ed.), CDC US MEC |
| 5 | `ass-cacolo` | 98 | `cancer-de-colo` | escrito | `rastreio-colo` (Portaria SAES/SECTICS 13/2025, DNA-HPV), FIGO 2018 |
| 6 | `ass-camama` | 88 | `cancer-de-mama` | escrito | INCA rastreio, `nccn`, BI-RADS |
| 7 | `ass-dheg` | 77 | `hipertensao-na-gestacao` | escrito | ISSHP 2021, FEBRASGO, MS (Manual de Gestação de Alto Risco 2022) |
| 8 | `ass-climaterio` | 74 | `climaterio` | escrito | NAMS/The Menopause Society 2022, FEBRASGO |
| 9 | `ass-uroginecologia` | 73 | `uroginecologia` | escrito | ICS/IUGA, POP-Q, NICE incontinência |
| 10 | `ass-sangramentos` | 73 | `sangramentos-na-gestacao` | escrito | MS Gestação de Alto Risco, RCOG (placenta prévia/acretismo), FEBRASGO |
| 11 | `ass-dmg` | 73 | `diabetes-gestacional` | escrito | `acog-dmg`, OPAS/MS/FEBRASGO/SBD 2017 (critério IADPSG) |
| 12 | `ass-puerperio` | 56 | `puerperio` | escrito | `oms-hpp` (hemorragia pós-parto), MS, FEBRASGO |
| 13 | `ass-partopretermo` | 54 | `parto-pretermo-e-rotura` | escrito | FEBRASGO, ACOG (RPMO), OMS 2022 (corticoide antenatal) |
| 14 | `ass-caendometrio` | 49 | `cancer-de-endometrio` | escrito | `esgo-endometrio`, FIGO 2023 |
| 15 | `ass-endometriose` | 49 | `endometriose` | escrito | ESHRE 2022, FEBRASGO |

## 3-D. Medicina preventiva: os 10 assuntos pedidos

Ordem pedida em 22/11/2026 (questões reais contadas no mesmo dia, anuladas incluídas; autorais e dissertativas entram no resumo). Diretrizes **a conferir na escrita**; quando a fonte está em `ferramentas/edicoes-vigentes.json`, o id é o mesmo.

| # | Assunto | Questões reais | Tema (pasta) | Situação | Diretrizes de que depende (a conferir na escrita) |
|---|---|---|---|---|---|
| 1 | `ass-esf` | 167 | `estrategia-saude-familia` | escrito | PNAB 2017 (Portaria 2.436/2017, com a Portaria 3.493/2024 sobre eMulti), Starfield, Portaria GM/MS 635/2023 (eMulti), Lei 14.510/2022 (telessaúde) |
| 2 | `ass-desenhosestudo` | 158 | `desenhos-de-estudo` | escrito | CONSORT, STROBE, PRISMA, Oxford CEBM (níveis de evidência) |
| 3 | `ass-medidasepi` | 143 | `medidas-epidemiologicas` | escrito | sem diretriz de conduta; fórmulas de indicadores (RIPSA) |
| 4 | `ass-vigilancia` | 130 | `vigilancia-em-saude` | escrito | `notificacao` (Portaria GM/MS de notificação compulsória), Lei 8.080/1990, Portaria de consolidação nº 4/2017 |
| 5 | `ass-bioestatistica` | 108 | `bioestatistica` | escrito | sem diretriz; fórmulas (sensibilidade, valor preditivo, risco, NNT, testes de hipótese) |
| 6 | `ass-principiossus` | 106 | `principios-do-sus` | escrito | CF/88, Lei 8.080/1990, Lei 8.142/1990, Decreto 7.508/2011, LC 141/2012 |
| 7 | `ass-prevencao` | 85 | `prevencao` | escrito | Wilson e Jungner (rastreamento), Leavell e Clark, USPSTF/INCA conforme o rastreio |
| 8 | `ass-saudetrabalhador` | 77 | `saude-do-trabalhador` | escrito | Portaria de Consolidação nº 5/2017 (notificação de agravos do trabalho), NR-7, NR-15, Lei 8.213/1991 (CAT) |
| 9 | `ass-imunizacao` | 55 | `imunizacao` | escrito | `calendario-vacinal`, Manual de Normas e Procedimentos para Vacinação (MS), CRIE |
| 10 | `ass-comunicacaoclinica` | 51 | `comunicacao-clinica` | escrito | Calgary-Cambridge, SPIKES, Código de Ética Médica (Res. CFM 2.217/2018) |

## 3-E. Cirurgia: os 11 assuntos pedidos

Mesma regra da 3-D. Para cirurgia, os PDFs enviados pelo usuário ficam em `lotes/fontes/` (ATLS, WSES, Tokyo 2018, ACG); domínio que não abrir vai para `PENDENCIAS.md`, item 13.

| # | Assunto | Questões reais | Tema (pasta) | Situação | Diretrizes de que depende (a conferir na escrita) |
|---|---|---|---|---|---|
| 1 | `ass-atls` | 103 | `atls` | escrito | ATLS 10ª ed. (ACS), `aha-rcp` quando tocar parada |
| 2 | `ass-traumaabd` | 83 | `trauma-abdominal` | escrito | ATLS, WSES (trauma abdominal fechado e penetrante), AAST (graduação de lesão) |
| 3 | `ass-hernias` | 83 | `hernias` | escrito | `herniasurge` (inguinal), classificação de Nyhus e EHS |
| 4 | `ass-obstrucao` | 68 | `obstrucao-intestinal` | escrito | WSES (obstrução de delgado por bridas), ASCRS/ESGE (obstrução maligna) |
| 5 | `ass-complicacoescir` | 68 | `complicacoes-cirurgicas` | escrito | CDC/NHSN (infecção de sítio cirúrgico), classificação de Clavien-Dindo |
| 6 | `ass-cuidadosperi` | 66 | `cuidados-perioperatorios` | escrito | ASA, risco cardíaco (ACC/AHA e ESC pré-operatório), ERAS, jejum (ASA/SBA) |
| 7 | `ass-pancreatite` | 65 | `pancreatite-aguda` | escrito | `acg-pancreatite`, Atlanta revisado 2012, IAP/APA |
| 8 | `ass-colecistite` | 58 | `colecistite-e-coledocolitiase` | escrito | Tokyo 2018, WSES (colecistite), ASGE (coledocolitiase) |
| 9 | `ass-neurocir-tce` | 57 | `tce` | escrito | ATLS, Brain Trauma Foundation 4ª ed., Escala de Coma de Glasgow |
| 10 | `ass-apendicite` | 55 | `apendicite-aguda` | escrito | `wses-apendicite` (2025), Alvarado/AIR |
| 11 | `ass-traumatorax` | 55 | `trauma-de-torax` | escrito | ATLS, WSES, EAST (toracotomia de reanimação) |

## 4. Mapeamento: o que foi usado e o que muda com diretriz

Hoje o resumo guarda `fontes` só no nível do resumo. Para a atualização ser cirúrgica, cada seção precisa dizer de que diretriz depende.

**Formato (passa a valer para resumo novo):**
- Em `fontes`, cada item ganha `id`. Quando a fonte está em `ferramentas/edicoes-vigentes.json`, usa-se o mesmo id. Exemplo: `{ id: "pni-calendario", texto: "…", edicao: "2026", lidoEm: "2026-11-20" }`.
- Cada seção (`fragmento`) que depende de diretriz ganha `diretrizes: ["pni-calendario"]`. Seção de fisiopatologia, epidemiologia ou quadro clínico não leva o campo: não muda com diretriz.
- Regra de escrita: **conduta, ponto de corte, dose e esquema ficam em seção própria**, separados do mecanismo, para que a troca não toque no resto.

**Ferramenta (fase 0, código em `ferramentas/`, não em `codigo/`):**
1. `npm run resumo -- <tema>` passa a recusar seção com `diretrizes` cujo id não está em `fontes`, e a listar as seções por diretriz.
2. `npm run auditoria-padrao -- diretriz <nome>` passa a listar, além das questões, **os resumos e as seções** que dependem daquela diretriz. Também acrescenta uma tabela "Resumos" em `docs/MAPA-DE-DIRETRIZES.md`.
3. Edição nova de uma diretriz: atualiza-se `edicoes-vigentes.json`, roda-se o comando do item 2, editam-se só as seções listadas e renova-se o `lidoEm` da fonte.

Os 3 resumos prontos recebem `id` nas fontes e `diretrizes` nas seções de conduta. Os ids de seção **não mudam**, porque os destaques dos alunos dependem deles.

## 5. Tabela comparativa no fim dos temas de doenças parecidas

Quando o resumo reúne doenças que a banca faz o aluno diferenciar, o **último capítulo** é uma tabela comparativa. Ela vem no fim porque só resume o que os capítulos já explicaram e não traz dado novo.

- Formato: capítulo `id: "comparativo"`, título "Tabela comparativa". A tabela fica em `prosa`, em Markdown de tabela, se `09e` já desenhar tabela; senão, fase 0 acrescenta o suporte em `09e-resumos.js` (zona A4) e um teste em `testes/resumos.test.mjs`.
- O capítulo também leva `questoes` com as questões de diferencial, para entrar na marcação pelo erro.
- **Exantemáticas** (primeira): sarampo, rubéola, eritema infeccioso, exantema súbito, varicela, escarlatina, mão-pé-boca, Kawasaki e mononucleose. Colunas: agente, idade típica, pródromo, início e progressão do exantema, tipo de lesão, sinal patognomônico, complicação clássica, isolamento ou notificação, prevenção.
- Outros temas com tabela: infecções congênitas (TORCHS), desconforto respiratório do RN (TTRN × doença da membrana hialina × aspiração de mecônio × pneumonia), vias aéreas superiores (crupe × epiglotite × traqueíte bacteriana), diarreia (graus de desidratação), icterícia (fisiológica × patológica).

## 6. Como trabalhar cada resumo (economia de tokens)

1. `npm run resumo -- <tema>` ou `npm run dados -- taxonomia <palavra>`: lista as questões do assunto. Leia questões por id (`npm run dados -- <q-id>`), nunca a prova inteira.
2. Agrupe as questões por conceito; os grupos viram capítulos e seções. Questão que fica de fora vai para `foraDoEscopo` com o motivo.
3. Leia o texto oficial das diretrizes de conduta (`npm run texto-oficial`). Anote a data em `lidoEm` e a edição.
4. Escreva seguindo o LEIA-ME, com `diretrizes` nas seções de conduta e a tabela comparativa no fim, quando couber.
5. Revise como professor antes do commit: cada seção explica o mecanismo? Algum tópico ensina gabarito em vez da regra? Há tema repetido de outro resumo? (condições 16 a 23 do LEIA-ME).
6. `npm run resumo -- <tema> --exigir`, `npm run publicar` e `npm run testar-mudanca`. Atualize a tabela da seção 3 e a do LEIA-ME.

**Um resumo por sessão**, e o commit sai ao final de cada um.

## 7. Andamento

Registro do que já foi feito (antes aqui): `docs/registros/RESUMOS-ANDAMENTO.md` — consulte por `grep`, não leia inteiro. Acrescente lá o andamento novo.
