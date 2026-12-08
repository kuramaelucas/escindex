/* Convite da equipe (11g), Perfil em caixinhas, reiniciar o ciclo, repetir o ano e apagar o histórico (10c). */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { subirServidor } from "./servidor.mjs";

let navegador, semNuvem;
before(async () => { navegador = await chromium.launch(); semNuvem = await subirServidor({ semNuvem: true }); });
after(async () => { await navegador?.close(); await semNuvem?.fechar(); });

async function abrir(url = "index.html"){
  const contexto = await navegador.newContext({ serviceWorkers: "block" });
  await contexto.route(/supabase\.co/, r => r.abort());
  const pagina = await contexto.newPage();
  await pagina.goto(semNuvem.url + url);
  await pagina.waitForFunction(() => typeof db !== "undefined" && db && typeof render === "function");
  return { pagina, contexto };
}

test("cadastro aberto não pergunta o tipo de acesso; o link de convite abre como professor, mas sem convite do máster o pedido é de aluno", async () => {
  const { pagina, contexto } = await abrir("index.html?convite=professor&email=prof%40x.com");
  try {
    const r = await pagina.evaluate(() => {
      navigate("cadastro");
      const html = document.body.innerText;
      const tipo = document.getElementById("cadTipoAcesso").value;
      const email = document.getElementById("cadEmail").value;
      document.getElementById("cadNome").value = "Prof Convidado";
      document.getElementById("cadMatricula").value = "PC-1";
      document.getElementById("cadSenha").value = "senha123";
      solicitarCadastro();
      const semConvite = db.usuarios.find(u => u.email === "prof@x.com");
      return { pergunta: /Tipo de acesso/.test(html), tipo, email, papelSemConvite: semConvite && semConvite.papel };
    });
    assert.equal(r.pergunta, false);
    assert.equal(r.tipo, "professor");
    assert.equal(r.email, "prof@x.com");
    assert.equal(r.papelSemConvite, "aluno");
  } finally { await contexto.close(); }
});

test("cadastro sem link de convite é sempre de aluno", async () => {
  const { pagina, contexto } = await abrir();
  try {
    const tipo = await pagina.evaluate(() => { navigate("cadastro"); return document.getElementById("cadTipoAcesso").value; });
    assert.equal(tipo, "aluno");
  } finally { await contexto.close(); }
});

test("máster cria convite e o papel vale quando o pedido tem o e-mail convidado", async () => {
  const { pagina, contexto } = await abrir();
  try {
    const r = await pagina.evaluate(() => {
      state.usuarioAtualId = db.usuarios.find(u => u.papel === "admin" && podeAdmin("usuarios", u)).id;
      document.body.insertAdjacentHTML("beforeend", '<input id="conviteEmail" value="Res@X.com"><select id="convitePapel"><option value="residente" selected>r</option></select>');
      criarConvite();
      const c = conviteDoEmail("res@x.com");
      state.usuarioAtualId = null;
      navigate("cadastro");
      document.getElementById("cadTipoAcesso").value = "residente";
      document.getElementById("cadNome").value = "Res"; document.getElementById("cadEmail").value = "res@x.com";
      document.getElementById("cadMatricula").value = "R-1"; document.getElementById("cadSenha").value = "senha123";
      document.querySelector('.cadAreaAtuacao[value="area-cm"]').checked = true;
      solicitarCadastro();
      const u = db.usuarios.find(x => x.email === "res@x.com");
      return { link: c && linkDoConvite(c), papel: u && u.papel };
    });
    assert.match(r.link, /\?convite=residente&email=res%40x\.com#\/cadastro$/);
    assert.equal(r.papel, "residente");
  } finally { await contexto.close(); }
});

test("Perfil: download offline fora das caixinhas e as quatro caixinhas do aluno recolhidas", async () => {
  const { pagina, contexto } = await abrir();
  try {
    const r = await pagina.evaluate(() => {
      state.usuarioAtualId = db.usuarios.find(u => u.papel === "aluno").id;
      navigate("perfil");
      const caixas = [...document.querySelectorAll("details.secao-expansivel")];
      const offline = document.getElementById("cardEstudoOffline");
      return { titulos: caixas.map(c => c.querySelector(".card-title").textContent.trim()), abertas: caixas.filter(c => c.open).length, offlineDentro: !!offline && caixas.some(c => c.contains(offline)), offlineAntes: !!offline && !!(offline.compareDocumentPosition(caixas[0]) & Node.DOCUMENT_POSITION_FOLLOWING) };
    });
    assert.deepEqual(r.titulos, ["Dados pessoais", "Personalização", "Ajuda"]);
    assert.equal(r.abertas, 0);
    assert.equal(r.offlineDentro, false);
    assert.equal(r.offlineAntes, true);
  } finally { await contexto.close(); }
});

test("reiniciar o ciclo recomeça o cronograma sem apagar respostas; repetir o ano idem; corrigir ano não mexe", async () => {
  const { pagina, contexto } = await abrir();
  try {
    const r = await pagina.evaluate(() => {
      const u = db.usuarios.find(x => x.papel === "aluno"); state.usuarioAtualId = u.id;
      u.anoFaculdade = "4º ano";
      const q = SEED_QUESTOES[0];
      db.respostas.push({ id: "rz1", usuarioId: u.id, questaoId: q.id, correta: true, data: "2026-01-10" });
      const antes = respondidaNoAnoLetivo(u.id, q.id);
      reiniciarCicloDoAluno(u);
      const depoisCiclo = respondidaNoAnoLetivo(u.id, q.id);
      u.anoLetivo = undefined;
      aplicarAnoFaculdade("3º ano", false);
      const corrigir = !u.anoLetivo;
      aplicarAnoFaculdade("4º ano", false); u.anoLetivo = undefined;
      aplicarAnoFaculdade("3º ano", true);
      return { antes, depoisCiclo, corrigir, repetiu: respondidaNoAnoLetivo(u.id, q.id), respostas: db.respostas.filter(x => x.usuarioId === u.id).length };
    });
    assert.equal(r.antes, true);
    assert.equal(r.depoisCiclo, false);
    assert.equal(r.corrigir, true);
    assert.equal(r.repetiu, false);
    assert.ok(r.respostas >= 1);
  } finally { await contexto.close(); }
});

test("apagar o histórico exige aceitar os riscos e leva respostas e revisões só de quem apagou", async () => {
  const { pagina, contexto } = await abrir();
  try {
    const r = await pagina.evaluate(async () => {
      const alunos = db.usuarios.filter(x => x.papel === "aluno");
      const u = alunos[0]; state.usuarioAtualId = u.id;
      db.respostas.push({ id: "ry1", usuarioId: u.id, questaoId: "qa", correta: true, data: "2026-01-10" }, { id: "ry2", usuarioId: "outro", questaoId: "qa", correta: true, data: "2026-01-10" });
      db.revisoes[u.id] = { qa: { repeticoes: 1 } };
      abrirApagarHistorico();
      const botaoTravado = document.getElementById("apagarBotao").disabled;
      await confirmarApagarHistorico();   // sem aceitar: nada acontece
      const intacto = db.respostas.some(x => x.id === "ry1");
      document.getElementById("apagarAceito").checked = true;
      await confirmarApagarHistorico();
      return { botaoTravado, intacto, suas: db.respostas.filter(x => x.usuarioId === u.id).length, dosOutros: db.respostas.some(x => x.id === "ry2"), revisoes: !!db.revisoes[u.id] };
    });
    assert.equal(r.botaoTravado, true);
    assert.equal(r.intacto, true);
    assert.equal(r.suas, 0);
    assert.equal(r.dosOutros, true);
    assert.equal(r.revisoes, false);
  } finally { await contexto.close(); }
});
