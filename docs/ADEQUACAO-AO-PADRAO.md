# Adequação das questões ao padrão da plataforma

Gerado por `npm run auditoria-padrao` em 10/12/2026. Mede **todas** as questões (também as anteriores aos cortes de data que o conferidor usa) contra `dados/PADRAO-EXPLICACAO.md`: justificativa (`faltasDeJustificativa`) e referência com data de leitura. "Completa" = forma da justificativa sem falta, **mecanismo e epidemiologia presentes (heurística por palavra-chave, não prova qualidade)** e referência datada. Não é erro: `npm run conferir` só cobra o padrão de conteúdo novo.

```
12537 questões em 160 arquivos; 2211 já cumprem forma + mecanismo/epidemiologia + referência datada (17.6%).
Conteúdo (heurística por palavra-chave, itens 7 e 8): 12176 de 12537 mencionam mecanismo E epidemiologia (97.1%). Forma da justificativa (itens 1–4): 12535 de 12537 sem falta (100.0%).
Referências: 2314 lidas e datadas, 45 de livro-texto indicadas sem leitura, 8427 sem data, 36 vazias, 1715 fracas.
Justificativa — o que falta:
    244  sem mecanismo/fisiopatologia
    217  sem epidemiologia
      2  sem Dicas do enunciado
      1  corpo curto
      1  sem destaque **
Mapa: 39 diretrizes da tabela + 17 famílias; 36 questões sem referência.
```

## Por arquivo (mais questões a adequar primeiro)

| Arquivo | Questões | Completas | Mecanismo + epidem. | Ref. sem data/vazia/fraca | Principais faltas |
|---|---:|---:|---:|---|---|
| didatico-grad-hiv | 218 | 0 | 218 | 218/0/0 | — |
| didatico-grad-parasitoses | 198 | 0 | 198 | 198/0/0 | — |
| didatico-grad-tuberculose | 182 | 0 | 182 | 182/0/0 | — |
| didatico-grad-meningites | 180 | 0 | 180 | 180/0/0 | — |
| didatico-grad-iras | 127 | 0 | 127 | 127/0/0 | — |
| didatico-grad-arboviroses | 121 | 0 | 121 | 121/0/0 | — |
| uspsp-simulado-3 | 120 | 3 | 120 | 117/0/0 | — |
| tp-2023-1 | 120 | 4 | 120 | 116/0/0 | — |
| tp-2021-2 | 120 | 5 | 120 | 115/0/0 | — |
| tp-2024-1 | 120 | 6 | 120 | 114/0/0 | — |
| tp-2026-1 | 120 | 6 | 120 | 114/0/0 | — |
| unicamp-2024-dissertativa | 120 | 7 | 120 | 113/0/0 | — |
| tp-2023-2 | 120 | 9 | 120 | 111/0/0 | — |
| tp-2025-1 | 120 | 9 | 120 | 111/0/0 | — |
| tp-2025-2 | 120 | 9 | 120 | 111/0/0 | — |
| didatico-grad-antibioticos | 126 | 16 | 126 | 110/0/0 | — |
| usprp-2021 | 120 | 11 | 120 | 109/0/0 | — |
| tp-2020-2 | 120 | 11 | 120 | 107/2/0 | — |
| simulado-epm-6 | 120 | 12 | 120 | 107/0/1 | — |
| uspsp-simulado-5 | 120 | 13 | 120 | 107/0/0 | — |
| uspsp-simulado-1 | 120 | 14 | 113 | 104/0/0 | sem mecanismo/fisiopatologia (7) |
| uspsp-simulado-2 | 120 | 14 | 115 | 105/0/0 | sem mecanismo/fisiopatologia (5) |
| uspsp-simulado-4 | 120 | 15 | 115 | 103/0/0 | sem mecanismo/fisiopatologia (5) |
| tp-2022-2 | 120 | 16 | 119 | 104/0/0 | sem mecanismo/fisiopatologia (1) |
| fmabc-2024 | 100 | 1 | 96 | 0/0/99 | sem mecanismo/fisiopatologia (4) |
| fmabc-2021 | 100 | 1 | 98 | 0/0/99 | sem mecanismo/fisiopatologia (2) |
| usp-2027 | 100 | 1 | 14 | 0/0/98 | sem epidemiologia (76); sem mecanismo/fisiopatologia (35) |
| fmabc-2025 | 100 | 2 | 93 | 0/0/98 | sem mecanismo/fisiopatologia (7) |
| fmabc-2022 | 100 | 2 | 100 | 0/0/98 | — |
| fmabc-2023 | 100 | 2 | 95 | 0/0/98 | sem mecanismo/fisiopatologia (5) |
| unifesp-2027 | 100 | 2 | 26 | 0/0/90 | sem epidemiologia (64); sem mecanismo/fisiopatologia (41) |
| didatico-grad-piodermites | 98 | 0 | 98 | 98/0/0 | — |
| santacasa-2026 | 100 | 3 | 100 | 97/0/0 | — |
| famema-2022 | 100 | 4 | 100 | 96/0/0 | — |
| unicamp-2025-dissertativa | 100 | 4 | 100 | 96/0/0 | — |
| santacasa-2022 | 100 | 6 | 100 | 94/0/0 | — |
| famema-2025 | 100 | 6 | 100 | 94/0/0 | — |
| sirio-2023 | 100 | 6 | 86 | 94/0/0 | sem mecanismo/fisiopatologia (14) |
| sirio-2021 | 100 | 6 | 95 | 94/0/0 | sem mecanismo/fisiopatologia (5) |
| sirio-2022 | 100 | 6 | 95 | 94/0/0 | sem mecanismo/fisiopatologia (5) |
| usprp-2027 | 100 | 6 | 89 | 0/0/91 | sem epidemiologia (8); sem mecanismo/fisiopatologia (8) |
| famema-2023 | 100 | 7 | 100 | 93/0/0 | — |
| sessp-2026 | 100 | 7 | 100 | 93/0/0 | — |
| sirio-2027 | 100 | 7 | 96 | 93/0/0 | sem mecanismo/fisiopatologia (4) |
| didatico-grad-hepatoesplenomegalias | 93 | 0 | 93 | 93/0/0 | — |
| amrigs-2020 | 100 | 8 | 100 | 92/0/0 | — |
| sessp-2023 | 100 | 8 | 100 | 92/0/0 | — |
| sessp-2025 | 100 | 8 | 100 | 92/0/0 | — |
| sirio-2024 | 100 | 8 | 93 | 92/0/0 | sem mecanismo/fisiopatologia (7) |
| sirio-2025 | 100 | 8 | 95 | 92/0/0 | sem mecanismo/fisiopatologia (5) |
| fmabc-2026 | 100 | 8 | 98 | 0/0/92 | sem mecanismo/fisiopatologia (2) |
| amrigs-2023 | 100 | 9 | 100 | 91/0/0 | — |
| sirio-2026 | 100 | 9 | 100 | 91/0/0 | — |
| iamspe-2027 | 100 | 9 | 100 | 0/0/91 | — |
| santacasa-2023 | 100 | 10 | 100 | 90/0/0 | — |
| usprp-2022 | 100 | 10 | 100 | 90/0/0 | — |
| amrigs-2024 | 100 | 10 | 100 | 90/0/0 | — |
| unesp-2023 | 100 | 10 | 100 | 90/0/0 | — |
| simulado-epm-2026-10 | 100 | 10 | 99 | 89/0/0 | sem mecanismo/fisiopatologia (1) |
| santacasa-2025 | 100 | 11 | 100 | 89/0/0 | — |
| amrigs-2021 | 100 | 11 | 100 | 89/0/0 | — |
| sessp-2022 | 100 | 11 | 100 | 89/0/0 | — |
| unesp-2026 | 100 | 11 | 100 | 89/0/0 | — |
| simulado-didatico-epm | 100 | 11 | 100 | 89/0/0 | — |
| santacasa-2021 | 100 | 12 | 100 | 88/0/0 | — |
| usprp-2023 | 100 | 12 | 100 | 88/0/0 | — |
| usprp-2026 | 100 | 12 | 100 | 88/0/0 | — |
| amrigs-2025 | 100 | 12 | 100 | 88/0/0 | — |
| unesp-2021 | 100 | 12 | 100 | 88/0/0 | — |
| sessp-2024 | 100 | 13 | 100 | 87/0/0 | — |
| unesp-2022 | 100 | 13 | 100 | 87/0/0 | — |
| usprp-2024 | 100 | 14 | 100 | 86/0/0 | — |
| usprp-2025 | 100 | 14 | 100 | 86/0/0 | — |
| unesp-2025 | 100 | 14 | 100 | 86/0/0 | — |
| amrigs-2022 | 100 | 15 | 100 | 85/0/0 | — |
| unesp-2024 | 100 | 15 | 100 | 85/0/0 | — |
| simulado-epm-5 | 100 | 18 | 100 | 50/0/32 | — |
| famema-2021 | 100 | 18 | 100 | 82/0/0 | — |
| simulado-epm-4 | 100 | 20 | 100 | 43/0/37 | — |
| didatico | 135 | 56 | 135 | 0/34/0 | corpo curto (1); sem destaque ** (1); sem Dicas do enunciado (1) |
| simulado-epm-2 | 100 | 24 | 100 | 67/0/8 | sem Dicas do enunciado (1) |
| einstein-2027 | 75 | 0 | 74 | 0/0/75 | sem mecanismo/fisiopatologia (1) |
| didatico-grad-neutropenia | 75 | 0 | 75 | 75/0/0 | — |
| simulado-epm-3 | 100 | 26 | 100 | 43/0/31 | — |
| unicamp-2023 | 80 | 6 | 80 | 74/0/0 | — |
| didatico-grad-micoses | 73 | 0 | 73 | 73/0/0 | — |
| unicamp-2022 | 80 | 8 | 80 | 72/0/0 | — |
| einstein-2022 | 75 | 4 | 75 | 0/0/71 | — |
| einstein-2023 | 75 | 4 | 75 | 0/0/71 | — |
| einstein-2026 | 75 | 4 | 75 | 0/0/71 | — |
| famerp-2022 | 80 | 10 | 80 | 70/0/0 | — |
| unifesp-2022 | 100 | 31 | 92 | 1/0/67 | sem mecanismo/fisiopatologia (7); sem epidemiologia (3) |
| famerp-2023 | 80 | 11 | 80 | 69/0/0 | — |
| einstein-2025 | 75 | 6 | 75 | 0/0/69 | — |
| unifesp-2024-adaptado | 100 | 32 | 100 | 68/0/0 | — |
| einstein-2024 | 75 | 7 | 75 | 0/0/68 | — |
| famerp-2025 | 80 | 13 | 80 | 67/0/0 | — |
| famerp-2024 | 74 | 8 | 74 | 66/0/0 | — |
| unifesp-2023 | 100 | 35 | 90 | 4/0/57 | sem mecanismo/fisiopatologia (9); sem epidemiologia (5) |
| didatico-grad-endocardite | 63 | 0 | 63 | 63/0/0 | — |
| famerp-2026 | 71 | 11 | 71 | 60/0/0 | — |
| iamspe-2021 | 80 | 22 | 80 | 58/0/0 | — |
| unicamp-2023-dissertativa | 60 | 3 | 60 | 57/0/0 | — |
| unicamp-2022-dissertativa | 60 | 5 | 60 | 55/0/0 | — |
| iamspe-2022 | 80 | 26 | 79 | 53/0/0 | sem mecanismo/fisiopatologia (1); sem epidemiologia (1) |
| iamspe-2023 | 80 | 27 | 80 | 53/0/0 | — |
| iamspe-2025 | 100 | 50 | 98 | 48/0/0 | sem mecanismo/fisiopatologia (1); sem epidemiologia (1) |
| didatico-grad-sepse | 100 | 53 | 100 | 47/0/0 | — |
| einstein-2021 | 50 | 4 | 50 | 0/0/46 | — |
| usp-2022 | 100 | 57 | 86 | 0/0/40 | sem epidemiologia (11); sem mecanismo/fisiopatologia (10) |
| didatico-grad-pneumonias | 142 | 103 | 142 | 39/0/0 | — |
| didatico-grad-sfiha | 35 | 0 | 35 | 35/0/0 | — |
| iamspe-2026 | 100 | 66 | 99 | 33/0/0 | sem mecanismo/fisiopatologia (1); sem epidemiologia (1) |
| didatico-grad-leptospirose | 32 | 0 | 32 | 32/0/0 | — |
| didatico-grad-malaria | 27 | 0 | 27 | 27/0/0 | — |
| usp-2024 | 120 | 94 | 94 | 0/0/1 | sem mecanismo/fisiopatologia (16); sem epidemiologia (15) |
| usp-2023 | 120 | 95 | 99 | 0/0/5 | sem mecanismo/fisiopatologia (14); sem epidemiologia (14) |
| didatico-grad-influenza | 20 | 0 | 20 | 20/0/0 | — |
| unifesp-2025 | 100 | 82 | 91 | 7/0/2 | sem mecanismo/fisiopatologia (7); sem epidemiologia (7) |
| unifesp-2024 | 100 | 88 | 92 | 3/0/1 | sem epidemiologia (6); sem mecanismo/fisiopatologia (6) |
| unifesp-2026 | 100 | 88 | 93 | 2/0/3 | sem mecanismo/fisiopatologia (6); sem epidemiologia (3) |
| usp-2025 | 120 | 115 | 118 | 0/0/3 | sem epidemiologia (2); sem mecanismo/fisiopatologia (1) |
| unifesp-discente-2026-2 | 100 | 98 | 99 | 0/0/1 | sem mecanismo/fisiopatologia (1) |
| usp-2026 | 120 | 119 | 120 | 0/0/1 | — |
| reposicoes-amrigs-2021 | 0 | 0 | 0 | 0/0/0 | — |
| reposicoes-rotavirus | 4 | 4 | 4 | 0/0/0 | — |
| reposicoes-colo-e-lei | 5 | 5 | 5 | 0/0/0 | — |
| reposicoes-clinicas-1 | 4 | 4 | 4 | 0/0/0 | — |
| reposicoes-clinicas-2 | 2 | 2 | 2 | 0/0/0 | — |
| reposicoes-pcdt-1 | 2 | 2 | 2 | 0/0/0 | — |
| reposicoes-pcdt-2 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-pcdt-3 | 4 | 4 | 4 | 0/0/0 | — |
| reposicoes-pcdt-4 | 3 | 3 | 3 | 0/0/0 | — |
| reposicoes-gina-1 | 2 | 2 | 2 | 0/0/0 | — |
| reposicoes-clinicas-3 | 2 | 2 | 2 | 0/0/0 | — |
| reposicoes-sbd-1 | 2 | 2 | 2 | 0/0/0 | — |
| reposicoes-ferro-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-rastreio-pre-eclampsia-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-acerto-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-colecistite-gestante-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-queimaduras-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-pancreatite-1 | 2 | 2 | 2 | 0/0/0 | — |
| reposicoes-diverticulite-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-saude-trabalhador-1 | 2 | 2 | 2 | 0/0/0 | — |
| reposicoes-puberdade-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-vacinas-2 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-asma-pediatrica-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-bioestatistica-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-has-pediatrica-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-fa-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-valvopatias-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-pre-eclampsia-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-climaterio-1 | 2 | 2 | 2 | 0/0/0 | — |
| reposicoes-contracepcao-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-vacinas-1 | 3 | 3 | 3 | 0/0/0 | — |
| reposicoes-sbc-1 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-epidemiologia-1 | 5 | 5 | 5 | 0/0/0 | — |
| reposicoes-imagens-1 | 2 | 2 | 2 | 0/0/0 | — |
| reposicoes-imagens-2 | 1 | 1 | 1 | 0/0/0 | — |
| reposicoes-ist-1 | 3 | 3 | 3 | 0/0/0 | — |

Para ver questão a questão: `npm run auditoria-padrao -- prova <nome>`.
