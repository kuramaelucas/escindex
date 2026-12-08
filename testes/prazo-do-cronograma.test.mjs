/* Fase 3 do ciclo por tema (codigo/05i-prazo-do-cronograma.js): prazo por tema (bloco ou trilha),
   meta sugerida que cumpre todos os prazos com piso 8 / teto 20 quando a meta não cabe, "Pôr em dia"
   que não empurra o tema da semana, o tema da semana na sessão recomendada e a linha do tempo de
   Resumos que desce até o tema de agora. */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { subirServidor } from "./servidor.mjs";

let navegador, servidor;
before(async () => { navegador = await chromium.launch(process.env.ESC_CHROMIUM ? { executablePath: process.env.ESC_CHROMIUM } : {}); servidor = await subirServidor({ semNuvem: true }); });
after(async () => { await navegador?.close(); await servidor?.fechar(); });

async function abrir(){
  const contexto = await navegador.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });
  await contexto.route(/supabase\.co/, r => r.abort());
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on("pageerror", e => erros.push(e.message));
  // meio do ano letivo: em dezembro o calendário de blocos já terminou (férias, sem tema de agora)
  await pagina.clock.setFixedTime(new Date("2026-10-15T12:00:00"));
  await pagina.goto(servidor.url + "index.html");
  await pagina.waitForFunction(() => typeof db !== "undefined" && db && typeof render === "function");
  await pagina.evaluate(() => { fazerLoginDemo("aluno"); fecharModal(); conjuntosPorTema(); resumoDoAssunto(null);
    const u = usuarioAtual(); u.anoFaculdade = "4º ano"; db.respostas = db.respostas.filter(x => x.usuarioId !== u.id); saveState(); });
  await pagina.waitForFunction(() => window.EscResumos && window.EscResumos.conjuntos && window.EscResumos.catalogo);
  return { pagina, contexto, erros };
}

test("prazo: cada tema tem prazo e estado; meta que não cabe reparte 8 a 20 por tema e 'Usar a sugestão' resolve", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual();
      const crono = cronogramaDeTemas(u);
      const estados = [...new Set(crono.itens.map(it => it.estado))];
      u.metaQuestoesSemana = 10; saveState();
      const m = metaPeloPrazo(u);
      const cotas = Object.values(m.cotas);
      navigate("inicio");
      const inicio = document.body.innerText;
      usarMetaPeloPrazo();
      const depois = metaPeloPrazo(usuarioAtual());
      return { como: crono.como, n: crono.itens.length, estados, prazos: crono.itens.every(it => /^\d{4}-\d{2}-\d{2}$/.test(it.prazo)),
        cabe: m.cabe, minimo: Math.min(...cotas), maximo: Math.max(...cotas), sugerida: m.sugeridaSemana,
        cartao: /Prazo dos temas/.test(inicio) && /Usar a sugestão/.test(inicio), meta: usuarioAtual().metaQuestoesSemana, cabeDepois: depois.cabe };
    });
    assert.equal(r.como, "calendario");
    assert.ok(r.n > 0 && r.prazos);
    assert.ok(r.estados.includes("agora"), "há tema de agora");
    assert.equal(r.cabe, false, "10 por semana não cabe");
    assert.ok(r.minimo >= 1 && r.maximo <= 20, `cotas entre piso e teto (${r.minimo}–${r.maximo})`);
    assert.ok(r.cartao, "o Início mostra o prazo e a sugestão");
    assert.equal(r.meta, r.sugerida, "Usar a sugestão grava a meta semanal");
    assert.equal(r.cabeDepois, true);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("pôr em dia: tema de bloco vencido fica atrasado à parte e o tema da semana continua na sessão", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual();
      // começou o ciclo há tempo: uma resposta antiga a uma questão de conjunto
      const c = conjuntosPorTema(), umaChave = Object.keys(c)[0];
      db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: c[umaChave].ids[0], correta: true, confianca: "certeza", data: "2026-02-02" });
      saveState();
      const crono = cronogramaDeTemas(u);
      const atrasados = temasAtrasados(u);
      const agora = crono.itens.filter(it => it.estado === "agora");
      // marca como lidos os temas de agora: a sessão passa a puxar o conjunto deles
      agora.forEach(it => { u.resumosLidos = Object.assign({}, u.resumosLidos, { [it.chave]: hojeISO() }); });
      saveState();
      const sessao = montarSessaoDoDia(u.id, 20, 0);
      const doTema = sessao.filter(it => it.origem === "tema_da_semana");
      const idsAgora = new Set(agora.flatMap(it => it.e.ids)), idsAtrasados = new Set(atrasados.flatMap(it => it.e.ids));
      navigate("inicio");
      return { atrasados: atrasados.length, agora: agora.length, n: sessao.length, doTema: doTema.length,
        primeiro: sessao[0] && sessao[0].origem, soDoAgora: doTema.every(it => idsAgora.has(it.questaoId)),
        nenhumAtrasado: doTema.every(it => !idsAtrasados.has(it.questaoId)), repetidas: sessao.length - new Set(sessao.map(it => it.questaoId)).size,
        porEmDia: /Pôr em dia/.test(document.body.innerText) };
    });
    assert.ok(r.atrasados > 0, "blocos vencidos depois do começo têm temas atrasados");
    assert.ok(r.agora > 0);
    assert.ok(r.doTema > 0 && r.doTema <= 10, `até metade da sessão vem do tema (${r.doTema})`);
    assert.equal(r.primeiro, "tema_da_semana", "o tema da semana vem primeiro");
    assert.ok(r.soDoAgora && r.nenhumAtrasado, "atrasado não empurra o tema da semana");
    assert.equal(r.repetidas, 0);
    assert.ok(r.porEmDia, "o Início mostra Pôr em dia");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("Resumos: linha do tempo desce até o tema de agora, uma vez por visita", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    await pagina.evaluate(() => {
      const u = usuarioAtual(), crono = cronogramaDeTemas(u);
      // alguns temas feitos antes do de agora, para haver caminho a percorrer
      crono.itens.slice(0, 8).forEach(it => it.e.ids.forEach(id => db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: id, correta: true, confianca: "certeza", data: hojeISO() })));
      saveState();
      navigate("resumos");
    });
    await pagina.waitForSelector("#cronoTrilho");
    // a descida começa logo depois do desenho (setTimeout): espera ela começar, sem depender da velocidade da máquina
    const durante = await pagina.waitForFunction(() => document.getElementById("cronoTrilho").classList.contains("crono-animando"), null, { timeout: 3000 }).then(() => true, () => false);
    // um redesenho no meio da descida (conjuntos chegando, nuvem) não pode matá-la: ela continua no trilho novo
    await pagina.waitForTimeout(150);
    const continua = await pagina.evaluate(async () => { render(); await new Promise(ok => setTimeout(ok, 30)); return document.getElementById("cronoTrilho").classList.contains("crono-animando"); });
    await pagina.waitForFunction(() => !document.getElementById("cronoTrilho").classList.contains("crono-animando"), null, { timeout: 5000 });
    const r = await pagina.evaluate(() => {
      const t = document.getElementById("cronoTrilho"), alvo = document.getElementById("cronoAgora");
      const rolou = t.scrollTop;
      render();   // redesenho não repete a animação
      const t2 = document.getElementById("cronoTrilho");
      return { rolou, temAgora: !!alvo, feitos: t.querySelectorAll(".crono-feito").length, repetiu: t2.classList.contains("crono-animando") };
    });
    assert.ok(durante, "começa animando");
    assert.ok(continua, "redesenho no meio continua a descida");
    assert.ok(r.temAgora && r.feitos > 0);
    assert.ok(r.rolou > 0, "desceu pelos feitos até o tema de agora");
    assert.equal(r.repetiu, false);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});
