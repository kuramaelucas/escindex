# Teste de uso como aluno — 08/12/2026

Branch `claude/epic-hopper-lqjhrp` (PR #211 ainda fora do main).

**Situação:** os erros E1 a E6 foram corrigidos em seguida (08/12/2026; ver `docs/HISTORICO.md` e `testes/inicio-fora-de-bloco.test.mjs`). Decisões: depois da data-alvo é reta final de verdade (sem tema da vez); o 6º ano que está terminando não recomeça o 6º — o calendário cadastrado é o da próxima turma e o caminho é Formado(a). Os itens de texto/visual (T1–T5) e as sugestões (S1–S3) foram corrigidos no mesmo dia, com as decisões registradas em cada item (`testes/texto-e-sugestoes-do-teste-de-uso.test.mjs`).

## Como foi feito

- Script Playwright temporário (`testes/_exploracao.mjs`, já apagado), servidor de `testes/servidor.mjs` com nuvem desligada e **texto das questões sob demanda** (`corposSobDemanda: true`, como o aluno abre). `navigator.webdriver` foi forçado a `false` para as perguntas de primeira vez e o tutorial abrirem como para uma pessoa.
- Relógio fixo em **15/10/2026** (bloco em curso) e **08/12/2026** (fim de ano, férias).
- Perfis (`fazerLoginDemo("aluno")` + `u.anoFaculdade` / escolha do modo pela própria janela "Como você quer começar?"):
  3º, 4º e 5º ano; 6º ano "do zero" e "reparar falhas por tema"; Formado(a) "construir do zero" e "reparar e manter";
  cada um **novo** (sem resposta) e **com histórico** (300–400 respostas gravadas por `registrarResposta`, metade erradas, nos últimos 120 dias, resumos dos temas de agora marcados como lidos → temas atrasados).
  No celular (390×844): 4º ano, 6º reparar e Formado do zero, com histórico.
- Fluxos: primeira entrada + recarga, Início (meta, "Seu tema", "Prazo dos temas", "Pôr em dia", "Usar a sugestão"/"Manter minha meta", "mudar a data"), sessão recomendada (10 respostas com confiança, "Ver no resumo"), Resumos (linha do tempo, abrir, "Ir para as questões", "Marcar como lido", questões pós-leitura), Revisão › Praticar ("Ler o resumo antes?"), trilha por erro ("Ir direto para as questões"), Flashcards, Simulados, Provas Antigas, Meu Desempenho, Histórico, Favoritos, Meta, Meu Grupo, Perfil, busca Ctrl+K.
- Em cada tela: `pageerror`, `console.error`, toasts de erro, texto com `undefined`/`NaN`/`null`/`(s)`/`[object Object]`/"Livro de Ouro"/menção ao controle de videogame, tela vazia e botão que não muda nada.
- Capturas (escala 1) em `/tmp/claude-0/s/765533133096/scratchpad/shots/` — as citadas abaixo começam com `Z`.

**Resultado geral:** nenhum `pageerror`, nenhum `console.error` e nenhum toast de erro da plataforma em 31 cenários. Nenhum "undefined/NaN/(s)" vindo do código (o único "(s)" encontrado é do enunciado original de uma questão de prova: "formado pela(s) cabeças…"). O Livro de Ouro e o cartão do controle de videogame não aparecem em lugar nenhum sem controle. Primeira entrada abre, na ordem, modo da plataforma → (6º ano) grupo do calendário → (6º/Formado) "Como você quer começar?" → tutorial; depois de recarregar, nada reabre. Os problemas são de **lógica/coerência de tela**, listados abaixo.

---

## Erros (do mais grave ao menos grave)

### E1. "Pôr em dia" no Início mostra o id cru do tema (`doenca-peptica`, `hipertensao-na-gestacao`) em vez do título
- **Perfil:** qualquer aluno com tema atrasado (visto em 3º, 4º, 5º, 6º reparar e Formado, com histórico). **Datas:** 15/10 e 08/12.
- **Passos:** aluno com histórico e temas atrasados → abrir a plataforma (ou recarregar) → Início → cartão "Prazo dos temas" / "Reta final" → lista "Pôr em dia".
- **Apareceu:** `doenca-peptica · prazo 19/06/2026 · 0 de 20 feitas`, `hepatites`, `cirrose`, `apendicite-aguda`… — e continua assim mesmo 6 s depois, com o catálogo de resumos já carregado. Em Resumos a mesma lista aparece com o título certo. **Esperado:** "Doença péptica…" etc.
- **Console:** nada.
- **Provável causa:** `cronogramaDeTemas(u)` (`codigo/05i-prazo-do-cronograma.js:77`) guarda o resultado em `_cacheCronogramaDeTemas` com chave `u.id|_geracaoDb|respostas|hoje|dataAlvo`; o `titulo` de cada item vem de `estadoDoTema` → `tituloDoTema` → `tituloDoResumo` (`09e-resumos.js:51`), que devolve o id enquanto o catálogo não chegou. Quando o catálogo chega há redesenho, mas a chave do cache não mudou e o título cru fica até o próximo `saveState()`. Desenho: `htmlPorEmDia` (05i, linha ~246).
- **Captura:** `Z1-slugs-inicio.png`, `Z5-ferias-bloco-encerrado.png`.

### E2. Formado(a) e 6º ano "reparar" em outubro: "Reta final" e "Tema agora" ao mesmo tempo, com todos os temas atrasados
- **Perfil:** Formado(a) (zero e reparar e manter) e 6º ano reparar falhas por tema, com histórico. **Data:** 15/10/2026.
- **Passos:** escolher o modo na primeira entrada → Início.
- **Apareceu:** cartão "Reta final — Passou de 15/09/2026: sem tema novo — agora é revisão, erros e simulados", com **"Pôr em dia: 171 temas passaram do prazo (3839 questões)"**; ao mesmo tempo, no cartão "Seu tema", **"Tema agora: Ciclo menstrual…"** com "Fazer as questões", e o topo diz "Resumo indicado … resumo atrasado". A sessão recomendada não traz o tema (origens só `nao_vista`/`revisao_nova`). Para o aluno **novo** no mesmo dia, os 171 temas aparecem como "próximos" e nenhum como "agora" (a linha do tempo de Resumos não tem onde descer).
- **Esperado:** uma mensagem só — ou reta final (sem tema da vez), ou tema da vez com prazo válido. 171 temas "atrasados" para quem chegou agora desanima; a data-alvo de um Formado que entra depois de 15/09 provavelmente deveria pular para o ano seguinte (em 08/12 é o que acontece: prova-alvo vira 2027 e o cronograma volta a ter "agora" e "próximos").
- **Console:** nada.
- **Provável:** `dataAlvoDoCronograma` (`05i`, linha 34: `retaFinal: data < hoje` usando a prova de 01/12/2026) × `cicloDoAluno`/`htmlCartaoDoCicloPorTema` (`05g`, linha 340), que continua escolhendo "tema agora" pela trilha.
- **Captura:** `Z2-formado-reta-final-e-tema-agora.png`.

### E3. 6º ano em outubro mostra "Bloco atual" de janeiro de 2027
- **Perfil:** 6º ano (zero e reparar), novo e com histórico. **Data:** 15/10/2026 (o calendário do 6º ano é 04/01/2027 a 31/10/2027).
- **Passos:** escolher o grupo na janela "Em qual grupo você está no 6º ano?" → Início.
- **Apareceu:** "Bloco atual: Anestesiologia, Dor e Medicina Intensiva (04/01/2027 – 31/01/2027)", cronograma com 6 temas "agora" e sessão com origem `bloco_atual` — antes de o calendário começar. No modo "reparar", o mesmo Início ainda mostra "Seu tema: Ciclo menstrual" (trilha) e "Reta final".
- **Esperado:** "seu calendário começa em 04/01/2027" (ou prévia), não "bloco atual" com datas futuras; e um único tema da vez.
- **Provável:** `renderInicioAluno` (`07-telas-iniciais.js:528`, o texto vem de `bloco`) e o cálculo do bloco atual em `04b-consultas-rodizio-e-permissoes.js` (rodízio) quando nenhum bloco contém hoje.
- **Captura:** `Z3-6ano-bloco-futuro.png`.

### E4. Em férias (08/12) o Início ainda fala de "Bloco atual" encerrado e de "Tema agora"
- **Perfil:** 3º, 4º e 5º ano. **Data:** 08/12/2026 (o último bloco terminou em 04/12; `periodoDeFerias()` reconhece as férias e a sessão sai certa: revisão do ano + prévia do próximo bloco).
- **Passos:** Início.
- **Apareceu:** "Bloco atual: Psiquiatria & Vigilância em Saúde (09/11/2026 – 04/12/2026)"; "Seu tema — Tema agora: Princípios e organização do SUS" com "Ler o resumo (recomendado)"; "Resumo indicado … resumo atrasado"; "Pôr em dia: 74 temas" (3º ano). Nada no Início diz que são férias.
- **Esperado:** o topo dizer que é período de férias (e o que a sessão faz), sem "bloco atual" vencido nem "tema agora".
- **Provável:** `renderInicioAluno` (07) não consulta `periodoDeFerias` (`05h-ferias-e-ano-letivo.js:58`); `htmlCartaoDoCicloPorTema` (05g) idem.
- **Captura:** `Z5-ferias-bloco-encerrado.png`.

### E5. Modo "reparar" diz que o resumo é opcional, mas o topo do Início diz "resumo atrasado — leia-o antes"
- **Perfil:** 6º ano reparar falhas por tema e Formado reparar e manter. **Datas:** ambas.
- **Apareceu:** no cartão "Seu tema": "1. Resumo (opcional neste caminho)"; logo acima, em "Pronto para estudar?": "Resumo indicado: … · **resumo atrasado** · leia-o antes das questões do tema".
- **Esperado:** no caminho de reparar, o selo "resumo atrasado" não deveria aparecer (ou dizer "opcional").
- **Provável:** `situacaoResumoEQuestoes` (`05g-ciclo-por-tema.js:258`, texto na linha 282) não olha `modoDeInicio(u)`.
- **Captura:** `Z3-6ano-bloco-futuro.png`.

### E6. Celular: botão "Fazer as questões de <tema>" sai do cartão
- **Perfil:** 4º ano com histórico (temas lidos com questões atrasadas), viewport 390×844. **Data:** 15/10.
- **Apareceu:** o botão "Fazer as questões de Síndromes coronarianas aguda e crôn…" passa da borda direita do cartão "Pronto para estudar?" e o texto é cortado.
- **Esperado:** o botão quebrar a linha ou o nome do tema ir abaixo.
- **Provável:** `situacaoResumoEQuestoes` (05g, linha 288: botão com o título inteiro) + falta de `white-space: normal` no `.btn` desse lugar (`estilo.css`).
- **Captura:** `Z4-celular-botao-cortado.png`.

---

## Texto/visual estranho

- **T1 — corrigido.** Reta final agora explica: 15/09 = fim dos temas, a prova-alvo vem depois. Original: "Prova-alvo: 01/12/2026 · faltam 47 dias" convive com "Reta final: passou de 15/09/2026" no mesmo Início (Formado, 15/10). As duas datas estão certas, mas sem explicar a relação parecem contraditórias.
- **T2 — corrigido.** O texto diz de onde vêm as questões do dia (conjuntos de temas lidos × temas em manutenção). Original: "Não esquecer: **0 temas em manutenção · 10 questões para hoje**" (Formado reparar e manter, 15/10) — zero temas e dez questões na mesma frase.
- **T3 — corrigido.** Textos dizem "cerca de 20"; o conjunto não foi limitado (decisão: só texto + lotes de 20, ver S3). Original: "Pôr em dia" e a linha do tempo mostram conjuntos de **30, 40 e até 64 questões** ("Pré-natal · 1 de 40", `cuidados-perioperatorios` = 64, `neurologia` = 60, `oftalmologia` = 61) enquanto o guia, o tutorial e o modo de início falam em "conjunto planejado de 20". 45 dos 171 conjuntos têm mais de 20 (assuntos vizinhos incorporados). Coerente com o código (`e.ids.length`), mas estranho para o aluno; "Ir para as questões" no 6º ano abre uma sessão de 63–64 questões.
- **T4 — corrigido.** Decisão: nas férias o "Pôr em dia" vira sugestão dos temas do ano que ficaram sem fazer, pelos que mais caem, sem o total de questões; a prévia do próximo bloco na sessão recomendada fica como estava. Original: 3º ano em 08/12, com histórico: os **74** temas do ano aparecem como "atrasados" (nenhum como "anterior") e "Pôr em dia" lista 1677 questões; no 4º ano o mesmo dia mostra 55 anteriores + 85 atrasados. Parece depender só de quando caiu a primeira resposta; vale conferir se é o desejado logo no começo das férias.
- **T5 — corrigido.** Decisão: aluno envia só à faculdade ou a grupo; o envio ao banco geral saiu do aluno (residente e equipe mantêm). Original: No menu do aluno aparece "Enviar Questões" (item do grupo "Mais"). Confirmar se é para aluno.

## Sugestões

- **S1 — feito.** Depois de "Marcar como lido" a página fica onde estava (só um toast); o bloco "Questões pós-leitura · Continuar as questões" funciona, mas fica no fim do texto. Rolar até ele ou repetir o botão no toast ajudaria.
- **S2 — feito.** Em "Pôr em dia", com dezenas de temas, ordenar pelos que mais caem (e não só pelo prazo mais antigo) ou limitar a sugestão a "os 4 que mais valem a pena".
- **S3 — feito.** Abre em lotes de 20. "Ir para as questões" de um conjunto grande (64) poderia abrir em lotes de 20, como a sessão recomendada.

## O que funcionou como esperado

- Tema da semana vem **primeiro** na sessão recomendada sempre que existe tema "agora" com resumo lido (3º, 4º, 5º, 6º zero; 6º reparar e Formado em 08/12). Nenhuma sessão repetiu questão nem trouxe questão já respondida.
- "Ver no resumo" abre a janela com a seção certa e o parágrafo em destaque; "Voltar à questão" volta.
- Linha do tempo de Resumos desce até o tema de agora (item visível sem rolar) quando há tema de agora.
- Revisão › Praticar pergunta "Ler o resumo antes?"; trilha por erro pergunta o mesmo e "Ir direto para as questões" abre a sessão.
- Pós-leitura: "Marcar como lido" → "Questões pós-leitura: 4 de 20 … Continuar as questões" → sessão com as 16 que faltam.
- Busca Ctrl+K abre, acha "sepse" e abre a questão. Flashcards, Simulados, Provas Antigas, Meu Desempenho, Histórico, Favoritos, Meta, Meu Grupo e Perfil abriram sem erro nos dois tamanhos de tela.
- Questões dissertativas na sessão aparecem com caixa de resposta (sem alternativas), como esperado.

## Verificações pedidas

- `npm run simular-formado -- --exigir`: **passou** ("Tudo dentro do esperado"; 99% das novas da trilha; misturas por fase dentro da tolerância).
- `npm run testar-mudanca` (suíte inteira, 383 testes): **382 passaram, 1 falhou** — `o CLAUDE.md cita toda pasta de primeiro nível…`, por causa da pasta temporária `PW/` (link do Chromium) criada para este teste. Não é defeito da plataforma; a pasta foi apagada.

## Limites deste teste

- O histórico foi gerado com `registrarResposta` em datas passadas, mas a revisão espaçada é agendada a partir do relógio do teste; por isso "errou ou acertou no chute (0)" na Revisão não é achado.
- A escolha do modo da plataforma foi sempre "Ficar no resumido"; o modo estatístico não foi percorrido.
- O controle de videogame não foi conectado (só conferido que nada dele aparece sem controle).
