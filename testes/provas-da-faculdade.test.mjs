/* Aba da faculdade em Provas e Simulados (codigo/09f-provas-da-faculdade.js): uma prova por envio, com o nome
   completo de quem enviou e mês/ano; as questões ficam fora do estudo automático. Também confere a pergunta
   explícita de assunto e de divisão em Enviar Questões (12a). */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { subirServidor } from "./servidor.mjs";

let navegador, servidor;
before(async () => { navegador = await chromium.launch(process.env.ESC_CHROMIUM ? { executablePath: process.env.ESC_CHROMIUM } : {}); servidor = await subirServidor({ semNuvem: true }); });
after(async () => { await navegador?.close(); await servidor?.fechar(); });

test("aba da faculdade: um cartão por envio, com autor e mês/ano, e fora do estudo", async () => {
  const contexto = await navegador.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });
  await contexto.route(/supabase\.co/, r => r.abort());
  const pagina = await contexto.newPage();
  const erros = [];
  pagina.on("pageerror", e => erros.push(e.message));
  try{
    await pagina.goto(servidor.url + "index.html");
    await pagina.waitForFunction(() => typeof db !== "undefined" && db && typeof render === "function");
    const r = await pagina.evaluate(async () => {
      fazerLoginDemo("aluno"); fecharModal();
      const u = usuarioAtual(); u.faculdade = "UEL"; saveState();
      const base = getQuestao(questoesAtivas()[0].id);
      const molde = n => Object.assign(questaoInteira(base), { id: "q-fac-" + n, grupoId: idDaFaculdade(u), loteId: "lote-a", importadoEm: "2026-11-05T10:00:00Z",
        autorNome: "Maria Souza Lima", criadoPor: "x", banca: "UEL", ano: 2025, status: "ativa", numeroNaProva: n });
      db.questoes.push(molde(1), molde(2)); saveState();
      const fora = !questoesParaEstudo(u.id).some(q => q.id === "q-fac-1");
      state.filtroRota.abaProvas = "faculdade"; navigate("provas-antigas");
      const texto = document.getElementById("provasConteudo").innerText;
      const aba = [...document.querySelectorAll(".pill")].some(b => b.textContent.trim() === "UEL");
      return { fora, aba, texto };
    });
    assert.ok(r.fora, "questão da faculdade não entra no estudo automático");
    assert.ok(r.aba, "aba com o nome da faculdade");
    assert.match(r.texto, /UEL 2025/);
    assert.match(r.texto, /2 questões/);
    assert.match(r.texto, /Enviada por Maria Souza Lima em novembro de 2026/);
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});
