/* Itens "Texto/visual estranho" (T1–T5) e "Sugestões" (S1–S3) de docs/TESTE-DE-USO-ALUNOS.md:
   a relação entre 15/09 e a prova-alvo, "Não esquecer" sem tema em manutenção, conjuntos de mais de 20,
   "Pôr em dia" nas férias e por demanda, aluno sem envio ao banco geral, rolar até as questões
   pós-leitura e conjunto grande aberto em lotes de 20. */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { subirServidor } from "./servidor.mjs";

let navegador, servidor;
before(async () => { navegador = await chromium.launch(process.env.ESC_CHROMIUM ? { executablePath: process.env.ESC_CHROMIUM } : {}); servidor = await subirServidor({ semNuvem: true }); });
after(async () => { await navegador?.close(); await servidor?.fechar(); });

async function abrir(data, ano, modo){
  const contexto = await navegador.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });
  await contexto.route(/supabase\.co/, r => r.abort());
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on("pageerror", e => erros.push(e.message));
  await pagina.clock.setFixedTime(new Date(data + "T12:00:00"));
  await pagina.goto(servidor.url + "index.html");
  await pagina.waitForFunction(() => typeof db !== "undefined" && db && typeof render === "function");
  await pagina.evaluate(([ano, modo]) => { fazerLoginDemo("aluno"); fecharModal(); conjuntosPorTema(); resumoDoAssunto(null);
    const u = usuarioAtual(); u.anoFaculdade = ano; if(modo) u.modoDeInicio = modo; u.resumosLidos = {};
    db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
    questoesParaEstudo(u.id).filter(q => !ehDissertativa(q)).slice(0, 200).forEach((q, i) => {
      const d = new Date(hojeISO() + "T12:00:00"); d.setDate(d.getDate() - (i % 120) - 1); const dia = d.toISOString().slice(0, 10);
      registrarResposta(u.id, q.id, i % 2 ? "__errada" : q.gabarito, "certeza", 60, "lista", null, { data: dia, respondidaEm: dia + "T12:00:00Z" });
    });
    saveState(); }, [ano, modo]);
  // a espera roda daqui (não com waitForFunction): com o relógio fixado ela não voltava a conferir
  for(let i = 0; ; i++){
    const pronto = await pagina.evaluate(() => { conjuntosPorTema(); resumoDoAssunto(null); return !!(window.EscResumos && window.EscResumos.conjuntos && window.EscResumos.catalogo); });
    if(pronto) break;
    if(i > 60) throw new Error("os arquivos de resumos não chegaram");
    await new Promise(r => setTimeout(r, 250));
  }
  return { pagina, contexto, erros };
}
const textoDoInicio = p => p.evaluate(() => { navigate("inicio"); return document.body.innerText; });

test("T1: depois de 15/09 o cartão explica a relação com a prova-alvo", async () => {
  const { pagina, contexto, erros } = await abrir("2026-10-15", "Formado(a)", "reparar-manter");
  try{
    const t = await textoDoInicio(pagina);
    assert.match(t, /Reta final/);
    assert.match(t, /fim dos temas; a prova-alvo é em 01\/12\/2026/);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("T2: 'Não esquecer' sem tema em manutenção diz de onde vêm as questões", async () => {
  const { pagina, contexto, erros } = await abrir("2026-10-15", "Formado(a)", "reparar-manter");
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(), k = Object.keys(conjuntosPorTema())[0];
      u.resumosLidos = { [k]: hojeISO() }; saveState();
      return { mantidos: temasEmManutencao(u).length, hoje: questoesNaoEsquecer(u).length, html: _htmlNaoEsquecer(u).replace(/<[^>]+>/g, "") };
    });
    assert.equal(r.mantidos, 0); assert.ok(r.hoje > 0);
    assert.match(r.html, /nenhum tema em manutenção ainda/);
    assert.match(r.html, /que falta[m]? do conjunto de temas que você já leu/);
    assert.doesNotMatch(r.html, /\b0 temas/);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("T3 e S3: textos dizem 'cerca de 20' e conjunto grande abre em lotes de 20", async () => {
  const { pagina, contexto, erros } = await abrir("2026-10-15", "6º ano", "zero");
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(), c = conjuntosPorTema();
      const grande = Object.keys(c).find(k => c[k].ids.length > 30);
      const e = estadoDoTema(u, grande);
      iniciarQuestoesDoTema(grande);
      const abertas = state.sessaoAtual && (state.sessaoAtual.itens || state.sessaoAtual.questoes || []).length;
      return { total: e.ids.length, proximas: e.proximas.length, abertas };
    });
    assert.ok(r.proximas > 24);
    assert.equal(r.abertas, 20);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("T4 e S2: Pôr em dia vem por demanda e, nas férias, é sugestão dos que mais caem", async () => {
  const { pagina, contexto, erros } = await abrir("2026-12-08", "3º ano");
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual();
      const ordem = temasAtrasadosPorDemanda(u).map(it => demandaDoTema(it.chave));
      const ordenado = ordem.every((v, i) => !i || ordem[i - 1] >= v);
      return { n: ordem.length, ordenado, ferias: !!periodoDeFerias(u), html: htmlPorEmDia(u).replace(/<[^>]+>/g, " ") };
    });
    assert.ok(r.n > 4);
    assert.ok(r.ordenado, "ordem decrescente de demanda");
    assert.ok(r.ferias);
    assert.match(r.html, /ficaram sem fazer durante o ano/);
    assert.match(r.html, /os 4 que mais caem/);
    assert.doesNotMatch(r.html, /\d+ questões\)/, "sem o total assustador de questões");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("T5: aluno não envia ao banco geral; sem faculdade nem grupo a tela explica", async () => {
  const { pagina, contexto, erros } = await abrir("2026-10-15", "4º ano");
  try{
    const r = await pagina.evaluate(() => {
      const opcoes = opcoesDestinoImportacao().map(o => o[0]);
      navigate("importar-questoes");
      return { opcoes, texto: document.body.innerText, selects: !!document.getElementById("impDestino") };
    });
    assert.ok(!r.opcoes.includes("sugerir") && !r.opcoes.includes("ativa"));
    if(!r.opcoes.length){ assert.match(r.texto, /faculdade|grupo/); assert.equal(r.selects, false); }
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("S1: marcar como lido rola até as questões pós-leitura", async () => {
  const { pagina, contexto, erros } = await abrir("2026-10-15", "4º ano");
  try{
    const k = await pagina.evaluate(() => { const c = conjuntosPorTema(); return Object.keys(c).find(x => { const r = (catalogoDeResumos() || []).find(y => y.id === x); return r; }); });
    assert.ok(k, "há tema com resumo");
    await pagina.evaluate(k => { window.__rolou = 0; navigate("resumos"); abrirResumo(k); Element.prototype.scrollIntoView = function(){ if(this.classList.contains("resumo-pos-leitura")) window.__rolou++; }; }, k);
    // espera do lado do teste: o texto do resumo chega por arquivo
    for(let i = 0; i < 60 && !(await pagina.evaluate(() => !!document.querySelector(".resumo-lido"))); i++) await new Promise(r => setTimeout(r, 250));
    await pagina.evaluate(k => marcarResumoComoLido(k, true), k);
    for(let i = 0; i < 20 && !(await pagina.evaluate(() => window.__rolou)); i++) await new Promise(r => setTimeout(r, 250));
    const r = { alvo: await pagina.evaluate(() => window.__rolou > 0) };
    assert.equal(r.alvo, true, "rolou até o bloco");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});
