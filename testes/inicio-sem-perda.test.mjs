/* Início do aluno enxuto: reorganizar não pode tirar informação da tela.
   Tudo que o Início mostrava continua nele (as subdivisões do bloco, atrás de
   um "ver"), e o aluno sem bloco continua sendo convidado a entrar num grupo. */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { subirServidor } from "./servidor.mjs";

let navegador, semNuvem;
before(async () => { navegador = await chromium.launch(); semNuvem = await subirServidor({ semNuvem: true }); });
after(async () => { await navegador?.close(); await semNuvem?.fechar(); });

test("Início do aluno mantém meta, sequência, acerto, revisão, subdivisões e rodapé", async () => {
  const contexto = await navegador.newContext({ serviceWorkers: "block" });
  await contexto.route(/supabase\.co/, r => r.abort());
  try {
    const pagina = await contexto.newPage();
    // dentro do calendário de referência (o do 6º ano, 2027): fora de bloco o topo diz férias ou
    // "começa em…" em vez de "Bloco atual" (05h, textoDoPeriodoNoInicio)
    await pagina.clock.setFixedTime(new Date("2027-03-15T12:00:00"));
    await pagina.goto(semNuvem.url + "index.html");
    await pagina.waitForFunction(() => typeof db !== "undefined" && db && typeof render === "function");
    const r = await pagina.evaluate(() => {
      fazerLogin("aluno@esc.demo", "aluno123"); fecharModal();
      usuarioAtual().modoPlataforma = "estatistico";   // o Início completo é o do modo estatístico
      // sem nenhuma resposta os indicadores ficam de fora (o "primeiro passo" diz o que fazer); com uma, voltam
      navigate("inicio");
      const semEstudo = document.getElementById("conteudoPagina").querySelectorAll(".indicadores").length;
      const u = usuarioAtual(), q = questoesParaEstudo(u.id).find(q => !ehDissertativa(q));
      registrarResposta(u.id, q.id, q.gabarito, "certeza", 60, "pratica"); saveState();
      navigate("inicio");
      const pg = document.getElementById("conteudoPagina");
      const bloco = getBlocoAtual();
      return { texto: pg.innerText, temDetalhes: !!pg.querySelector(".detalhes-bloco"), temSub: !!(bloco && subdivisoesDoBloco(bloco).length),
        detalhesTexto: pg.querySelector(".detalhes-bloco")?.textContent || "", botao: !!pg.querySelector("button[onclick^='iniciarSessaoRecomendada']"), semEstudo };
    });
    for(const trecho of [/Bloco atual:/, /\d+\/\d+\s*questões hoje/, /dias? seguidos? estudando/, /acerto geral/, /assuntos? para revisar hoje/,
      /Sugestões de assuntos para melhorar/, /Revisão pendente/, /Enviar feedback/]) assert.match(r.texto, trecho);
    assert.ok(r.botao, "o botão Começar agora segue na tela");
    assert.equal(r.semEstudo, 0, "sem estudo nenhum, os indicadores zerados não aparecem");
    if(r.temSub){ assert.ok(r.temDetalhes); assert.match(r.detalhesTexto, /tempo dividido igualmente/); }
  } finally { await contexto.close(); }
});
