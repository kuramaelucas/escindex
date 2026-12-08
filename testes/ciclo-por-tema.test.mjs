/* Ciclo por tema (codigo/05g-ciclo-por-tema.js): ler o resumo → conjunto planejado → resultado →
   releitura opcional. Leitura obrigatória só para quem constrói do zero e só antes de ler; o
   progresso sai da primeira resposta (segunda passagem continua de onde parou); abaixo de 75%
   sugere o resumo sem travar o tema seguinte; Formado "como está" fica fora do ciclo. */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { subirServidor } from "./servidor.mjs";

let navegador, servidor;
before(async () => { navegador = await chromium.launch(process.env.ESC_CHROMIUM ? { executablePath: process.env.ESC_CHROMIUM } : {}); servidor = await subirServidor({ semNuvem: true }); });
after(async () => { await navegador?.close(); await servidor?.fechar(); });

async function abrir(data = "2026-10-15"){
  const contexto = await navegador.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });
  await contexto.route(/supabase\.co/, r => r.abort());
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on("pageerror", e => erros.push(e.message));
  // meio do ano letivo: nas férias (dezembro) não há tema da vez nem "Bloco atual" (05g pausaDoTemaDaVez, 05h).
  // Formado(a) usa dezembro: em outubro já passou a data-alvo da prova de 01/12 (reta final, sem tema da vez)
  await pagina.clock.setFixedTime(new Date(data + "T12:00:00"));
  await pagina.goto(servidor.url + "index.html");
  await pagina.waitForFunction(() => typeof db !== "undefined" && db && typeof render === "function");
  // partes ainda desligadas no ar (CONFIG.integracaoResumos): o teste as liga para conferir o código que espera a fase 3
  await pagina.evaluate(() => { CONFIG.integracaoResumos.modoDeInicio = true; CONFIG.integracaoResumos.cicloNoInicio = true; });
  await pagina.evaluate(() => { fazerLoginDemo("aluno"); fecharModal(); conjuntosPorTema(); resumoDoAssunto(null); });
  await pagina.waitForFunction(() => window.EscResumos && window.EscResumos.conjuntos && window.EscResumos.catalogo);
  return { pagina, contexto, erros };
}

test("ciclo: graduando tem a leitura recomendada mas pode pular, continua de onde parou, < 75% sugere reler sem travar o próximo", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(); u.anoFaculdade = "4º ano"; db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      const c0 = cicloDoAluno(u), e = c0.atual;
      // procura um tema com resumo na ordem (o bloco pode começar por um sem resumo)
      const comResumo = e.semResumo ? null : e;
      const caminho = c0.caminho, recom = leituraRecomendada(u, comResumo);
      navigate("inicio"); const txt0 = document.body.innerText; const cartao = txt0.includes("Seu tema");
      const botoes = txt0.includes("Ler o resumo (recomendado)") && txt0.includes("Pular para as questões");
      // sem ler, as questões abrem do mesmo jeito (leitura nunca obrigatória, 24/11/2026)
      iniciarQuestoesDoTema(comResumo.chave); const abriuSemLer = !!state.sessaoAtual && state.route === "sessao";
      state.sessaoAtual = null; navigate("inicio");
      marcarResumoComoLido(comResumo.chave, true);
      const liberou = !leituraRecomendada(u, estadoDoTema(u, comResumo.chave));
      iniciarQuestoesDoTema(comResumo.chave);
      const sessao = state.sessaoAtual ? state.sessaoAtual.itens.map(i => i.questaoId) : [];
      const motivo = state.sessaoAtual ? state.sessaoAtual.itens[0].motivo : "";
      state.sessaoAtual = null; navigate("inicio");
      // 1ª passagem: responde 5 (revisão depois não conta); a 2ª passagem continua nas outras
      const ids = estadoDoTema(u, comResumo.chave).ids, hoje = hojeISO();
      ids.slice(0, 5).forEach(id => db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: id, correta: true, data: "2026-01-10" }));
      db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: ids[0], correta: false, data: hoje });   // revisão
      const meio = estadoDoTema(u, comResumo.chave);
      // fecha o tema com 50%: abaixo do corte → sugere reler; o atual já é outro tema
      ids.slice(5).forEach((id, i) => db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: id, correta: i % 3 === 0, data: hoje }));
      const fim = estadoDoTema(u, comResumo.chave), c1 = cicloDoAluno(u);
      render(); const texto = document.body.innerText;
      // releu depois de fechar: a sugestão some
      u.resumosLidos[comResumo.chave] = "2099-01-01"; render(); const depoisDeReler = document.body.innerText.includes("Reler o resumo") && document.body.innerText.includes("abaixo de 75%");
      return { caminho, recom, cartao, botoes, abriuSemLer, liberou, n: sessao.length, idsN: ids.length, motivoOk: /Conjunto planejado/.test(motivo),
        meio: { feitas: meio.feitas, acertos: meio.acertos, proximas: meio.proximas.length },
        fim: { concluido: fim.concluido, abaixo: fim.abaixoDoCorte }, outroTema: c1.atual && c1.atual.chave !== comResumo.chave, ultimo: c1.ultimoConcluido && c1.ultimoConcluido.chave === comResumo.chave,
        sugere: texto.includes("Reler o resumo") && texto.includes("abaixo de 75%") && texto.includes("o próximo tema já está liberado"), depoisDeReler };
    });
    assert.equal(r.caminho, "graduando");
    assert.equal(r.recom, true); assert.ok(r.cartao); assert.ok(r.botoes, "ler (recomendado) + pular");
    assert.ok(r.abriuSemLer, "sem ler, as questões abrem mesmo assim");
    assert.ok(r.liberou); assert.equal(r.n, r.idsN); assert.ok(r.motivoOk);
    assert.deepEqual(r.meio, { feitas: 5, acertos: 5, proximas: r.idsN - 5 }, "a revisão não conta e a passagem seguinte continua de onde parou");
    assert.deepEqual(r.fim, { concluido: true, abaixo: true });
    assert.ok(r.outroTema && r.ultimo);
    assert.ok(r.sugere); assert.equal(r.depoisDeReler, false);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("ciclo: reparar e manter (Formado) vai direto às questões, tema ≥ 75% entra em \"Não esquecer\"; tema sem resumo diz por quê", async () => {
  const { pagina, contexto, erros } = await abrir("2026-12-08");
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(); u.anoFaculdade = "Formado(a)"; db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      u.modoDeInicio = "reparar-manter"; const c = cicloDoAluno(u);
      const semLeitura = !leituraRecomendada(u, c.atual);
      const vazio = temasEmManutencao(u).length;
      // fecha o tema atual com 100%: entra em manutenção, e o ciclo segue para outro tema
      const e = c.atual, hoje = hojeISO();
      e.ids.forEach(id => db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: id, correta: true, data: hoje }));
      const mantidos = temasEmManutencao(u).map(x => x.chave);
      const itens = questoesNaoEsquecer(u);
      const doTema = itens.every(it => window.EscResumos.conjuntos[e.chave].assuntos.includes(getQuestao(it.questaoId).assuntoId));
      const novas = itens.every(it => !e.ids.includes(it.questaoId));
      navigate("inicio"); const card = document.body.innerText.includes("Não esquecer");
      // um tema lido e não terminado: as pós-resumo vêm primeiro
      const outro = cicloDoAluno(u).atual;
      let primeiroPosResumo = null;
      if(outro && !outro.semResumo){ u.resumosLidos = u.resumosLidos || {}; u.resumosLidos[outro.chave] = hoje; primeiroPosResumo = outro.ids.includes(questoesNaoEsquecer(u)[0].questaoId); }
      u.modoDeInicio = "zero"; const zero = caminhoDoCiclo(u);
      // desde 25/11/2026 todo assunto tem resumo; o caminho "sem resumo" continua valendo para assunto
      // novo da taxonomia, então o teste monta um conjunto provisório quando o arquivo não tem nenhum
      const cj = window.EscResumos.conjuntos;
      let chaveSem = Object.keys(cj).find(k => cj[k].semResumo);
      if(!chaveSem){ const base = cj[Object.keys(cj)[0]]; chaveSem = "ass-teste-sem-resumo"; cj[chaveSem] = { semResumo: true, assunto: chaveSem, assuntos: [chaveSem], ids: base.ids.slice(0, 5) }; }
      const eSem = estadoDoTema(u, chaveSem);
      iniciarQuestoesDoTema(chaveSem); const abriuSemResumo = state.route === "sessao";
      return { caminho: c.caminho, semLeitura, vazio, mantido: mantidos.includes(e.chave), n: itens.length, doTema, novas, card, primeiroPosResumo, outroTema: outro && outro.chave !== e.chave,
        zero, semResumo: eSem.semResumo, recSem: leituraRecomendada(u, eSem), abriuSemResumo };
    });
    assert.equal(r.caminho, "reparar-manter"); assert.ok(r.semLeitura, "reparar não recomenda ler antes");
    assert.equal(r.vazio, 0); assert.ok(r.mantido, "tema ≥ 75% entra em manutenção");
    assert.ok(r.n > 0 && r.n <= 10, "meta pequena: " + r.n); assert.ok(r.doTema && r.novas, "questões novas do tema mantido, fora do conjunto");
    assert.ok(r.card); assert.ok(r.outroTema);
    if(r.primeiroPosResumo !== null) assert.ok(r.primeiroPosResumo, "pós-resumo não feitas vêm primeiro");
    assert.equal(r.zero, "zero");
    assert.deepEqual([r.semResumo, r.recSem, r.abriuSemResumo], [true, false, true]);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("prática extra: acima das 20, fora do conjunto e nunca respondidas, origem pela proporção do perfil; o conjunto não muda", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(); db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      const conj = window.EscResumos.conjuntos;
      // o tema com resumo que tem mais questões fora do conjunto, dos dois lados (consolidação e residência)
      const ativas = questoesParaEstudo(u.id);
      const chave = Object.keys(conj).filter(k => !conj[k].semResumo).map(k => {
        const fora = ativas.filter(q => conj[k].assuntos.includes(q.assuntoId) && !conj[k].ids.includes(q.id) && !ehDissertativa(q));
        return { k, cons: fora.filter(ehConsolidacao).length, res: fora.filter(q => !ehConsolidacao(q)).length };
      }).filter(x => x.cons >= 10 && x.res >= 10).sort((a, b) => (b.cons + b.res) - (a.cons + a.res))[0].k;
      const idsAntes = JSON.stringify(conj[chave].ids);
      const uma = conj[chave].ids[0]; db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: uma, correta: true, data: hojeISO() });
      const fora = conj[chave].ids.filter(id => id !== uma)[0];
      const naoFeita = ativas.find(q => conj[chave].assuntos.includes(q.assuntoId) && !conj[chave].ids.includes(q.id) && !ehDissertativa(q));
      db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: naoFeita.id, assuntoId: naoFeita.assuntoId, correta: false, data: hojeISO() });
      const fracoes = {};
      for(const ano of ["3º ano", "Formado(a)"]){
        u.anoFaculdade = ano;
        const m = montarPraticaExtra(u, chave, 10);
        fracoes[ano] = { n: m.itens.length, cons: m.itens.filter(it => ehConsolidacao(getQuestao(it.questaoId))).length, esperado: Math.round(10 * fracaoConsolidacao(u)),
          foraDoConjunto: m.itens.every(it => !conj[chave].ids.includes(it.questaoId)), nuncaRespondida: m.itens.every(it => it.questaoId !== naoFeita.id),
          doTema: m.itens.every(it => conj[chave].assuntos.includes(getQuestao(it.questaoId).assuntoId)), motivo: m.itens[0].motivo };
      }
      return { fracoes, intocado: JSON.stringify(conj[chave].ids) === idsAntes, fora };
    });
    for(const ano of ["3º ano", "Formado(a)"]){
      const f = r.fracoes[ano];
      assert.equal(f.n, 10); assert.equal(f.cons, f.esperado, ano + ": proporção de consolidação do perfil");
      assert.ok(f.foraDoConjunto && f.nuncaRespondida && f.doTema, ano);
      assert.match(f.motivo, /Prática extra de .*além das \d+ do conjunto/);
    }
    assert.notEqual(r.fracoes["3º ano"].cons, r.fracoes["Formado(a)"].cons, "a origem muda com o perfil");
    assert.ok(r.intocado, "o conjunto de 20 não muda");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("no ar hoje: só a pós-leitura — sem pergunta de início nem cartão no Início; marcou lido, o conjunto aparece no fim do resumo", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(() => {
      Object.assign(CONFIG.integracaoResumos, { modoDeInicio: false, cicloNoInicio: false, posLeitura: true });
      const u = usuarioAtual(); u.anoFaculdade = "Formado(a)"; delete u.modoDeInicio; db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      const pergunta = perguntarModoDeInicio({ mesmoComAutomacao: true });
      navigate("inicio"); const cartao = document.body.innerText.includes("Seu tema");
      const id = window.EscResumos.catalogo[0].id;
      lerResumoDoAssunto(id);
      return { pergunta, cartao, id };
    });
    await pagina.waitForSelector(".resumo-lido");
    const r2 = await pagina.evaluate(id => {
      const antes = !!document.querySelector(".resumo-pos-leitura");
      marcarResumoComoLido(id, true);
      const depois = document.querySelector(".resumo-pos-leitura"), texto = depois ? depois.innerText : "";
      if(depois) depois.querySelector("button").click();
      return { antes, texto, sessao: state.route === "sessao" && state.sessaoAtual.itens.length };
    }, r.id);
    Object.assign(r, r2);
    assert.equal(r.pergunta, false); assert.equal(r.cartao, false); assert.equal(r.antes, false);
    assert.match(r.texto, /questões pós-leitura/);
    assert.ok(r.sessao > 0);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("assunto incorporado ao resumo: quem já fez as 20 do tema recebe as novas primeiro, com o motivo", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(); db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      const c = window.EscResumos.conjuntos, chave = Object.keys(c).find(k => (c[k].incorporadas || []).length);
      const t = c[chave], inc = new Set(t.incorporadas), base = t.ids.filter(id => !inc.has(id));
      const ordemOk = t.ids.slice(0, inc.size).every(id => inc.has(id));
      // fez as originais antes de o assunto vizinho entrar no resumo
      base.forEach(id => db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: id, correta: true, data: "2026-01-10" }));
      const e = estadoDoTema(u, chave);
      u.resumosLidos = u.resumosLidos || {}; u.resumosLidos[chave] = "2026-01-09";
      const pos = htmlPosLeituraDoResumo(u, chave);
      iniciarQuestoesDoTema(chave);
      const itens = state.sessaoAtual ? state.sessaoAtual.itens : [];
      return { ordemOk, concluido: e.concluido, novas: e.novasIncorporadas, proximasSaoNovas: e.proximas.every(id => inc.has(id)), nInc: e.ids.filter(id => inc.has(id)).length,
        primeiraNova: itens.length > 0 && inc.has(itens[0].questaoId), motivo: itens[0] ? itens[0].motivo : "", avisa: /vêm primeiro|vem primeiro/.test(pos),
        doAssunto: resumoDoAssunto(t.assuntos.find(a => a !== t.assunto)) && resumoDoAssunto(t.assuntos.find(a => a !== t.assunto)).id === chave };
    });
    assert.ok(r.ordemOk, "as incorporadas abrem a lista");
    assert.equal(r.concluido, false, "o tema volta a ter o que fazer");
    assert.equal(r.novas, r.nInc); assert.ok(r.proximasSaoNovas);
    assert.ok(r.primeiraNova); assert.match(r.motivo, /incorporado/);
    assert.ok(r.avisa, "a pós-leitura diz que as novas vêm primeiro");
    assert.ok(r.doAssunto, "o assunto incorporado leva ao resumo que o cobre");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("sessão extra, resumo ao lado da meta e conjunto do tema reservado ao pós-resumo", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(); u.anoFaculdade = "4º ano"; db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      // sessão extra: padrão = metade da meta diária (mínimo 5); escolha própria vale
      u.metaQuestoesDia = 30; const padrao30 = tamanhoDaSessaoExtra(u);
      u.metaQuestoesDia = 6; const padrao6 = tamanhoDaSessaoExtra(u);
      u.metaQuestoesDia = 30; u.tamanhoSessaoExtra = 12; const escolhida = tamanhoDaSessaoExtra(u); delete u.tamanhoSessaoExtra;
      // meta batida (30 hoje): a sessão recomendada sai com a extra
      const hoje = hojeISO(), livres = questoesParaEstudo(u.id).slice(0, 30);
      livres.forEach(q => db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: q.id, assuntoId: q.assuntoId, correta: true, data: hoje }));
      montarSessaoRecomendadaDeHoje(); const nExtra = state.sessaoAtual.itens.length; state.sessaoAtual = null;
      // conjunto planejado ainda não feito não aparece na sessão recomendada
      const reservadas = questoesReservadasAoPosResumo(u);
      const sessao = montarSessaoRecomendada(u.id, 40);
      // do conjunto só entra com o motivo dizendo que as de fora acabaram naquele trecho
      const vazou = sessao.filter(it => reservadas.has(it.questaoId) && it.origem !== "complemento" && !/do conjunto do resumo/.test(it.motivo)).length;
      // tirando do banco as de fora dos conjuntos, a sessão usa as do conjunto em vez de ficar curta
      const ocultasAntes = db.questoesOcultas; db.questoesOcultas = (db.questoesOcultas || []).concat(questoesDaSessaoRecomendada(u.id).map(q => ({ usuarioId: u.id, questaoId: q.id })));
      _geracaoDb++;
      const soConjunto = montarSessaoRecomendada(u.id, 20);
      const usouConjunto = soConjunto.filter(it => reservadas.has(it.questaoId) && /do conjunto do resumo/.test(it.motivo)).length;
      db.questoesOcultas = ocultasAntes; _geracaoDb++;
      // a linha ao lado da meta: tema atual sem leitura = resumo atrasado; lido e sem questões = questões atrasadas
      db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      const e = cicloDoAluno(u).atual;
      navigate("inicio"); const antes = document.body.innerText;
      if(!e.semResumo) marcarResumoComoLido(e.chave, true);
      navigate("inicio"); const depois = document.body.innerText;
      return { padrao30, padrao6, escolhida, nExtra, temReservadas: reservadas.size > 0, vazou, usouConjunto,
        semResumo: e.semResumo, antes: /Resumo indicado/.test(antes) && /resumo atrasado/.test(antes), depois: /questões atrasadas/.test(depois) };
    });
    assert.equal(r.padrao30, 15);
    assert.equal(r.padrao6, 5);
    assert.equal(r.escolhida, 12);
    assert.equal(r.nExtra, 15);
    assert.equal(r.temReservadas, true);
    assert.equal(r.vazou, 0);
    assert.ok(r.usouConjunto > 0, "sem questões fora dos conjuntos, a sessão usa as do conjunto");
    if(!r.semResumo){ assert.equal(r.antes, true); assert.equal(r.depois, true); }
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});
