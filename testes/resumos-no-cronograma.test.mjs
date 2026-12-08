/* Resumos fora do Beta e no cronograma (08/12/2026): a lista diz o tema de agora, os próximos e os
   que passaram; dentro do resumo dá para pular para as questões; na revisão e na trilha, escolher o
   assunto pergunta se quer ler o resumo antes; respondida a questão, "Ver no resumo" abre só a seção
   ligada, com o parágrafo em destaque. Junto: o tutorial abre uma vez só por pessoa, o cartão do
   controle some sem controle e o Livro de Ouro saiu. */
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
  await pagina.goto(servidor.url + "index.html");
  await pagina.waitForFunction(() => typeof db !== "undefined" && db && typeof render === "function");
  await pagina.evaluate(() => { fazerLoginDemo("aluno"); fecharModal(); conjuntosPorTema(); resumoDoAssunto(null); });
  await pagina.waitForFunction(() => window.EscResumos && window.EscResumos.conjuntos && window.EscResumos.catalogo);
  return { pagina, contexto, erros };
}

test("resumos: sem Beta, cronograma na lista, pular para as questões e 'ler o resumo antes?' na revisão", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(async () => {
      navigate("resumos");
      const lista = document.body.innerText;
      const crono = cronogramaDeTemas(usuarioAtual());
      const cat = catalogoDeResumos(), alvo = cat[0];
      // ler o resumo antes? — com resumo pergunta; "Ir direto" segue
      let seguiu = false;
      perguntarLerResumoAntes([alvo.assunto], () => { seguiu = true; });
      const janela = (document.querySelector(".modal") || {}).innerText || "";
      seguirSemLerResumo();
      // sem resumo para o assunto: segue sem perguntar
      let direto = false;
      perguntarLerResumoAntes(["ass-que-nao-existe"], () => { direto = true; });
      // pular para as questões abre uma sessão do tema
      pularParaAsQuestoesDoResumo(alvo.id);
      await new Promise(ok => setTimeout(ok, 300));
      const s = state.sessaoAtual;
      return { beta: /Beta/.test(lista), menu: navItemsParaPapel("aluno").some(i => i.label === "Resumos"), crono: !!crono,
        janela, seguiu, direto, sessao: !!(s && s.itens.length) };
    });
    assert.equal(r.beta, false, "a lista não diz mais Beta");
    assert.ok(r.menu, "o menu diz só Resumos");
    assert.match(r.janela, /Ler o resumo antes\?/);
    assert.match(r.janela, /Ir direto para as questões/);
    assert.ok(r.seguiu && r.direto, "'Ir direto' segue; sem resumo, segue sem perguntar");
    assert.ok(r.sessao, "Ir para as questões abre a sessão do tema");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("ver no resumo: janela pequena só com a seção ligada e o parágrafo da questão em destaque", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(async () => {
      const cat = catalogoDeResumos(), alvo = cat[0];
      await _carregarScriptDeResumo(alvo.id + "/resumo");
      const res = resumoCarregado(alvo.id);
      // uma questão ligada por [[frase|q-id]] numa seção
      let qid = null;
      for(const d of res.doencas) for(const f of d.fragmentos){
        const fr = _partesDoTrechoDeResumo(f.prosa || "").frases.find(x => x.ids.some(id => getQuestao(id) && getQuestao(id).assuntoId));
        if(fr && !qid) qid = fr.ids.find(id => getQuestao(id));
      }
      const q = getQuestao(qid);
      const botao = botaoVerNoResumo(q);
      abrirSecaoDoResumoDaQuestao(qid);
      await new Promise(ok => setTimeout(ok, 200));
      return { qid, botao: /Ver no resumo/.test(botao), destaque: document.querySelectorAll(".resumo-painel-alvo").length,
        frase: document.querySelectorAll(".resumo-painel-frase").length, secoes: document.querySelectorAll(".modal .resumo-secao").length };
    });
    assert.ok(r.qid, "achou questão ligada a uma frase");
    assert.ok(r.botao);
    assert.ok(r.destaque >= 1, "parágrafo em destaque");
    assert.ok(r.frase >= 1, "frase ligada marcada");
    assert.equal(r.secoes, 0, "só a seção, não o resumo inteiro");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("tutorial abre sozinho uma vez só e a marca sobe no perfil; controle e Livro de Ouro fora do Perfil/Início", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(); delete u.tutorialVistoEm; delete u.tutorialOcultoAoEntrar;
      sessionStorage.clear();
      const primeira = mostrarTutorialAoEntrar({ mesmoComAutomacao: true }); fecharModal();
      sessionStorage.clear();   // outro aparelho / nova sessão
      const segunda = mostrarTutorialAoEntrar({ mesmoComAutomacao: true }); fecharModal();
      const pref = preferenciasDoPerfil(u);
      // vindo da nuvem: escolha mais recente vale
      const outro = { id: "x" }; mesclarPreferenciasDoPerfil(outro, { tutorial: { visto: "2026-12-01T10:00:00Z", oculto: false, em: "2026-12-01T10:00:00Z" } });
      navigate("perfil"); const perfil = document.body.innerText;
      navigate("inicio"); const inicio = document.body.innerText;
      navigate("livro-ouro"); const rota = state.route;
      return { primeira, segunda, pref: !!(pref && pref.tutorial && pref.tutorial.visto), outro: !!outro.tutorialVistoEm,
        controle: /Controle de videogame/.test(perfil), livro: /Livro de Ouro/.test(inicio), rota };
    });
    assert.equal(r.primeira, true);
    assert.equal(r.segunda, false, "não abre de novo");
    assert.ok(r.pref && r.outro, "a marca viaja no perfil");
    assert.equal(r.controle, false, "sem controle conectado, o cartão não aparece");
    assert.equal(r.livro, false);
    assert.equal(r.rota, "inicio", "link antigo do Livro de Ouro volta ao Início");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});

test("último backup: sobe nas preferências do administrador máster e a data mais recente vence", async () => {
  const { pagina, contexto } = await abrir();
  try{
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual();
      db.ultimoBackupEm = "2026-11-01";
      const doAluno = preferenciasDoPerfil(u);
      const m = { id: "m" }; mesclarPreferenciasDoPerfil(m, { ultimoBackupEm: "2026-12-05" });
      const depois = db.ultimoBackupEm;
      mesclarPreferenciasDoPerfil(m, { ultimoBackupEm: "2026-10-01" });
      return { aluno: !!(doAluno && doAluno.ultimoBackupEm), depois, manteve: db.ultimoBackupEm };
    });
    assert.equal(r.aluno, false, "aluno não sobe data de backup");
    assert.equal(r.depois, "2026-12-05");
    assert.equal(r.manteve, "2026-12-05", "data mais antiga não volta");
  } finally { await contexto.close(); }
});

test("carga em segundo plano não redesenha no meio de uma seleção de texto (a barra de destaque sumia)", async () => {
  const { pagina, contexto, erros } = await abrir();
  try{
    const r = await pagina.evaluate(async () => {
      navigate("inicio");
      let redesenhos = 0; const original = window.render; window.render = function(){ redesenhos++; return original.apply(this, arguments); };
      const el = document.querySelector("#app p, #app .card-title");
      const rg = document.createRange(); rg.selectNodeContents(el); getSelection().removeAllRanges(); getSelection().addRange(rg);
      redesenharQuandoLivre();
      const comSelecao = redesenhos;
      getSelection().removeAllRanges();
      await new Promise(ok => setTimeout(ok, 50));
      window.render = original;
      return { comSelecao, depois: redesenhos };
    });
    assert.equal(r.comSelecao, 0, "com texto selecionado, espera");
    assert.equal(r.depois, 1, "seleção desfeita: redesenha uma vez");
    assert.deepEqual(erros, []);
  } finally { await contexto.close(); }
});
