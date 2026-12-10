# Projeto: adequação das questões ao padrão + mapa de diretrizes

Iniciado em 13/11/2026. Dois objetivos: (1) todas as questões cumprirem o padrão de `dados/PADRAO-EXPLICACAO.md`; (2) saber, por diretriz, quais questões dependem dela, para atualizar tudo de uma vez quando chegar edição nova ou arquivo novo.

## Ferramenta

`npm run auditoria-padrao` (código em `ferramentas/auditoria-padrao.mjs`; não grava em `dados/`). Regera:

- `docs/ADEQUACAO-AO-PADRAO.md` — por arquivo: quantas questões já cumprem justificativa + referência datada e o que falta.
- `docs/MAPA-DE-DIRETRIZES.md` / `docs/mapa-de-diretrizes.json` — diretriz → questões (e quais citam edição superada).
- Consultas: `-- diretriz <texto>`, `-- prova <nome>`, `-- sem-diretriz`.

## Linha de base (13/11/2026, corrigida)

- 12.137 questões em 156 arquivos; **975 (8,0%)** cumprem forma + mecanismo/epidemiologia + referência datada.
- **Forma da justificativa (itens 1–4): ~100% ok** depois da fase 1 (restam 3 questões: a q-008 anulada do `banco-didatico` e 2 da parasitoses/outras com corpo curto). Antes da fase 1 eram 98,9%, com ~136 falhas concentradas no `banco-didatico`.
- **Conteúdo (itens 7 e 8, fisiopatologia e epidemiologia): só ~18,6% (2.260)** mencionam mecanismo **e** epidemiologia; ~7.800 não mencionam mecanismo e ~7.500 não mencionam epidemiologia (a fase 1 levou o `banco-didatico` de 0 a 134/135). É o maior trabalho do projeto. O conferidor oficial não checa isso; a medida é heurística por palavra-chave (`faltasDeConteudo`), útil para dimensionar, não para aprovar. Piores: `banco-didatico`, `tp-*`, `uspsp-simulado-*`, `unicamp-2024-dissertativa`, `usprp-2021` e os bancos didáticos de graduação (HIV, parasitoses, meningites, tuberculose).
- **Referência (linha de base inicial; os números de hoje saem de `npm run auditoria-padrao`):** 9.444 sem data de leitura, 137 vazias, 1.398 com nota fraca ("não aberto", "de memória"). O conferidor só cobra isso de questão criada desde 02/11/2026.
- Mapa: 39 diretrizes da tabela de edições (maior alcance: NCCN 150, ATS/IDSA 131, Calendário de Vacinação 112, SSC 104, GINA 95, colo do útero 92) + 17 famílias fora da tabela (maiores: livros-texto 2.607, MS/Conitec 2.547, pediatria 1.219).

## Andamento

Registro do que já foi feito (antes aqui): `docs/registros/ADEQUACAO-ANDAMENTO.md` — consulte por `grep`, não leia inteiro. Acrescente lá o andamento novo.

## Fases

1. **Forma do `banco-didatico`:** feita (ver Andamento); resta decidir a q-008.
2. **Mecanismo + epidemiologia (~7.900 questões), por arquivo e por diretriz.** Reescrever a explicação no padrão (itens 7–8) via `npm run atualizar-dados`/lote. Fazer junto com a fase 4 da mesma diretriz: lê-se o texto oficial uma vez e corrigem-se explicação e referência de todas as questões dela. Número epidemiológico só com fonte em `referencias`.
3. **Referência vazia (137)** — `auditoria-padrao -- sem-diretriz`: achar a fonte primária e registrar.
4. **Referência datada, por diretriz, da mais citada para a menos** (`-- diretriz <nome>`): `npm run texto-oficial`, conferir, `npm run anotar-conferencia`. Prioridade: as "superadas". Cruzar com `docs/PENDENCIAS-DE-REFERENCIAS.md` (USP/UNIFESP).
5. **Promover famílias à tabela** (`ferramentas/edicoes-vigentes.json`): MS/Conitec, SBP, FEBRASGO, SBI… passam a ser detectadas como "superadas".
6. **Rotina quando chegar arquivo/edição nova:** `npm run auditoria-padrao -- diretriz <nome>` → revisar as questões → acrescentar a edição à tabela → `npm run referencias-a-conferir` → regerar a auditoria → `npm run publicar`.

## Limites conhecidos

- O agrupamento por diretriz é por palavra-chave da referência (tabela de edições + famílias de `referencias-a-conferir`): serve para achar candidatas, não prova dependência. Questão sem referência clara cai em "livros-texto e outras fontes".
- A medida de mecanismo/epidemiologia é por palavra-chave: pode errar nos dois sentidos. Antes de dar uma questão por adequada, leia a explicação.
- "Referência datada" é a regra formal (há uma data DD/MM/AAAA); não garante que o texto da diretriz tenha sido lido — `docs/PENDENCIAS-DE-REFERENCIAS.md` trata dessa diferença.
- Os documentos gerados envelhecem: rode `npm run auditoria-padrao` depois de cada rodada de conferência.
