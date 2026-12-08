/* Fase 5 (codigo/11f-comparacao-leitura.js): no Painel da Turma, "leu o resumo antes × pulou".
   Barra pequena que se abre com recorte e período; só somas, e grupo com menos de 5 alunos não aparece. */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { subirServidor } from "./servidor.mjs";

let navegador, servidor;
before(async () => { navegador = await chromium.launch(process.env.ESC_CHROMIUM ? { executablePath: process.env.ESC_CHROMIUM } : {}); servidor = await subirServidor({ semNuvem: true }); });
after(async () => { await navegador?.close(); await servidor?.fechar(); });

test("leu × pulou: conta por aluno × tema, corta grupos com menos de 5 e abre com recorte e período", async () => {
  const contexto = await navegador.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });
  await contexto.route(/supabase\.co/, r => r.abort());
  try{
    const pagina = await contexto.newPage();
    const erros = [];
    pagina.on("pageerror", e => erros.push(e.message));
    await pagina.goto(servidor.url + "index.html");
    await pagina.waitForFunction(() => typeof db !== "undefined" && db && typeof render === "function");
    await pagina.evaluate(() => { state.usuarioAtualId = "u-admin"; conjuntosPorTema(); });
    await pagina.waitForFunction(() => window.EscResumos && window.EscResumos.conjuntos);
    const r = await pagina.evaluate(() => {
      const c = _conjuntosDaComparacao(), tema = Object.keys(c)[0], ids = c[tema];
      db.respostas = []; db.usuarios = db.usuarios.filter(u => !u.id.startsWith("cmp-"));
      // 6 leram antes (acertam tudo), 6 pularam (acertam metade), 3 de outra faculdade (abaixo do mínimo)
      const novo = (i, leu, fac, acerta) => {
        const u = { id: "cmp-" + i, nome: "Cmp " + i, papel: "aluno", status: "aprovado", anoFaculdade: "5º ano", faculdade: fac,
          resumosLidos: leu ? { [tema]: "2026-11-01" } : {} };
        db.usuarios.push(u);
        ids.forEach((id, k) => db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: id, correta: acerta(k), confianca: "certeza", data: "2026-11-02" }));
      };
      for(let i = 0; i < 6; i++) novo("l" + i, true, "EPM", () => true);
      for(let i = 0; i < 6; i++) novo("p" + i, false, "EPM", k => k % 2 === 0);
      for(let i = 0; i < 3; i++) novo("u" + i, true, "UEL", () => true);
      saveState();
      const linhas = comparacaoLeituraLocal(c, null);
      const todos = linhas.filter(l => l.recorte === "todos");
      const uel = linhas.filter(l => l.recorte === "faculdade" && l.faculdade === "UEL");
      navigate("painel-turma");
      const barra = document.querySelector(".cmp-leitura-barra").innerText;
      mudarComparacaoLeitura("aberta", true);
      const aberta = !!document.querySelector(".cmp-leitura svg");
      mudarComparacaoLeitura("recorte", "faculdade");
      const porFac = document.querySelector(".cmp-leitura").innerText;
      mudarComparacaoLeitura("periodo", "d30");
      return { todos: todos.map(l => ({ leu: l.leu, alunos: l.alunos, ac: Math.round(l.acertos / l.respostas * 100), fe: l.fechados })), uel: uel.length,
        barra, aberta, porFac, semErro: !document.querySelector(".cmp-leitura .borda-perigo"), ids: ids.length };
    });
    const leu = r.todos.find(l => l.leu), pulou = r.todos.find(l => !l.leu);
    assert.equal(leu.alunos, 9, "leram antes: 6 + 3 da UEL na turma inteira");
    assert.equal(pulou.alunos, 6);
    assert.equal(leu.ac, 100);
    assert.equal(pulou.ac, 50);
    assert.equal(leu.fe, 9, "todos fecharam o tema");
    assert.equal(r.uel, 0, "UEL tem só 3 alunos: não aparece");
    assert.match(r.barra, /acerto 100% de quem leu antes × 50% de quem pulou/);
    assert.ok(r.aberta, "a comparação aberta tem gráfico");
    assert.match(r.porFac, /EPM/);
    assert.doesNotMatch(r.porFac, /UEL/);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});
