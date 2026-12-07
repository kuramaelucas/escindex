# Projeto: revisão dos simulados autorais à luz das provas adicionadas depois

Escrito em 07/12/2026. **Só o plano — nada foi executado.** Muitas provas ainda vão entrar; este documento existe para que cada prova nova dispare a revisão certa, em vez de uma releitura geral dos simulados de tempos em tempos.

## 1. Por que revisar

Cada simulado autoral (lista em `ferramentas/bancos-adaptados.json`; auditorias em `docs/auditoria-simulado-*.md`) foi construído e medido **contra o banco do dia em que foi escrito**:

| Simulado | Prova-guia | Construído em | Provas que o banco tinha então |
|---|---|---|---|
| `banco-simulado-epm-2` … `-6`, `banco-unifesp-2024-adaptado`, `banco-didatico` | ver `bancos-adaptados.json` | out/2026 | as de out/2026 |

Desde então entraram provas (a última: USP-SP 2027, 07/12/2026), e vão entrar muitas outras. Cada prova nova pode tornar o simulado pior em quatro pontos, sem ninguém mexer nele:

1. **Repetição e semelhança.** A regra de construção proíbe questão autoral com mais de 50% de semelhança com uma real e questão que repete a decisão de outra do banco. A conferência foi feita contra as provas **daquela época**: uma prova nova pode trazer um caso quase igual ao autoral. O aluno que fez a real percebe a cópia (e a autoral perde valor de simulado), ou o contrário: a real nova parece "já vista".
2. **Representatividade.** A distribuição por área copia a da prova-guia, mas os assuntos foram escolhidos olhando a incidência do banco de então. Com mais provas, "o que mais cai" muda (`npm run prioridade-formados`, `dados -- resumo-assuntos`): assunto que virou raro pode estar sobrando, e tema que passou a cair muito pode faltar.
3. **Vigência.** As explicações citam diretrizes; uma prova nova costuma ser a primeira a cobrar uma edição nova, e é o sinal mais barato de que a explicação autoral ficou velha (o resto do sistema de referências — `auditoria-padrao -- diretriz`, `edicoes-vigentes.json` — já cuida disso, aqui só se liga o gatilho).
4. **Calibração da dificuldade.** O alvo de dificuldade (15/45/40) e a letra/posição do gabarito foram calibrados pelas provas existentes; mais provas mudam a régua, sobretudo da banca da prova-guia.

## 2. O gatilho: cada prova nova

Ao fim da receita de prova nova (CLAUDE.md, "Conteúdo", passo 5), para a prova `P` recém-gravada:

1. **Semelhança contra todos os simulados** — para cada questão de `P`, a autoral mais parecida em cada banco adaptado. Hoje dá para fazer à mão com `npm run dados -- buscar "<trecho>"`; a ferramenta a escrever (seção 4) usa a mesma medida de semelhança de `medir-banco-adaptado.mjs` (limite de 50%) e lista os pares acima de, digamos, 40% para alguém ler.
2. **Decisão repetida** — o par passa do limite, ou é a mesma pergunta com outro caso (mesmo assunto + mesma conduta no gabarito)? A autoral é a que muda: a real é transcrição de prova pública e não se reescreve.
3. **Diretrizes** — se `P` cita/cobra edição que ainda não está em `ferramentas/edicoes-vigentes.json`, acrescentá-la e rodar `npm run referencias-a-conferir`: a lista já inclui as questões dos simulados.
4. **Representatividade** (não a cada prova; a cada 5 provas novas ou a cada banca nova) — rodar `npm run medir-bancos -- --md` e comparar a cobertura de assuntos de cada simulado com a incidência atual. Troca de questão só quando um assunto que hoje está entre os 30 mais cobrados não aparece em nenhum simulado.

## 3. Regras para a troca

- Questão autoral trocada **mantém posição, área, assunto da taxonomia (salvo troca por representatividade) e letra do gabarito** — senão as metas do banco (letra, posição por tamanho, área) quebram; `node ferramentas/medir-banco-adaptado.mjs <banco> <prova-guia> --exigir` tem de continuar passando.
- Explicação nova segue o padrão vigente (`dados/PADRAO-EXPLICACAO.md`) e a referência traz a data em que o texto foi lido.
- **Alunos que já fizeram o simulado:** trocar a questão muda a nota antiga. Antes de gravar, `npm run pos-simulado -- <sim> <backup>` mostra quem fez; a troca entra com `questaoAlterada` (a frase diz o que mudou) e vai anotada no registro abaixo.
- Gravação por `npm run atualizar-dados`, depois `npm run conferir -- <banco>` e `npm run publicar`.

## 4. Ferramenta a escrever (quando a fila justificar)

`npm run revisar-simulados -- <prova-nova>` (`ferramentas/revisar-simulados.mjs`), só leitura:

- lê os bancos de `bancos-adaptados.json` e a prova nova;
- para cada questão da prova, a autoral mais parecida em cada banco (semelhança do enunciado, mesmo assunto, mesmo gabarito-conduta);
- lista as diretrizes que a prova cita e que faltam em `edicoes-vigentes.json`;
- escreve a fila em `docs/REVISAO-DOS-SIMULADOS-FILA.md` (gerado) e falha com `--exigir` se houver par acima de 50%.

Antes dela existir, o passo 1 da seção 2 é feito por busca, só nas questões da prova nova cujo assunto aparece em algum simulado.

## 5. Registro

| Data | Prova que disparou | Simulado / posição | Motivo | O que foi feito |
|---|---|---|---|---|
| — | — | — | — | (nenhuma revisão feita ainda) |
