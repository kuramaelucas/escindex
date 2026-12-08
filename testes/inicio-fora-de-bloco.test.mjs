/* Achados do teste de uso como aluno (docs/TESTE-DE-USO-ALUNOS.md): o "Pôr em dia" com o id cru do
   tema (cache do cronograma de antes do catálogo), "Reta final" e "Tema agora" ao mesmo tempo, o
   "Bloco atual" vencido nas férias ou do ano seguinte no 6º ano, e o selo "resumo atrasado" no
   caminho de reparar (em que o resumo é opcional). */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { subirServidor } from "./servidor.mjs";

let navegador, servidor;
before(async () => { navegador = await chromium.launch(process.env.ESC_CHROMIUM ? { executablePath: process.env.ESC_CHROMIUM } : {}); servidor = await subirServidor({ semNuvem: true }); });
after(async () => { await navegador?.close(); await servidor?.fechar(); });

// aluno com histórico: respostas nos últimos 120 dias, metade erradas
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
  // a espera roda daqui, não na página: com o relógio fixado (clock), a repetição do
  // waitForFunction às vezes não voltava a conferir, mesmo com os arquivos já carregados
  for(let i = 0; ; i++){
    const pronto = await pagina.evaluate(() => { conjuntosPorTema(); resumoDoAssunto(null); return !!(window.EscResumos && window.EscResumos.conjuntos && window.EscResumos.catalogo); });
    if(pronto) break;
    if(i > 60) throw new Error("os arquivos de resumos não chegaram");
    await new Promise(r => setTimeout(r, 250));
  }
  return { pagina, contexto, erros };
}
const textoDoInicio = p => p.evaluate(() => { navigate("inicio"); return document.querySelector(".page-header").innerText + "\n" + document.body.innerText; });

test("Pôr em dia: o título do tema não fica preso ao id de antes do catálogo chegar", async () => {
  const { pagina, contexto, erros } = await abrir("2026-10-15", "4º ano");
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(), cat = window.EscResumos.catalogo;
      delete window.EscResumos.catalogo;
      const antes = temasAtrasados(u).map(it => it.e.titulo);
      window.EscResumos.catalogo = cat;
      const depois = temasAtrasados(u);
      return { antes: antes.length, ids: depois.filter(it => !it.e.semResumo && it.e.titulo === it.chave).length, n: depois.length };
    });
    assert.ok(r.n > 0, "há tema atrasado");
    assert.equal(r.ids, 0, "nenhum tema com o id no lugar do título");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("Formado(a) depois da data-alvo: reta final sem 'Tema agora'; reparar sem 'resumo atrasado'", async () => {
  const { pagina, contexto, erros } = await abrir("2026-10-15", "Formado(a)", "reparar-manter");
  try{
    const t = await textoDoInicio(pagina);
    const c = await pagina.evaluate(() => { const c = cicloDoAluno(usuarioAtual()); return { atual: !!c.atual, pausa: c.pausa }; });
    assert.equal(c.pausa, "reta-final");
    assert.equal(c.atual, false);
    assert.doesNotMatch(t, /Tema agora/);
    assert.doesNotMatch(t, /resumo atrasado/);
    assert.match(t, /Reta final/);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("reparar falhas antes da reta final: o resumo é opcional e o topo não diz 'resumo atrasado'", async () => {
  const { pagina, contexto, erros } = await abrir("2026-12-08", "Formado(a)", "reparar-manter");
  try{
    const t = await textoDoInicio(pagina);
    assert.match(t, /Tema agora/);
    assert.doesNotMatch(t, /resumo atrasado/);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("férias: o topo diz férias, não 'Bloco atual' encerrado, e não há 'Tema agora'", async () => {
  const { pagina, contexto, erros } = await abrir("2026-12-08", "3º ano");
  try{
    const t = await textoDoInicio(pagina);
    assert.match(t, /Férias/);
    assert.doesNotMatch(t, /Bloco atual/);
    assert.doesNotMatch(t, /Tema agora/);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("6º ano: em outubro está terminando (calendário da próxima turma); em dezembro o calendário dele começa em janeiro", async () => {
  for(const [data, re] of [["2026-10-15", /terminando o 6º ano/], ["2026-12-08", /começa em 04\/01\/2027|Férias/]]){
    const { pagina, contexto, erros } = await abrir(data, "6º ano", "zero");
    try{
      const t = await pagina.evaluate(() => { navigate("inicio"); return document.querySelector(".page-header").innerText; });
      assert.match(t, re, data + ": " + t);
      assert.doesNotMatch(t, /Bloco atual/);
      if(data === "2026-12-08") assert.doesNotMatch(t, /terminando/);
      if(data === "2026-10-15"){ const c = await pagina.evaluate(() => cicloDoAluno(usuarioAtual()).pausa); assert.equal(c, "fim-do-sexto"); }
      assert.deepEqual(erros, []);
    } finally { await contexto.close(); }
  }
});
