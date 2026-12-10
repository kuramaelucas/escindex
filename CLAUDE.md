# Esc — guia curto (carregado em toda conversa: mantenha abaixo de 9 KB)

Plataforma de estudos para residência médica. Site estático **sem build, sem dependências, sem módulos**: `index.html` (moldura) + `codigo/` (código) + `dados/` (conteúdo, 92 MB). Código e conteúdo são independentes. Nuvem opcional (Supabase, `fetch` na REST). Tudo em **português** (telas, identificadores, comentários, docs).

Pastas: `codigo/` `dados/` `resumos/` `docs/` `ferramentas/` `testes/` `nuvem/` `icones/` (PWA) `lotes/` (rascunhos, fora do git).

## Economia de leitura — regra permanente

1. **Decida a zona antes de abrir arquivo** (tabela abaixo). Leia só o que ela manda; nunca releia o projeto.
2. **Nunca** abra `dados/prova-*.js`, `dados/indice-*.js` nem `resumos/*/resumo.js` inteiros, e **nunca** rode `grep`/`Grep` sem filtro dentro de `dados/` (linhas de questão têm KB cada). Use `npm run dados …`.
3. Em `codigo/`: `npm run mapa -- <palavra>` → Read com `offset/limit` do trecho. Nada de Read de arquivo inteiro.
4. Detalhe só sob demanda: linha da zona em `docs/ROTEADOR.md` (`grep '^| \*\*B3' docs/ROTEADOR.md`), comando em `docs/ROTEADOR.md`, regras do código em `docs/GUIA-DO-CODIGO.md` (só a seção: `grep -n '^## '`).
5. Saída de comando grande: filtro ou `| head`. `npm run conferir` já sai resumido (`--tudo` para a lista).
6. `.claude/settings.json` bloqueia o Read desses arquivos e o gancho `.claude/ganchos/proteger-leitura.mjs` recusa `cat`/`grep` sem limite neles. Histórico de projeto (andamento, feito) fica em `docs/registros/`: só por `grep`.

## Zonas (o detalhe de cada uma está em `docs/ROTEADOR.md`)

| Zona | Quando | Comece por |
|---|---|---|
| A Estrutura | tela, botão, regra, estilo, PWA, testes | `npm run mapa -- <palavra>`; `docs/GUIA-DO-CODIGO.md` § "Como o código roda" |
| A2 Cronograma de Formados | sessão do Formado | `npm run mapa -- formado`; `npm run simular-formado`; `npm run prioridade-formados` |
| A3 Carga inicial | como `dados/` carrega | `docs/PROJETO-CARGA-INICIAL.md`; `npm run medir-carga` |
| A4 Tela de Resumos | resumo na plataforma | `codigo/09e-resumos.js` via mapa |
| A5 Resumos × questões | ciclo por tema, prazo, meta | `docs/PROJETO-INTEGRACAO-RESUMOS.md`; `npm run conjuntos-por-tema` |
| A6 Férias/ano letivo | sessão fora de bloco | `codigo/05h-ferias-e-ano-letivo.js` |
| B1 Analisar questões | duplicata, auditoria, relato | `npm run dados` (`-- <prova>`, `-- <q-id>`, `-- buscar`, `-- taxonomia`, `-- resumo-assuntos`); `npm run conferir -- --resumo`; `npm run relatos` |
| B2 Adicionar questões | prova/lote novo | `dados/ADICIONAR.md` + `dados/PADRAO-EXPLICACAO.md` (`dados/LEIA-ME.md` se precisar); `npm run nova-prova` → `npm run adicionar-questoes --simular`; `npm run texto-oficial` |
| B3 Reposições | anulada/desatualizada | `docs/REPOSICOES-DE-QUESTOES.md` (seção 0); `npm run reposicoes` |
| B4 Adequação/diretriz | padrão, diretriz nova | `npm run auditoria-padrao` (`-- diretriz X`); `npm run referencias-a-conferir`; `npm run anotar-conferencia`; skill `conferir-referencias` |
| B5 Resumos (texto) | escrever resumo | `docs/PROJETO-RESUMOS.md`; `resumos/LEIA-ME.md`; `npm run resumo -- <tema> --exigir` |
| B6 Didática | reescrever explicação | `docs/PROJETO-DIDATICA.md`; `npm run didatica -- trilha`; gravar com `npm run atualizar-dados` |
| B7 Simulados autorais | revisão após prova nova | `docs/PROJETO-REVISAO-DOS-SIMULADOS.md`; `npm run medir-bancos`; `npm run conferir-numeros`; `npm run vigencia`; `npm run pos-simulado`; `npm run figuras` |
| C Dados/nuvem | campo, tabela, sync | `docs/GUIA-DO-CODIGO.md` § "Nuvem"; `nuvem/LEIA-ME.md`; `npm run testar-sql` |
| D Histórico | decisões passadas | `RESUMO-PROJETO-ESC.md` §4–5; `docs/HISTORICO.md` por busca |
| E Sugestões da plataforma | feedback/relatos | skill `sugestoes-da-plataforma` |

Pedido que cruza zonas: comece pela A e consulte B1 por comando.

## Regras que valem sempre

- `escapeHtml()` em todo texto de usuário/conteúdo no HTML. Funções globais, sem import; código que roda na carga não toca em `db` (`aposBancoPronto`).
- Questão da semente é ficha + corpo sob demanda: `garantirCorpos(ids)`/`depoisDosCorpos`; copiar com `questaoInteira(q)` (nunca `{...q}`).
- Padrão de ação: mudar `db` → `saveState()` → `render()`. Mudança de modelo de dados = migração em `loadState`.
- Arquivo de `codigo/` ≤ 1.400 linhas, começa com `/* codigo/<nome>.js — …`; arquivo novo entra em `ESC_ARQUIVOS` (index.html) e no mapa de `docs/GUIA-DO-CODIGO.md`.
- Explicação de questão é autoral, de fonte primária, com referência lida e datada (`ferramentas/edicoes-vigentes.json`); prova nova segue `dados/PADRAO-EXPLICACAO.md`. `npm run otimizar-imagens` para figura nova.
- Nunca edite à mão a versão do `index.html`, `dados/indice-*.js`, `dados/CATALOGO.md`, `resumos/conjuntos-por-tema.js`.
- Comentário diz o porquê; histórico vai para `docs/HISTORICO.md`. Nenhuma dependência nova.

## Ao terminar

Zona A/C: `npm run publicar` + `npm run testar-mudanca`. Zona B: `npm run conferir -- <prova>` + `npm run publicar`. (`npm test` = suíte inteira, ~3 min; instalar: `npm ci`.)
Pasta, ferramenta ou comando novo: uma linha em `docs/ROTEADOR.md` (e na tabela acima se for zona nova). O teste de higiene confere.

**Antes de começar numa branch:** `git fetch origin`; se ela tiver commits fora do main, não a reinicie: `git merge origin/main` (conflito de versão/índices se resolve com `npm run publicar`).
