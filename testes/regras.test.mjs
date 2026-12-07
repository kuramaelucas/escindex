/* Regras que já quebraram uma vez e não podem voltar a quebrar. */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { subirServidor } from "./servidor.mjs";

let navegador, comNuvem;
before(async () => { navegador = await chromium.launch(process.env.ESC_CHROMIUM ? { executablePath: process.env.ESC_CHROMIUM } : {}); comNuvem = await subirServidor(); });
after(async () => { await navegador?.close(); await comNuvem?.fechar(); });

async function abrir(opcoes = {}){
  const contexto = await navegador.newContext({ serviceWorkers: "block", ...opcoes });
  await contexto.route(/supabase\.co/, r => r.abort());
  const pagina = await contexto.newPage();
  return { pagina, contexto };
}
const pronto = p => p.waitForFunction(() => typeof db !== "undefined" && db && typeof render === "function");

test("com a nuvem ligada, a conta de demonstração do administrador não entra", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  await pagina.evaluate(() => fazerLogin("admin@esc.demo", "admin123"));
  assert.equal(await pagina.evaluate(() => usuarioAtual() ? usuarioAtual().papel : null), null);
  // a de aluno continua
  await pagina.evaluate(() => fazerLoginDemo("aluno"));
  assert.equal(await pagina.evaluate(() => usuarioAtual().papel), "aluno");
  await contexto.close();
});

test("o dia vira à meia-noite de Brasília, não às 21h (UTC)", async () => {
  const { pagina, contexto } = await abrir({ timezoneId: "America/Sao_Paulo" });
  await pagina.clock.setFixedTime(new Date("2026-09-25T01:30:00Z"));   // 22h30 de 24/09 em Brasília
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  assert.equal(await pagina.evaluate(() => hojeISO()), "2026-09-24");
  assert.equal(await pagina.evaluate(() => somarDias("2026-09-24", 1)), "2026-09-25");
  await contexto.close();
});

test("questão que espera figura da prova fica fora do que o aluno faz, mas continua no banco", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(() => {
    fazerLoginDemo("aluno");
    const u = usuarioAtual();
    const esperando = db.questoes.filter(q => q.imagemPendente).map(q => q.id);
    const fora = new Set(esperando);
    // nenhuma entra nas listas de estudo, revisão ou provas antigas
    const ativas = questoesAtivas(true).filter(q => fora.has(q.id)).length;
    const estudo = questoesParaEstudo(u.id).filter(q => fora.has(q.id)).length;
    navigate("provas-antigas");
    const naProva = state.filtroRota.provasGrupos.some(g => g.ids.some(id => fora.has(id)));
    // montada à mão, a lista também as tira (e, só com ela, não abre sessão)
    iniciarSessaoComLista([{questaoId:"q-scmsp2022-011", motivo:"teste"}], "pratica");
    return { total: esperando.length, noBanco: esperando.every(id => getQuestao(id)), ativas, estudo, naProva,
             sessao: state.sessaoAtual ? state.sessaoAtual.itens.length : 0, tem036: fora.has("q-scmsp2022-011") };
  });
  assert.ok(r.total > 0 && r.noBanco && r.tem036);
  assert.equal(r.ativas, 0); assert.equal(r.estudo, 0); assert.equal(r.naProva, false); assert.equal(r.sessao, 0);
  await contexto.close();
});

test("a equipe vê a questão à espera da figura com o aviso, e liberá-la a devolve aos alunos", async () => {
  const semNuvem = await subirServidor({ semNuvem: true });
  const { pagina, contexto } = await abrir();
  await pagina.goto(semNuvem.url + "index.html"); await pronto(pagina);
  await pagina.evaluate(() => { fazerLogin("professor@esc.demo", "prof123"); fecharModal(); abrirQuestaoCompleta("q-scmsp2022-011"); });
  await pagina.waitForSelector(".imagem-pendente", { timeout: 5000 });
  assert.equal(await pagina.locator(".qcard-img").count(), 0);
  const r = await pagina.evaluate(() => {
    fecharModal();
    filtrosBanco().status = "aguarda-imagem"; navigate("banco-questoes");
    const listadas = document.querySelectorAll("#conteudoPagina tbody tr").length;
    abrirFormularioQuestao("q-scmsp2022-011");
    document.getElementById("fqImagemChegou").checked = true;
    salvarQuestaoFormulario("q-scmsp2022-011", true);
    const q = getQuestao("q-scmsp2022-011");
    return { listadas, liberada: !q.imagemPendente, ativa: questoesAtivas(true).some(x => x.id === q.id) };
  });
  assert.ok(r.listadas > 0);
  assert.ok(r.liberada && r.ativa);
  // recarregar não traz o aviso de volta da semente
  await pagina.reload(); await pronto(pagina);
  assert.equal(await pagina.evaluate(() => !!getQuestao("q-scmsp2022-011").imagemPendente), false);
  await contexto.close(); await semNuvem.fechar();
});

test("tutorial rápido: passos, guia completo e o pedido de não mostrar ao entrar", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(() => {
    fazerLoginDemo("aluno");
    // em navegador de automação o tour não abre sozinho; aqui ele é forçado
    const abriu = mostrarTutorialAoEntrar({ mesmoComAutomacao: true });
    const passos = TUTORIAL_RAPIDO.aluno.length;
    // "Abrir esta tela" leva à tela do passo e o botão flutuante retoma do mesmo passo
    passoTutorial(4); abrirTelaDoTutorial();
    const telaDoPasso = state.route, botao = !!document.getElementById("botaoContinuarTutorial"), janelaFechada = !document.querySelector(".tutorial-passo");
    document.getElementById("botaoContinuarTutorial").click();
    const retomou = Number(document.querySelector(".tutorial-passo").dataset.passo), botaoSumiu = !document.getElementById("botaoContinuarTutorial");
    for(let i = 5; i < passos; i++) passoTutorial(1);
    const ultimo = document.querySelector(".tutorial-passo").dataset.passo;
    const temGuia = !!Array.from(document.querySelectorAll(".modal button")).find(b => /guia completo/i.test(b.textContent));
    // uma vez por sessão: não abre de novo
    fecharTutorial();
    const deNovo = mostrarTutorialAoEntrar({ mesmoComAutomacao: true });
    abrirGuiaCompleto();
    const secoes = document.querySelectorAll(".guia-secao").length;
    fecharModal();
    definirTutorialAoEntrar(false);
    return { abriu, passos, ultimo: Number(ultimo), temGuia, deNovo, secoes, oculto: usuarioAtual().tutorialOcultoAoEntrar, telaDoPasso, botao, janelaFechada, retomou, botaoSumiu };
  });
  assert.equal(r.abriu, true);
  assert.equal(r.telaDoPasso, "resumos"); assert.ok(r.botao && r.janelaFechada && r.botaoSumiu); assert.equal(r.retomou, 4);
  assert.equal(r.ultimo, r.passos - 1);
  assert.ok(r.temGuia);
  assert.equal(r.deNovo, false);
  assert.ok(r.secoes >= 5);
  assert.equal(r.oculto, true);
  // numa sessão nova do navegador, quem pediu para não ver não vê
  await pagina.evaluate(() => sessionStorage.clear());
  await pagina.reload(); await pronto(pagina);
  assert.equal(await pagina.evaluate(() => { fazerLoginDemo("aluno"); return mostrarTutorialAoEntrar({ mesmoComAutomacao: true }); }), false);
  // o Perfil traz as duas entradas e desfaz a escolha
  const perfil = await pagina.evaluate(() => { navigate("perfil"); return document.getElementById("conteudoPagina").textContent; });
  assert.match(perfil, /Tutorial rápido/); assert.match(perfil, /Guia completo/);
  await contexto.close();
});

test("\"Baixar uma cópia do meu estudo\" traz o estudo inteiro, não só contagens", async () => {
  // duas funções com o mesmo nome (a do download e a contagem da janela de
  // excluir cadastro): a carregada depois substituía a outra em silêncio
  const semNuvem = await subirServidor({ semNuvem: true });
  const { pagina, contexto } = await abrir({ acceptDownloads: true });
  try{
    await pagina.goto(semNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => {
      fazerLoginDemo("aluno"); navigate("perfil");
      const u = usuarioAtual(), q = questoesParaEstudo(u.id)[0];
      db.respostas.push({ id: "r-teste", usuarioId: u.id, questaoId: q.id, areaId: q.areaId, alternativaEscolhida: "A", correta: false, confianca: "chute", data: hojeISO() });
      saveState();
    });
    const [download] = await Promise.all([pagina.waitForEvent("download"), pagina.evaluate(() => baixarMeusDados())]);
    const conteudo = JSON.parse(await (await import("node:fs")).promises.readFile(await download.path(), "utf8"));
    assert.equal(conteudo.formato, "esc-meus-dados-1");
    assert.ok(Array.isArray(conteudo.respostas) && conteudo.respostas.some(r => r.id === "r-teste"), "as respostas vão inteiras");
    assert.equal(conteudo.perfil.senha, undefined, "a senha não vai no arquivo");
  }finally{ await contexto.close(); await semNuvem.fechar(); }
});

test("prova antiga tem só questões reais e mostra as anuladas", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const provas = await pagina.evaluate(() => {
    fazerLoginDemo("aluno"); navigate("provas-antigas");
    return state.filtroRota.provasGrupos.map(g => ({ nome: g.banca + " " + g.ano, n: g.ids.length, anuladas: g.anuladas.length, semImagem: g.semImagem,
      todasReais: g.ids.every(id => getQuestao(id).real) }));
  });
  assert.ok(provas.every(p => p.todasReais), JSON.stringify(provas));
  const p2024 = provas.find(p => p.nome === "UNIFESP-EPM 2024");
  // as que esperam a figura ficam fora, mas o cartão as conta
  assert.equal(p2024.n + p2024.anuladas + p2024.semImagem, 100);
  await contexto.close();
});

test("o que mais cai e a nota estimada saem das provas reais", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(() => {
    fazerLoginDemo("aluno");
    const u = usuarioAtual();
    const inc = incidenciaNaBanca("UNIFESP-EPM");
    const antes = estimativaDeNota(u.id);           // sem respostas: não há nota
    // 40 respostas, todas certas em Clínica Médica e todas erradas no resto
    db.questoes.filter(q => q.real && q.status === "ativa").slice(0, 40).forEach((q, i) => {
      db.respostas.push({ id: "t" + i, usuarioId: u.id, questaoId: q.id, areaId: q.areaId, especialidadeId: q.especialidadeId,
        assuntoId: q.assuntoId, alternativaEscolhida: "A", correta: q.areaId === "area-cm", confianca: "certeza", data: hojeISO() });
    });
    saveState();
    const nota = estimativaDeNota(u.id);
    const prio = prioridadesDeEstudo(u.id);
    // desatualizada não conta na incidência (a regra mudou, a prova não vale como retrato): o esperado vem dos dados, não de um 500 fixo
    const esperado = db.questoes.filter(q => q.real && q.banca === "UNIFESP-EPM" && q.status !== "desatualizada").length;
    return { total: inc.total, esperado, anos: inc.anos, antes, nota: nota && nota.nota, faixa: nota && [nota.minimo, nota.maximo],
             somaFatias: nota && nota.areas.reduce((s, a) => s + a.fatia, 0), prio0: prio[0], ordenada: prio.every((p, i) => !i || prio[i-1].prioridade >= p.prioridade) };
  });
  assert.equal(r.total, r.esperado);
  assert.ok(r.total >= 490, "cinco provas de 100 questões, menos as poucas desatualizadas: " + r.total);
  assert.deepEqual(r.anos, [2022, 2023, 2024, 2025, 2026, 2027]);
  assert.equal(r.antes, null);
  assert.ok(r.nota > 0 && r.nota < 100, "nota " + r.nota);
  assert.ok(r.faixa[0] <= r.nota && r.nota <= r.faixa[1]);
  assert.ok(Math.abs(r.somaFatias - 1) < 1e-9);
  assert.ok(r.ordenada);
  assert.ok(r.prio0.questoesNaProva >= 1);
  await contexto.close();
});

test("cartões em lote: o modelo leva os assuntos e a conferência separa o bom do ruim", async () => {
  const semNuvem = await subirServidor({ semNuvem: true });
  const { pagina, contexto } = await abrir();
  await pagina.goto(semNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(() => {
    fazerLogin("professor@esc.demo", "prof123");
    const st = estadoLoteCartoes();
    st.selecionados = ["ass-neuro-cefaleias", "ass-uro-escroto"];
    const modelo = modeloLoteCartoes();
    const antes = flashcardsDaEquipe().length;
    const texto = [
      "ASSUNTO: ass-neuro-cefaleias\nFRENTE: Qual sinal de alarme numa cefaleia pede imagem?\nVERSO: Cefaleia súbita e explosiva, a pior da vida.\nFONTE: a conferir\n---",
      "**ASSUNTO:** ass-uro-escroto\n**FRENTE:** Qual a conduta na torção testicular?\n**VERSO:** Exploração cirúrgica imediata,\nsem esperar exame.\n---",
      "ASSUNTO: ass-que-nao-existe\nFRENTE: x?\nVERSO: y\n---",
      "ASSUNTO: ass-neuro-cefaleias\nFRENTE: Qual sinal de alarme numa cefaleia pede imagem?\nVERSO: repetido\n---",
    ].join("\n");
    const analise = analisarTextoLoteCartoes(texto);
    st.analise = analise;
    publicarLoteCartoes();
    return { modelo, validos: analise.validos, problemas: analise.problemas.length, depois: flashcardsDaEquipe().length - antes };
  });
  assert.match(r.modelo, /ass-neuro-cefaleias = Cefaleias/);
  assert.match(r.modelo, /ass-uro-escroto/);
  assert.equal(r.validos.length, 2);
  assert.equal(r.validos[1].verso, "Exploração cirúrgica imediata, sem esperar exame.");
  assert.equal(r.problemas, 2);
  assert.equal(r.depois, 2);
  await contexto.close(); await semNuvem.fechar();
});

test("6º ano (quadro de 2027): dez grupos A–J, cada um passa uma vez por estágio, pares de 2 semanas divididos ao meio, e o cronograma de 2026 salvo é trocado", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.clock.setFixedTime(new Date("2027-01-20T15:00:00Z"));
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      const seq = sequenciaDoAno("6º ano");
      const opcoes = opcoesRodizio("6º ano").map(o => o.rotulo);
      const caminho = (letra) => blocosDoGrupo({ deslocamento: opcoesRodizio("6º ano").find(o => o.rotulo === letra).deslocamento }, { anoFaculdade: "6º ano" });
      const deA = caminho("A"), deE = caminho("E"), deF = caminho("F");
      const todosUmaVez = opcoes.every(l => new Set(caminho(l).map(b => b.id)).size === seq.length);
      // quem ainda tem salvo o cronograma de 2026 (só Grupo E) recebe o quadro novo
      const velho = ["b6-pediatria","b6-obstetricia","b6-geriatria-emerg-clinicas","b6-anestesio-emerg-cirurgicas","b6-emergencias"].map((id, i) => ({ id, ordem: i + 1, nome: id, dataInicio: "2026-01-05", dataFim: "2026-03-04", especialidadeIds: [] }));
      db.sequenciasAno["6º ano"] = velho;
      const trocou = trocarSequenciaDeExemplo("6º ano");
      return {
        n: seq.length, opcoes: opcoes.slice().sort(), todosUmaVez,
        a: deA.map(b => b.id), e0: deE[0].nome, f0: deF[0].id, f5: deF[5].id,
        partesE: subdivisoesComDatas(deE[0]).map(p => [p.nome, p.dataInicio, p.dataFim]),
        datas: [seq[0].dataInicio, seq[4].dataFim, seq[5].dataInicio, seq[9].dataFim],
        trocou, depois: db.sequenciasAno["6º ano"].length,
      };
    });
    assert.equal(r.n, 10);
    assert.deepEqual(r.opcoes, ["A","B","C","D","E","F","G","H","I","J"]);
    assert.ok(r.todosUmaVez, "cada grupo passa por cada estágio uma única vez");
    assert.deepEqual(r.a, ["b6-anestesio","b6-emerg-cirurgicas","b6-geriatria","b6-emerg-clinicas","b6-cardio-neuro","b6-orto-neurocirurgia","b6-emerg-pediatricas","b6-enfermaria-pediatria","b6-neonatal","b6-obstetricia"]);
    assert.equal(r.e0, "Emergências Cardiovasculares e PS de Neurologia");
    assert.equal(r.f0, "b6-orto-neurocirurgia");
    assert.equal(r.f5, "b6-anestesio", "no 2º semestre F–J vão para o Bloco 1");
    // 04/01 a 31/01 = 28 dias, metade em cada unidade (E1/E2 trocam em 18/01)
    assert.deepEqual(r.partesE, [["Emergências Cardiovasculares", "2027-01-04", "2027-01-17"], ["Pronto Socorro de Neurologia", "2027-01-18", "2027-01-31"]]);
    assert.deepEqual(r.datas, ["2027-01-04", "2027-05-30", "2027-06-07", "2027-10-31"]);
    assert.equal(r.trocou, true);
    assert.equal(r.depois, 10);
  } finally { await contexto.close(); }
});

test("6º ano: o aluno do calendário da faculdade é perguntado uma vez em que grupo está; quem é de outra escola ou de outro ano não", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.clock.setFixedTime(new Date("2027-01-20T15:00:00Z"));
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno"); fecharModal();
      const eu = usuarioAtual();
      eu.anoFaculdade = "5º ano";
      const no5 = perguntarGrupoDoCalendario({ mesmoComAutomacao: true });
      eu.anoFaculdade = "6º ano";
      const abriu = perguntarGrupoDoCalendario({ mesmoComAutomacao: true });
      const texto = document.getElementById("modalOverlayAtivo").innerText;
      const opcoes = [...document.querySelectorAll("#grupoDoCalendario option")].map(o => o.textContent);
      const g = opcoesRodizio("6º ano").find(o => o.rotulo === "G");
      confirmarGrupoDoCalendario(String(g.deslocamento)); fecharModal();
      const grupo = getGrupoDoUsuario(eu);
      const blocos = blocosDoGrupo(grupo, eu);
      const deNovo = perguntarGrupoDoCalendario({ mesmoComAutomacao: true });
      const outra = { id: "u-outra", papel: "aluno", anoFaculdade: "6º ano", faculdade: "Outra" };
      return { no5, abriu, texto, nOpcoes: opcoes.length, primeira: opcoes[0], rotulo: rotuloDoGrupo(grupo, eu), inicio: blocos[0].id, deNovo, outra: precisaConfirmarGrupoDoCalendario(outra) };
    });
    assert.equal(r.no5, false);
    assert.equal(r.abriu, true);
    assert.match(r.texto, /04\/01\/2027 a 31\/10\/2027/);
    assert.equal(r.nOpcoes, 11, "Escolha… + dez grupos");
    assert.equal(r.primeira, "Escolha…", "nada vem marcado");
    assert.match(r.rotulo, /Grupo G/);
    assert.equal(r.inicio, "b6-emerg-pediatricas");
    assert.equal(r.deNovo, false, "uma vez por edição do calendário");
    assert.equal(r.outra, false);
  } finally { await contexto.close(); }
});

test("questão respondida não volta em sessão nova antes do prazo da revisão espaçada", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno");
      const u = usuarioAtual();
      // responde 200 questões hoje (certo e errado), depois monta várias sessões
      const feitas = questoesParaEstudo(u.id).slice(0, 200);
      feitas.forEach((q, i) => registrarResposta(u.id, q.id, q.gabarito, i % 2 ? "certeza" : "chute", 30, "pratica"));
      const ids = new Set(feitas.map(q => q.id));
      let repetidas = 0;
      for(let i = 0; i < 10; i++) montarSessaoRecomendada(u.id, 20).forEach(it => { if(ids.has(it.questaoId)) repetidas++; });
      const praticadas = embaralharSemRepetir(u.id, questoesParaEstudo(u.id)).slice(0, 50).filter(q => ids.has(q.id)).length;
      return { repetidas, praticadas };
    });
    assert.equal(r.repetidas, 0);
    assert.equal(r.praticadas, 0);
  } finally { await contexto.close(); }
});

test("a prova dissertativa aparece em Provas antigas, só para praticar (sem simulado com relógio)", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(() => {
    fazerLoginDemo("aluno"); navigate("provas-antigas");
    state.filtroRota.rolagem = { "provas-antigas-graduacao": 9999, "provas-antigas-residencia": 9999 }; render();
    const g = (state.filtroRota.provasGrupos || []).find(x => x.banca === "UNICAMP (dissertativa)");
    const cartao = [...document.querySelectorAll(".prova-card")].find(c => c.textContent.includes("UNICAMP (dissertativa)"));
    return { existe: !!g, dissertativa: g && g.dissertativa, total: g && g.ids.length,
      botoes: cartao ? [...cartao.querySelectorAll("button")].map(b => b.textContent.trim()) : [] };
  });
  assert.equal(r.existe, true);
  assert.equal(r.dissertativa, true);
  assert.ok(r.total >= 60);
  assert.deepEqual(r.botoes, ["Fazer a prova (sem cronômetro)"]);
  await contexto.close();
});

test("saveState junta a rajada numa gravação só e grava de vez ao sair da página ou com {imediato:true}", async () => {
  const { pagina, contexto } = await abrir();
  try{
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      const lido = () => JSON.parse(localStorage.getItem("medbloco_db_v1")).marcadorTeste || null;
      let gravacoes = 0;
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(k, v){ if(k === CHAVE_STORAGE) gravacoes++; return original.call(this, k, v); };
      const antes = gravacoes;
      db.marcadorTeste = "a"; saveState(); db.marcadorTeste = "b"; saveState(); db.marcadorTeste = "c"; saveState();
      const semGravarAinda = gravacoes === antes && lido() !== "c";
      window.dispatchEvent(new Event("pagehide"));            // a página vai embora: grava na hora
      const aposPagehide = { gravacoes: gravacoes - antes, valor: lido() };
      db.marcadorTeste = "d"; const ok = saveState({ imediato: true });
      const imediato = { ok, valor: lido() };
      Storage.prototype.setItem = original;
      return { semGravarAinda, aposPagehide, imediato };
    });
    assert.equal(r.semGravarAinda, true);
    assert.deepEqual(r.aposPagehide, { gravacoes: 1, valor: "c" });
    assert.deepEqual(r.imediato, { ok: true, valor: "d" });
  } finally { await contexto.close(); }
});

test("a mesma questão não aparece duas vezes na fila de uma sessão", async () => {
  const { pagina, contexto } = await abrir();
  try{
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno");
      const ids = db.questoes.filter(q => q.status === "ativa").slice(0, 4).map(q => q.id);
      // a mesma questão vinda de duas fatias (ex.: bloco atual e revisão)
      const lista = [ids[0], ids[1], ids[0], ids[2], ids[1]].map(id => ({ questaoId: id, origem: "teste", motivo: "t" }));
      iniciarSessaoComLista(lista, "pratica");
      const fila = state.sessaoAtual.itens.map(i => i.questaoId);
      // e a sessão recomendada, montada várias vezes, nunca repete
      const u = usuarioAtual();
      const repetiu = Array.from({ length: 30 }, () => montarSessaoRecomendada(u.id, 20)).some(s => new Set(s.map(i => i.questaoId)).size !== s.length);
      return { fila, esperado: [ids[0], ids[1], ids[2]], repetiu };
    });
    assert.deepEqual(r.fila, r.esperado);
    assert.equal(r.repetiu, false);
  } finally { await contexto.close(); }
});

test("a atualização automática da página não recarrega com janela aberta, sessão em andamento ou texto digitado", async () => {
  const { pagina, contexto } = await abrir();
  try{
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno"); navigate("inicio");
      const livre = podeRecarregarSemInterromper();
      abrirModal("<p>janela</p>");
      const comJanela = podeRecarregarSemInterromper();
      fecharModal();
      navigate("estudar");
      const foraDoInicio = podeRecarregarSemInterromper();
      navigate("inicio");
      const ids = db.questoes.filter(q => q.status === "ativa").slice(0, 2).map(q => q.id);
      iniciarSessaoComLista(ids.map(id => ({ questaoId: id, origem: "t", motivo: "t" })), "pratica");
      const comSessao = podeRecarregarSemInterromper();
      return { livre, comJanela, foraDoInicio, comSessao };
    });
    assert.deepEqual(r, { livre: true, comJanela: false, foraDoInicio: false, comSessao: false });
  } finally { await contexto.close(); }
});

test("Evolução por assunto: a seção e as áreas abertas continuam abertas quando a tela se redesenha", async () => {
  const { pagina, contexto } = await abrir();
  try{
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(async () => {
      fazerLoginDemo("aluno"); navigate("desempenho");
      const u = usuarioAtual();
      db.questoes.filter(q => q.status === "ativa").slice(0, 6).forEach((q, i) => db.respostas.push({ id: "ev" + i, usuarioId: u.id, questaoId: q.id,
        areaId: q.areaId, especialidadeId: q.especialidadeId, assuntoId: q.assuntoId, alternativaEscolhida: "A", correta: i % 2 === 0, confianca: "certeza", data: hojeISO() }));
      saveState(); render();
      const caixa = () => document.querySelector("#evolucaoAssuntos > details");
      if(!caixa()) return { semSecao: true };
      caixa().open = true;
      await new Promise(r => setTimeout(r, 50));
      const area = document.querySelector("#evolucaoAssuntos details.evolucao-area");
      area.open = true;
      await new Promise(r => setTimeout(r, 50));
      render();
      return { secao: caixa().open, area: document.querySelector("#evolucaoAssuntos details.evolucao-area").open };
    });
    assert.deepEqual(r, { secao: true, area: true });
  } finally { await contexto.close(); }
});

test("senha de conta local: guardada com sal + hash (nunca em texto), conta antiga é convertida e a troca de senha continua valendo", async () => {
  const { createHash } = await import("node:crypto");
  const { pagina, contexto } = await abrir();
  try{
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    // o SHA-256 próprio bate com o do Node, inclusive com acento e texto longo
    const textos = ["", "abc", "senha com acentuação ção ü", "x".repeat(200)];
    const nossos = await pagina.evaluate(ts => ts.map(sha256Hex), textos);
    assert.deepEqual(nossos, textos.map(t => createHash("sha256").update(t).digest("hex")));

    const r = await pagina.evaluate(() => {
      // conta antiga, com a senha em texto
      db.usuarios.push({ id: "u-antiga", nome: "Antiga", email: "antiga@teste.local", matricula: "A1", senha: "segredo1", papel: "aluno", status: "ativo" });
      const errada = (fazerLogin("antiga@teste.local", "outra"), usuarioAtual());
      fazerLogin("antiga@teste.local", "segredo1");
      const u = getUsuario("u-antiga");
      const aposLogin = { logou: usuarioAtual() && usuarioAtual().id === "u-antiga", texto: u.senha, temHash: !!u.senhaHash && !!u.senhaSal };
      // a troca de senha vale: a nova entra, a velha não
      document.body.insertAdjacentHTML("beforeend", '<input id="senhaAtual" value="segredo1"><input id="senhaNova" value="novasenha"><input id="senhaNova2" value="novasenha">');
      trocarMinhaSenha();
      state.usuarioAtualId = null;
      fazerLogin("antiga@teste.local", "segredo1"); const velhaEntrou = !!usuarioAtual();
      fazerLogin("antiga@teste.local", "novasenha"); const novaEntrou = !!usuarioAtual();
      return { errada: errada === null, aposLogin, velhaEntrou, novaEntrou, noBanco: JSON.stringify(db).includes("segredo1") || JSON.stringify(db).includes("novasenha") };
    });
    assert.equal(r.errada, true);
    assert.deepEqual(r.aposLogin, { logou: true, texto: undefined, temHash: true });
    assert.equal(r.velhaEntrou, false);
    assert.equal(r.novaEntrou, true);
    assert.equal(r.noBanco, false, "nenhuma senha em texto no banco");

    // a migração da carga converte o que veio de um backup antigo
    await pagina.evaluate(() => { db.usuarios.push({ id: "u-bkp", nome: "Bkp", email: "bkp@teste.local", matricula: "B1", senha: "daBackup", papel: "aluno", status: "ativo" }); saveState({ imediato: true }); });
    await pagina.reload(); await pronto(pagina);
    const m = await pagina.evaluate(() => { const u = getUsuario("u-bkp"); return { texto: u.senha, hash: !!u.senhaHash, entra: (fazerLogin("bkp@teste.local", "daBackup"), !!usuarioAtual()) }; });
    assert.deepEqual(m, { texto: undefined, hash: true, entra: true });
  } finally { await contexto.close(); }
});

test("gabarito corrigido depois da prova refaz a nota de quem já fez, e o acerto por especialidade aparece no resultado", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      const q = db.questoes.find(x => x.gabarito && x.areaId && !ehDissertativa(x) && x.status === "ativa");
      const outra = ["A","B","C","D","E"].find(l => l !== q.gabarito);
      db.resultadosSimulados.push({ id: "res-t", usuarioId: "u-x", titulo: "T", nota: 100, acertos: 1, total: 1, data: hojeISO(), itens: [{ questaoId: q.id }], respostas: { [q.id]: q.gabarito } });
      const antes = recalcularResultadosSimulados();
      q.gabarito = outra;   // a banca mudou o gabarito
      const mudou = recalcularResultadosSimulados();
      const res = db.resultadosSimulados.find(x => x.id === "res-t");
      const html = htmlAcertoPorEspecialidade([{ q, correta: false }]);
      return { antes, mudou, nota: res.nota, acertos: res.acertos, html: html.includes("Acerto por especialidade") && html.includes("0%") };
    });
    assert.deepEqual(r, { antes: 0, mudou: 1, nota: 0, acertos: 0, html: true });
  } finally { await contexto.close(); }
});

test("Criar Simulado: a sugestão marca a mistura mais difícil e completa pelo nível mais próximo", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => fazerLoginDemo("aluno"));
    const r = await pagina.evaluate(() => {
      // uma área só: a mistura de dificuldade vale dentro de cada área (o 1:1:1:1:1 tem teste próprio)
      const pool = questoesAtivas().filter(q => !ehDissertativa(q) && q.areaId === "area-cm").map(q => q.id);
      state.filtroRota = state.filtroRota || {};
      state.filtroRota.criarSimulado = { pool, selecionadas: [] };
      const campo = document.createElement("input"); campo.id = "csQuantidade"; campo.value = "40"; document.body.appendChild(campo);
      sugerirSelecaoSimulado();
      const n = [0, 0, 0];
      state.filtroRota.criarSimulado.selecionadas.forEach(id => n[nivelDaQuestao(getQuestao(id))]++);
      const disponivel = [0, 0, 0]; pool.forEach(id => disponivel[nivelDaQuestao(getQuestao(id))]++);
      return { n, disponivel };
    });
    const total = r.n[0] + r.n[1] + r.n[2];
    assert.equal(total, 40);
    // difícil é o alvo maior: 16 de 40, ou tudo o que existe se houver menos
    assert.ok(r.n[2] >= Math.min(16, r.disponivel[2]));
    assert.ok(r.n[0] <= 6 || r.disponivel[1] + r.disponivel[2] < 34);
  } finally { await contexto.close(); }
});

test("desempenho do assunto: conta a primeira resposta, mostra a faixa e pesa as últimas 15", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLogin("aluno@esc.demo", "aluno123"); fecharModal();
      const u = usuarioAtual();
      db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      const [a, b] = db.taxonomia.assuntos;
      const poe = (ass, q, correta, dia) => db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: q, assuntoId: ass, correta, data: somarDias(hojeISO(), -dia), respondidaEm: somarDias(hojeISO(), -dia) + "T10:00:00Z", confianca: "duvida" });
      // assunto A: 20 questões, erra as 10 primeiras e acerta as 10 últimas; depois refaz todas e acerta
      for(let i = 0; i < 20; i++) poe(a.id, "qa" + i, i >= 10, 60 - i);
      for(let i = 0; i < 20; i++) poe(a.id, "qa" + i, true, 1);
      // assunto B: uma única resposta errada, só para existir mais de um assunto no total geral
      poe(b.id, "qb0", false, 5);
      const A = desempenhoPorAssunto(u.id).find(x => x.assuntoId === a.id);
      return { total: A.total, acertos: A.acertos, todas: A.totalTodas, taxaTodas: A.taxaTodas, rec: A.recente, estimado: A.acertoEstimado, faixa: [A.minimo, A.maximo], geral: acertoGeralDoUsuario(u.id).total };
    });
    assert.equal(r.total, 20);          // repetição não conta como domínio
    assert.equal(r.acertos, 10);
    assert.equal(r.todas, 40);          // mas continua registrada como retenção
    assert.equal(r.taxaTodas, 75);
    assert.deepEqual([r.rec.total, r.rec.acertos], [15, 10]);   // últimas 15: as 5 mais antigas erradas já saíram
    assert.ok(r.estimado > 0.5, "as últimas questões puxam o estimado para cima da taxa de 50%");
    assert.ok(r.faixa[0] < 50 && r.faixa[1] > 50);
    assert.equal(r.geral, 21);
  } finally { await contexto.close(); }
});

test("nota estimada: a nota dos simulados aparece à parte, só depois de 20 questões feitas em simulado", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno");
      const u = usuarioAtual();
      db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      const qs = db.questoes.filter(q => q.real && q.status === "ativa").slice(0, 60);
      const poe = (q, i, origem, correta) => db.respostas.push({ id: "t" + origem + i, usuarioId: u.id, questaoId: q.id, areaId: q.areaId, assuntoId: q.assuntoId, correta, origem, confianca: "duvida", data: hojeISO() });
      qs.slice(0, 40).forEach((q, i) => poe(q, i, "lista", true));          // estudo: acerta tudo
      const antes = estimativaDeNota(u.id);
      qs.slice(40, 60).forEach((q, i) => poe(q, i, "simulado", false));      // simulado: erra tudo, questões diferentes
      const depois = estimativaDeNota(u.id);
      return { faltam: antes.faltamParaSimulado, simAntes: antes.simulado, sim: depois.simulado && depois.simulado.nota, est: depois.estudo && depois.estudo.nota, geral: depois.nota };
    });
    assert.equal(r.faltam, 20);
    assert.equal(r.simAntes, null);
    assert.ok(r.sim < r.est, `simulado ${r.sim} deveria ficar abaixo do estudo ${r.est}`);
    assert.ok(r.sim < r.geral && r.geral < r.est);
  } finally { await contexto.close(); }
});

test("errar com certeza antecipa até 3 questões do mesmo assunto; errar na dúvida não mexe em nenhuma", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno");
      const u = usuarioAtual();
      db.revisoes[u.id] = {};
      const porAssunto = {};
      db.questoes.filter(q => q.real && q.status === "ativa" && q.gabarito && !aguardaImagem(q)).forEach(q => (porAssunto[q.assuntoId] = porAssunto[q.assuntoId] || []).push(q));
      const grupo = Object.values(porAssunto).find(g => g.length >= 7);
      const [alvo, ...irmas] = grupo;
      const longe = somarDias(hojeISO(), 60);
      irmas.slice(0, 5).forEach(q => { db.revisoes[u.id][q.id] = { repeticoes: 1, fator: 2.5, intervalo: 60, proximaRevisao: longe, ultimaData: hojeISO(), ultimaCorreta: true, ultimaConfianca: "certeza" }; });
      db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: alvo.id, assuntoId: alvo.assuntoId, areaId: alvo.areaId, correta: false, confianca: "duvida", data: hojeISO() });
      registrarRevisao(u.id, alvo.id, false, "duvida");
      const aposDuvida = irmas.slice(0, 5).filter(q => db.revisoes[u.id][q.id].proximaRevisao !== longe).length;
      registrarRevisao(u.id, alvo.id, false, "certeza");
      const antecipadas = irmas.slice(0, 5).filter(q => db.revisoes[u.id][q.id].proximaRevisao !== longe);
      // o que vale é a data EFETIVA (a da fila), e ela tem de sobreviver à ida e volta pela nuvem, que só leva os campos conhecidos
      const viaNuvem = q => { const e = db.revisoes[u.id][q.id]; return proximaRevisaoEfetiva({ repeticoes: e.repeticoes, fator: e.fator, intervalo: e.intervalo, proximaRevisao: e.proximaRevisao, ultimaData: e.ultimaData, ultimaCorreta: e.ultimaCorreta, ultimaConfianca: e.ultimaConfianca }); };
      const efetivas = antecipadas.map(viaNuvem);
      const intactaEfetiva = irmas.slice(0, 5).filter(q => !antecipadas.includes(q)).map(q => proximaRevisaoEfetiva(db.revisoes[u.id][q.id]));
      return { aposDuvida, n: antecipadas.length, data: db.revisoes[u.id][antecipadas[0].id].proximaRevisao, esperada: somarDias(hojeISO(), CONFIG.intervaloMinimoRevisao),
               naoRespondidaIntacta: !db.revisoes[u.id][irmas[6].id], efetivas, intactaEfetiva, longe };
    });
    assert.equal(r.aposDuvida, 0);
    assert.equal(r.n, 3);
    assert.equal(r.data, r.esperada);
    assert.deepEqual(r.efetivas, [r.esperada, r.esperada, r.esperada]);   // o piso de um mês não desfaz a antecipação
    assert.ok(r.intactaEfetiva.every(d => d === r.longe));               // as que não foram antecipadas seguem no prazo
    assert.ok(r.naoRespondidaIntacta);       // questão que a pessoa nunca respondeu não ganha revisão
  } finally { await contexto.close(); }
});

test("curva de retenção: só conta acerto firme seguido de nova resposta, por faixa de dias, e só opina com casos suficientes", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno");
      const u = usuarioAtual();
      db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      const base = "2026-01-01";
      const poe = (q, dia, correta, confianca) => db.respostas.push({ id: uid("r"), usuarioId: u.id, questaoId: q, correta, confianca, data: somarDias(base, dia), respondidaEm: somarDias(base, dia) + "T10:00:00Z" });
      // 12 questões: acerto firme, volta 40 dias depois — 11 acertam e 1 erra
      for(let i = 0; i < 12; i++){ poe("q" + i, 0, true, "certeza"); poe("q" + i, 40, i !== 0, "certeza"); }
      // acerto no chute não conta como ponto de partida; mesmo dia também não
      poe("c", 0, true, "chute"); poe("c", 10, false, "duvida");
      poe("d", 0, true, "certeza"); poe("d", 0, false, "certeza");
      const f = curvaDeRetencao(u.id);
      return Object.fromEntries(f.map(x => [x.id, { n: x.n, taxa: x.taxa, veredito: x.veredito }]));
    });
    assert.deepEqual(r.ate14, { n: 0, taxa: null, veredito: "poucos" });
    assert.equal(r.ate60.n, 12);
    assert.equal(r.ate60.taxa, 92);
    assert.equal(r.ate60.veredito, "adequada");   // 11/12: faixa provável ainda inclui a meta, não dá para mandar alargar
  } finally { await contexto.close(); }
});

test("suspeitas da turma: aponta o padrão de erro (alternativa errada mais marcada que o gabarito, erro com certeza), não só a taxa baixa", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("admin");
      const [a, b, c, d] = db.questoes.filter(q => q.real && q.status === "ativa" && q.gabarito && !ehDissertativa(q) && !q.revisadaProfessor);
      const errada = q => q.alternativas.find(x => x.id !== q.gabarito).id;
      const linhas = [
        { questao_id: a.id, alunos: 20, acertos: 4, erros_com_certeza: 10, alternativas: { [errada(a)]: 12, [a.gabarito]: 4 } },   // suspeita nos dois sinais
        { questao_id: b.id, alunos: 20, acertos: 5, erros_com_certeza: 1, alternativas: { [b.gabarito]: 5, [errada(b)]: 5 } },       // difícil, mas sem padrão: não é suspeita
        { questao_id: c.id, alunos: 6, acertos: 0, erros_com_certeza: 6, alternativas: { [errada(c)]: 6 } },                         // poucos alunos: ainda não decide
        { questao_id: d.id, alunos: 15, acertos: 6, erros_com_certeza: 6, alternativas: { [d.gabarito]: 6, [errada(d)]: 5 } },       // só erro com certeza
      ];
      const lista = suspeitasDeQuestoes(linhas);
      state.filtroRota.suspeitasDados = { lista, questoes: linhas.length };
      const html = renderListaSuspeitas();
      return { ids: lista.map(s => s.q.id), esperados: [a.id, d.id], sinaisA: lista[0].sinais.length, sinaisD: lista[1].sinais.length, mostraA: html.includes(a.id), mostraB: html.includes(b.id) };
    });
    assert.deepEqual(r.ids, r.esperados);       // a primeira (dois sinais) vem antes
    assert.equal(r.sinaisA, 2);
    assert.equal(r.sinaisD, 1);
    assert.ok(r.mostraA && !r.mostraB);
  } finally { await contexto.close(); }
});

test("acerto estimado: o recente é comparado com o antigo (sem contar duas vezes) e pesa mais quando o histórico é curto", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      const g = 0.5;
      const longo = acertoEstimadoDoRecorte({ total: 115, acertos: 65, recente: { total: 15, acertos: 15 } }, g);   // 100 antigas a 50% + 15 recentes certas
      const semAntigo = acertoEstimadoDoRecorte({ total: 15, acertos: 15, recente: { total: 15, acertos: 15 } }, g);
      const total = (15 + 4 * g) / (15 + 4);
      const curto = acertoEstimadoDoRecorte({ total: 20, acertos: 10, recente: { total: 15, acertos: 10 } }, g);     // 5 antigas erradas + 15 recentes a 67%
      const pouco = acertoEstimadoDoRecorte({ total: 8, acertos: 4, recente: { total: 4, acertos: 4 } }, g);         // menos de 5 recentes: vale só o total
      return { longo, semAntigo, total, curto, pouco, poucoTotal: (4 + 4 * g) / (8 + 4) };
    });
    assert.ok(r.longo > 0.57 && r.longo < 0.62, "histórico longo: o recente puxa pouco, " + r.longo);
    assert.ok(Math.abs(r.semAntigo - r.total) < 1e-9, "sem parte antiga não há o que comparar");
    assert.ok(r.curto > 0.55, "histórico curto: o recente domina, " + r.curto);
    assert.ok(Math.abs(r.pouco - r.poucoTotal) < 1e-9);
  } finally { await contexto.close(); }
});

test("consolidação e simulado criado dividem as vagas 1:1:1:1:1 entre as áreas, sem viés de Clínica Médica", async () => {
  const { pagina, contexto } = await abrir();
  try{
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno");
      const ativas = questoesAtivas().filter(q => !ehDissertativa(q));
      const conta = ids => { const c = {}; ids.forEach(q => { const a = getQuestao(q.id || q).areaId; c[a] = (c[a] || 0) + 1; }); return c; };
      // consolidação: 50 vagas entre as 5 áreas = 10 de cada
      const pool = ativas.filter(ehConsolidacao);
      const sel = selecionarIgualPorArea(pool, 50, (p, k) => embaralhar(p).slice(0, k));
      // simulado: sugestão de 40 questões do banco inteiro
      state.filtroRota = { criarSimulado: { pool: ativas.map(q => q.id), selecionadas: [] } };
      const campo = document.createElement("input"); campo.id = "csQuantidade"; campo.value = 40; document.body.appendChild(campo);
      sugerirSelecaoSimulado();
      return { cons: conta(sel), sim: conta(state.filtroRota.criarSimulado.selecionadas) };
    });
    assert.deepEqual(Object.values(r.cons), [10, 10, 10, 10, 10]);
    assert.deepEqual(Object.values(r.sim), [8, 8, 8, 8, 8]);
  } finally { await contexto.close(); }
});

test("armazenamento: item igual à semente só entra na lista de ordem; edição, campo apagado e questão própria sobrevivem ao recarregar na mesma posição", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  await pagina.evaluate(() => fazerLoginDemo("aluno"));
  // conta de teste não grava: usa a conta do administrador local, que grava no navegador
  const antes = await pagina.evaluate(() => {
    state.contaTeste = false;
    const q = db.questoes, editada = q[5].id, semCampo = q[7].id;
    q[5].marcaTeste = "x";
    const campo = "dificuldadeManual";
    delete q[7][campo];
    q.splice(3, 0, { id: "q-propria-ordem", enunciado: "meu", alternativas: ["a", "b"], gabarito: "A", status: "ativa" });
    gravarEstadoAgora();
    const guardado = JSON.parse(localStorage.getItem(CHAVE_STORAGE));
    return { campo, editada, semCampo, ordem: q.map(x => x.id).join(","), itensGuardados: guardado.questoes.length, bytes: localStorage.getItem(CHAVE_STORAGE).length, total: q.length };
  });
  assert.ok(antes.itensGuardados <= 5, "só o que difere da semente vira item guardado, não um por questão");
  assert.ok(antes.bytes < antes.total * 30, "o banco intocado ocupa pouco (só a lista de ids)");
  await pagina.reload(); await pronto(pagina);
  const depois = await pagina.evaluate(ids => ({
    ordem: db.questoes.map(x => x.id).join(","),
    editada: getQuestao(ids.editada).marcaTeste,
    banca: ids.campo in getQuestao(ids.semCampo),
    total: db.questoes.length, vazamento: "_ordemDaSemente" in db,
  }), antes);
  assert.equal(depois.ordem, antes.ordem);
  assert.equal(depois.editada, "x");
  assert.equal(depois.banca, false, "campo apagado continua apagado");
  assert.equal(depois.total, antes.total);
  assert.equal(depois.vazamento, false);
  await contexto.close();
});

test("armazenamento: respostas e revisões são gravadas em linhas (cabem milhares), voltam idênticas ao recarregar e o formato antigo continua abrindo", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => fazerLoginDemo("aluno"));
    const ordenado = `x => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v)) ? Object.keys(v).sort().reduce((o, c) => (o[c] = v[c], o), {}) : v)`;
    const antes = await pagina.evaluate(ordenadoTxt => {
      const ordenado = eval(ordenadoTxt);
      state.contaTeste = false;   // a conta de teste não grava
      const u = usuarioAtual(), qs = questoesParaEstudo(u.id).filter(q => !ehDissertativa(q));
      const outras = db.respostas.length;
      for(let i = 0; i < 400; i++) registrarResposta(u.id, qs[i].id, i % 3 ? qs[i].gabarito : "A", ["certeza", "duvida", "chute"][i % 3], 30 + i % 60, "lista");
      // resposta de antes de os campos novos existirem, e uma com campo a mais e valor fora do esperado
      db.respostas.push({ id: "r-velha", usuarioId: u.id, questaoId: qs[0].id, alternativaEscolhida: "B", correta: true, confianca: "certeza", data: "2026-01-01" });
      db.respostas.push({ id: "r-estranha", usuarioId: u.id, questaoId: qs[1].id, alternativaEscolhida: null, correta: "sim", confianca: null, data: "2026-01-02", textoResposta: "texto [com] {chaves}", extra: { a: [1, 2] } });
      gravarEstadoAgora();
      const bruto = localStorage.getItem(CHAVE_STORAGE), guardado = JSON.parse(bruto);
      return {
        respostas: ordenado(db.respostas), revisoes: ordenado(db.revisoes), total: db.respostas.length,
        linhas: guardado._respostasEmLinhas.linhas.length, soltas: guardado.respostas.length,
        revisoesEmLinhas: Object.keys(guardado._revisoesEmLinhas.de[u.id]).length, revisoesSoltas: Object.keys(guardado.revisoes).length,
        porResposta: JSON.stringify(guardado._respostasEmLinhas).length / (outras + 402),
      };
    }, ordenado);
    assert.equal(antes.linhas, antes.total, "toda resposta vira uma linha");
    assert.equal(antes.soltas, 0);
    assert.ok(antes.revisoesEmLinhas >= 400 && antes.revisoesSoltas === 0, "as revisões também");
    assert.ok(antes.porResposta < 170, "cada resposta ocupa menos da metade do que ocupava como objeto (~360): " + Math.round(antes.porResposta));

    await pagina.reload(); await pronto(pagina);
    const depois = await pagina.evaluate(ordenadoTxt => {
      const ordenado = eval(ordenadoTxt);
      return { respostas: ordenado(db.respostas), revisoes: ordenado(db.revisoes), vazamento: "_respostasEmLinhas" in db || "_revisoesEmLinhas" in db };
    }, ordenado);
    assert.equal(depois.respostas, antes.respostas, "nenhum campo de nenhuma resposta muda na ida e volta");
    assert.equal(depois.revisoes, antes.revisoes);
    assert.equal(depois.vazamento, false);

    // um código anterior a este formato não conhece as linhas: regrava a chave como veio e põe o que a
    // pessoa responder na lista comum. Na abertura seguinte, as duas partes se juntam.
    const misto = await pagina.evaluate(() => {
      const g = JSON.parse(localStorage.getItem(CHAVE_STORAGE));
      g.respostas.push({ id: "r-do-codigo-antigo", usuarioId: "u-aluno1", questaoId: "q-001", alternativaEscolhida: "A", correta: false, confianca: "chute", data: "2026-11-10" });
      (g.revisoes["u-aluno1"] = g.revisoes["u-aluno1"] || {})["q-001"] = { repeticoes: 0, fator: 2.3, intervalo: 7, proximaRevisao: "2026-11-17", ultimaConfianca: "chute", ultimaCorreta: false, ultimaData: "2026-11-10" };
      descartarGravacaoPendente(); state.contaTeste = true;   // nada desta página grava por cima
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(g));
      return g._respostasEmLinhas.linhas.length;
    });
    await pagina.reload(); await pronto(pagina);
    const junto = await pagina.evaluate(() => ({ total: db.respostas.length, ultima: db.respostas[db.respostas.length - 1].id, revisao: db.revisoes["u-aluno1"]["q-001"].fator, revisoes: Object.keys(db.revisoes["u-aluno1"]).length }));
    assert.equal(junto.total, misto + 1);
    assert.equal(junto.ultima, "r-do-codigo-antigo", "a da lista comum entra depois das linhas");
    assert.equal(junto.revisao, 2.3, "a revisão solta vale sobre a da linha");
    assert.ok(junto.revisoes >= 400);

    // e o banco gravado no formato antigo (lista de objetos, sem linhas) abre como sempre
    await pagina.evaluate(() => {
      const g = JSON.parse(localStorage.getItem(CHAVE_STORAGE));
      const inteiro = Object.assign({}, g, { respostas: copiaProfunda(db.respostas), revisoes: copiaProfunda(db.revisoes) });
      delete inteiro._respostasEmLinhas; delete inteiro._revisoesEmLinhas;
      descartarGravacaoPendente(); state.contaTeste = true;
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(inteiro));
    });
    await pagina.reload(); await pronto(pagina);
    const antigo = await pagina.evaluate(() => ({ total: db.respostas.length, revisoes: Object.keys(db.revisoes["u-aluno1"]).length }));
    assert.equal(antigo.total, junto.total);
    assert.equal(antigo.revisoes, junto.revisoes);
  } finally { await contexto.close(); }
});

test("texto: flexionar escolhe singular ou plural e as telas do aluno não mostram \"(s)\"; erro recente diz quando volta", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => fazerLoginDemo("aluno"));
    const r = await pagina.evaluate(async () => {
      const u = usuarioAtual(); u.boasVindasEm = hojeISO();
      const frases = [flexionar(1, "cartão(ões) vencido(s)"), flexionar(2, "cartão(ões) vencido(s)"), flexionar(0, "item(ns)"), flexionar(1, "item(ns)"), flexionar(3, "vez(es)"), flexionar(1, "órfão(s)"), flexionar(2, "órfão(s)")];
      // um erro de hoje: ainda não entra na fila de erros antigos, e a tela tem de dizer isso
      const q = questoesParaEstudo(u.id).find(x => !ehDissertativa(x));
      registrarResposta(u.id, q.id, q.alternativas.find(a => a.id !== q.gabarito).id, "certeza", 30, "lista");
      saveState();
      const comParenteses = {};
      for(const rota of ["inicio", "estudar", "revisao", "flashcards", "historico", "favoritos", "desempenho", "provas-antigas"]){
        navigate(rota);
        await new Promise(ok => setTimeout(ok, 50));
        const achados = document.getElementById("app").innerText.match(/[a-zãõç]\((s|ões|es|ns)\)/g);
        if(achados) comParenteses[rota] = achados;
      }
      navigate("estudar");
      const estudar = document.getElementById("app").innerText;
      return { frases, comParenteses, espera: fraseErrosEChutesEmEspera(u.id), naTela: estudar.includes(fraseErrosEChutesEmEspera(u.id)), volta: formatDataBR(somarDias(hojeISO(), CONFIG.intervaloMinimoRevisao)) };
    });
    assert.deepEqual(r.frases, ["cartão vencido", "cartões vencidos", "itens", "item", "vezes", "órfão", "órfãos"]);
    assert.deepEqual(r.comParenteses, {}, "nenhuma tela do aluno deveria mostrar plural entre parênteses");
    assert.match(r.espera, /^1 erro ou chute recente espera/);
    assert.ok(r.espera.includes(r.volta), "a frase diz o dia em que o erro volta: " + r.espera);
    assert.ok(r.naTela, "a tela Estudar mostra a frase");
  } finally { await contexto.close(); }
});

test("notificações da equipe dizem QUEM sinalizou, perguntou ou mandou feedback; moderador não recebe aviso de feedback que não abre", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(() => {
    const q = db.questoes[0];
    q.sinalizacoes = [{id:"s1", usuarioId:"x1", autorNome:"Ana", data:hojeISO(), comentario:""}, {id:"s2", usuarioId:"x2", autorNome:"Bruno", data:hojeISO(), comentario:""}];
    db.comentarios.push({id:"c1", questaoId:q.id, usuarioId:"x3", autorNome:"Carla", papelAutor:"aluno", texto:"não entendi", data:hojeISO(), respostaOficial:false});
    db.feedbacks.push({id:"f1", usuarioId:"x4", autorNome:"Diego", papel:"aluno", tipo:"sugestao", texto:"oi", data:hojeISO(), lido:false});
    const texto = u => gerarNotificacoes(u).map(n => n.texto).join(" | ");
    return {
      coord: texto({id:"adm1", papel:"admin", nivelAdmin:"coordenacao"}),
      moderador: texto({id:"adm2", papel:"admin", nivelAdmin:"moderador"}),
      nomes: resumirNomes(["Ana","Bruno","Ana","Carla","Diego"]),
    };
  });
  assert.match(r.coord, /sinalizadas? por Ana e Bruno/);
  assert.match(r.coord, /aguardando resposta, de .*Carla/);
  assert.match(r.coord, /feedbacks? novos? de Diego/);
  assert.doesNotMatch(r.moderador, /feedback/);
  assert.equal(r.nomes, "Ana, Bruno e mais 2");
  await contexto.close();
});

test("dúvida marcada como resolvida sai da fila e da notificação; reabrir traz de volta", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => { fazerLoginDemo("aluno"); usuarioAtual().papel = "professor"; state.modoAluno = false; });
    const r = await pagina.evaluate(() => {
      const q = questoesAtivas()[0];
      db.comentarios = [{ id: "com-t1", questaoId: q.id, usuarioId: "alguem", autorNome: "Aluno", papelAutor: "aluno", texto: "Por que B?", data: hojeISO(), respostaOficial: false }];
      const notif = () => gerarNotificacoes(usuarioAtual()).some(n => n.rota === "fila-duvidas");
      const antes = [duvidasPendentes().length, notif()];
      alternarComentarioResolvido("com-t1");
      const resolvida = [duvidasPendentes().length, notif(), duvidasRespondidas().length];
      alternarComentarioResolvido("com-t1");
      return { antes, resolvida, reaberta: duvidasPendentes().length };
    });
    assert.deepEqual(r.antes, [1, true]);
    assert.deepEqual(r.resolvida, [0, false, 1]);
    assert.equal(r.reaberta, 1);
  } finally { await contexto.close(); }
});

test("o autor exclui o próprio comentário (botão visível); outro aluno não vê o botão", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => fazerLoginDemo("aluno"));
    const r = await pagina.evaluate(() => {
      const q = questoesAtivas()[0], eu = usuarioAtual().id;
      db.comentarios = [
        { id: "com-meu", questaoId: q.id, usuarioId: eu, texto: "minha", data: hojeISO() },
        { id: "com-outro", questaoId: q.id, usuarioId: "outro", texto: "dele", data: hojeISO() },
      ];
      const html = renderComentarios(q.id);
      window.confirm = () => true;
      removerComentario("com-outro");          // não pode: continua
      const outroFicou = comentariosAtivos().some(c => c.id === "com-outro");
      removerComentario("com-meu");
      return { botoes: (html.match(/removerComentario\(/g) || []).length, outroFicou, meuSumiu: !comentariosAtivos().some(c => c.id === "com-meu") };
    });
    assert.deepEqual(r, { botoes: 1, outroFicou: true, meuSumiu: true });
  } finally { await contexto.close(); }
});

test("Fila de Dúvidas: 'Minhas respostas' lista e exclui a resposta oficial própria, mesmo sem a dúvida", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => { fazerLoginDemo("aluno"); usuarioAtual().papel = "residente"; state.modoAluno = false; });
    const r = await pagina.evaluate(() => {
      const q = questoesAtivas()[0], eu = usuarioAtual().id;
      db.comentarios = [
        { id: "r-minha", questaoId: q.id, usuarioId: eu, texto: "resposta minha", data: hojeISO(), respostaOficial: true },
        { id: "r-outra", questaoId: q.id, usuarioId: "outro", texto: "de outro", data: hojeISO(), respostaOficial: true },
      ];
      state.filtroRota.abaDuvidas = "minhas";
      const html = renderFilaDuvidas();
      window.confirm = () => true;
      removerComentario("r-outra");
      removerComentario("r-minha");
      return { tem: html.includes("resposta minha") && !html.includes("de outro"), sobrou: minhasRespostasOficiais(usuarioAtual()).length, outraFicou: comentariosAtivos().some(c => c.id === "r-outra") };
    });
    assert.deepEqual(r, { tem: true, sobrou: 0, outraFicou: true });
  } finally { await contexto.close(); }
});

test("dois aparelhos na mesma fila: resposta já feita em outro aparelho não é gravada de novo nem apagada", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(() => {
    fazerLoginDemo("aluno");
    const u = usuarioAtual();
    const ids = questoesParaEstudo(u.id).slice(0, 3).map(q => q.id);
    iniciarSessaoComLista(ids.map(id => ({questaoId:id, motivo:"teste"})), "pratica");
    const s = state.sessaoAtual;
    // o outro aparelho respondeu a 1ª questão desta sessão; esta cópia da fila ainda não sabe
    const q = getQuestao(ids[0]);
    const doOutro = { id:uid("r"), usuarioId:u.id, questaoId:ids[0], alternativaEscolhida:q.gabarito, correta:true,
      confianca:"certeza", data:hojeISO(), sessaoId:s.id, origem:"lista", tentativa:1 };
    db.respostas.push(doOutro);
    const antes = db.respostas.filter(x => x.questaoId === ids[0] && x.usuarioId === u.id).length;
    s.marcadas[ids[0]] = q.alternativas.find(a => a.id !== q.gabarito).id;
    confirmarResposta("certeza");
    const depois = db.respostas.filter(x => x.questaoId === ids[0] && x.usuarioId === u.id).length;
    const adotou = state.sessaoAtual.respostasSessao[0] && state.sessaoAtual.respostasSessao[0].id === doOutro.id;
    // depois de uma sincronização, a fila aberta já mostra a questão como respondida
    iniciarSessaoComLista(ids.map(id => ({questaoId:id, motivo:"teste"})), "pratica", true);
    const s2 = state.sessaoAtual;
    db.respostas.push({ id:uid("r"), usuarioId:u.id, questaoId:ids[1], alternativaEscolhida:"A", correta:false,
      confianca:"duvida", data:hojeISO(), sessaoId:s2.id, origem:"lista", tentativa:1 });
    const absorveu = absorverRespostasDeOutroAparelho() && !!respostaDoIndice(state.sessaoAtual, 1) && !respostaDoIndice(state.sessaoAtual, 0);
    state.sessaoAtual = s;
    // ao guardar, a fila não perde a resposta do outro aparelho
    salvarSessaoEmAndamento();
    const guardada = db.sessoesEmAndamento[u.id].respostasSessao[0];
    // conjunto concluído em outro aparelho não volta como "em andamento"
    const g = db.sessoesEmAndamento[u.id];
    db.sessoes.push({ id:g.id, usuarioId:u.id, tipo:"pratica", data:hojeISO(), total:3, acertos:1, itens:[] });
    return { antes, depois, adotou, guardada: guardada && guardada.id === doOutro.id, volta: !!sessaoEmAndamentoDe(u), absorveu };
  });
  assert.equal(r.depois, r.antes, "não pode haver segunda resposta");
  assert.ok(r.adotou && r.guardada);
  assert.equal(r.volta, false);
  assert.ok(r.absorveu, "a fila aberta deve absorver a resposta do outro aparelho");
  await contexto.close();
});

test("ao minimizar a janela, o que está na fila da nuvem sobe na hora", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(() => {
    // este servidor já sobe com a nuvem configurada: os gatilhos já estão ligados
    let chamadas = 0, opcoes = null;
    window.nuvemConectado = () => true;
    window.nuvemPendentes = () => 2;
    window.nuvemSincronizarAgora = o => { chamadas++; opcoes = o; return Promise.resolve(true); };
    const esconder = h => { Object.defineProperty(document, "hidden", { configurable:true, get:() => h }); document.dispatchEvent(new Event("visibilitychange")); };
    esconder(true);
    const aoEsconder = chamadas;
    window.nuvemPendentes = () => 0;
    esconder(true);
    return { aoEsconder, semFila: chamadas - aoEsconder, semRedesenhar: opcoes && opcoes.semRedesenhar };
  });
  assert.equal(r.aoEsconder, 1);
  assert.equal(r.semFila, 0, "sem nada na fila não sincroniza");
  assert.equal(r.semRedesenhar, true);
  await contexto.close();
});

test("envio urgente: sobe só respostas e a fila aberta, com keepalive quando cabe, e não perde o que mudou no caminho", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(async () => {
    nuvemSessao = { usuarioId:"u1", token:"t", refresh:"r" };
    db.filaNuvem = [];
    const chamadas = [];
    window.fetch = async (url, init) => { chamadas.push({ url:String(url), keepalive:init.keepalive }); return new Response("", { status:201 }); };
    nuvemEnfileirar("respostas", { id:"r-1", usuario_id:"u1", questao_id:"q-x", data:"2026-11-17" });
    nuvemEnfileirar("sessao_em_andamento", { usuario_id:"u1", dados:{ marcadas:{} } });
    nuvemEnfileirar("favoritos", { usuario_id:"u1", questao_id:"q-x", data:"2026-11-17", removido:false });   // não é urgente
    await nuvemEnviarUrgente();
    const pequeno = { tabelas: chamadas.map(c => c.url.split("/").pop()), keepalive: chamadas.map(c => c.keepalive),
                      restou: db.filaNuvem.map(o => o.tabela) };
    // corpo grande demais para keepalive: sobe do mesmo jeito, sem a marca
    chamadas.length = 0;
    nuvemEnfileirar("sessao_em_andamento", { usuario_id:"u1", dados:{ lixo:"x".repeat(70000) } });
    await nuvemEnviarUrgente();
    const grande = chamadas.map(c => c.keepalive);
    // a fila aberta mudou enquanto o envio estava em voo: a versão nova fica
    nuvemEnfileirar("sessao_em_andamento", { usuario_id:"u1", dados:{ v:1 } });
    window.fetch = async () => { nuvemEnfileirar("sessao_em_andamento", { usuario_id:"u1", dados:{ v:2 } }); return new Response("", { status:201 }); };
    await nuvemEnviarUrgente();
    const nova = db.filaNuvem.filter(o => o.tabela === "sessao_em_andamento").map(o => o.registro.dados.v);
    return { pequeno, grande, nova };
  });
  assert.deepEqual(r.pequeno.tabelas.sort(), ["respostas", "sessao_em_andamento"]);
  assert.deepEqual(r.pequeno.keepalive, [true, true]);
  assert.deepEqual(r.pequeno.restou, ["favoritos"]);
  assert.deepEqual(r.grande, [false]);
  assert.deepEqual(r.nova, [2], "a versão mais nova da fila aberta não pode ser descartada");
  await contexto.close();
});

test("antes de montar ou retomar um conjunto, baixa da nuvem — e segue depois do prazo se ela demorar", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(async () => {
    nuvemSessao = { usuarioId:"u1", token:"t" };
    nuvemEstado.ultimaSyncEm = null; nuvemEstado.sincronizando = false;
    const ordem = [];
    // 1) sincronização rápida: continua depois dela
    window.nuvemSincronizarAgora = () => new Promise(res => setTimeout(() => { ordem.push("sync"); res(true); }, 80));
    await new Promise(res => nuvemSincronizarAntesDe(() => { ordem.push("continuou"); res(); }, 1500));
    // 2) nuvem travada: continua pelo prazo
    window.nuvemSincronizarAgora = () => new Promise(() => {});
    const t0 = Date.now();
    await new Promise(res => nuvemSincronizarAntesDe(res, 200));
    const esperou = Date.now() - t0;
    // 3) sincronizou há instantes: nem espera
    nuvemEstado.ultimaSyncEm = new Date().toISOString();
    let direto = false; nuvemSincronizarAntesDe(() => { direto = true; });
    // 4) sem nuvem conectada: continua na hora
    nuvemSessao = null; nuvemEstado.ultimaSyncEm = null;
    let semNuvem = false; nuvemSincronizarAntesDe(() => { semNuvem = true; });
    return { ordem, esperou, direto, semNuvem };
  });
  assert.deepEqual(r.ordem, ["sync", "continuou"]);
  assert.ok(r.esperou >= 180 && r.esperou < 1000, "esperou " + r.esperou);
  assert.ok(r.direto && r.semNuvem);
  await contexto.close();
});

test("ao confirmar uma resposta, o envio urgente é agendado; ao fechar a página, sai na hora", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(async () => {
    fazerLoginDemo("aluno");
    let urgentes = 0;
    nuvemSessao = { usuarioId: usuarioAtual().id, token:"t" };
    window.nuvemConectado = () => true;
    window.nuvemPendentes = () => 1;
    window.nuvemEnviarUrgente = () => { urgentes++; return Promise.resolve(true); };
    window.nuvemSincronizarAgora = () => Promise.resolve(true);
    const u = usuarioAtual();
    const id = questoesParaEstudo(u.id)[0].id;
    iniciarSessaoComLista([{questaoId:id, motivo:"teste"}], "pratica");
    state.sessaoAtual.marcadas[id] = "A";
    confirmarResposta("certeza");
    const logo = urgentes;
    await new Promise(res => setTimeout(res, 900));
    const depoisDoAtraso = urgentes;
    window.dispatchEvent(new Event("pagehide"));
    document.dispatchEvent(new Event("freeze"));
    return { logo, depoisDoAtraso, aoFechar: urgentes - depoisDoAtraso };
  });
  assert.equal(r.logo, 0, "espera um instante para juntar respostas seguidas");
  assert.equal(r.depoisDoAtraso, 1);
  assert.equal(r.aoFechar, 2);
  await contexto.close();
});

test("Formado: a resposta da própria pessoa não muda o nível (fácil/média/difícil) da questão na contagem da fase", async () => {
  const { pagina, contexto } = await abrir();
  try{
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno"); fecharModal();
      const u = usuarioAtual();
      // questão sem respostas de outros: o nível vem só da dificuldade sugerida
      const q = questoesParaEstudo(u.id).find(x => !jaFoiRespondida(u.id, x.id) && nivelProprioDaQuestao(x) === 0);
      q.estatisticas = { respostas: 0, acertos: 0, distribuicaoAlternativas: {} };
      const antes = nivelProprioDaQuestao(q);
      for(let i = 0; i < 30; i++){ q.estatisticas.respostas++; db.respostas.push({ id: "r"+i, usuarioId: u.id, questaoId: q.id, assuntoId: q.assuntoId, correta: false, data: hojeISO() }); }
      _geracaoDb++;
      return { antes, paraEla: nivelProprioDaQuestao(q, u.id), paraTodos: nivelProprioDaQuestao(q) };
    });
    assert.equal(r.paraEla, r.antes);
    assert.ok(r.paraTodos > r.antes, "para os outros, os erros dela contam");
  } finally { await contexto.close(); }
});

test("resumo lido: ao trocar de aparelho vence a mudança mais recente, não o aparelho local", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => fazerLoginDemo("aluno"));
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual();
      // este aparelho: desmarcou "a" ontem e leu "b" ontem; a nuvem: leu "a" hoje (outro aparelho), desmarcou "b" antes
      u.resumosLidos = { a: false, b: "2026-11-26", c: "2026-11-20" };
      u.resumosLidosEm = { a: "2026-11-26T10:00:00.000Z", b: "2026-11-26T10:00:00.000Z" };
      mesclarResumosLidos(u, { a: "2026-11-27", b: false, d: "2026-11-27", "~em": { a: "2026-11-27T09:00:00.000Z", b: "2026-11-25T09:00:00.000Z", d: "2026-11-27T09:00:00.000Z" } });
      return { lidos: u.resumosLidos, n: quantosResumosLidos(u), linha: linhaDoPerfil(u).resumos_lidos };
    });
    assert.equal(r.lidos.a, "2026-11-27", "a leitura feita depois no outro aparelho chega");
    assert.equal(r.lidos.b, "2026-11-26", "a desmarcação mais antiga da nuvem não apaga a leitura daqui");
    assert.equal(r.lidos.c, "2026-11-20"); assert.equal(r.lidos.d, "2026-11-27");
    assert.equal(r.n, 4, "a chave dos carimbos não conta como resumo");
    assert.equal(r.linha["~em"].a, "2026-11-27T09:00:00.000Z", "os carimbos sobem junto");
  } finally { await contexto.close(); }
});

test("escolhas do perfil: a mudança feita no outro aparelho chega, a pendente daqui não se perde", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => fazerLoginDemo("aluno"));
    const r = await pagina.evaluate(() => {
      const u = usuarioAtual(); db.nuvem = db.nuvem || {}; delete db.nuvem.perfilRecebido;
      u.modoPlataforma = "resumido"; u.modoDeInicio = "zero"; u.trilhaPulados = { x: "2026-11-01" };
      const linha = m => ({ modo_plataforma: m.mp, modo_inicio: m.mi, trilha: { pulados: m.tp } });
      // 1ª descida, sem base: a nuvem decide
      mesclarEscolhasDoPerfil(u, linha({ mp: "estatistico", mi: "zero", tp: { x: "2026-11-01" } }));
      const primeira = u.modoPlataforma;
      // aqui a pessoa muda o modo de início; lá, o outro aparelho pula um assunto
      u.modoDeInicio = Object.keys(MODOS_DE_INICIO).find(k => k !== "zero");
      mesclarEscolhasDoPerfil(u, linha({ mp: "estatistico", mi: "zero", tp: { x: "2026-11-01", y: "2026-11-27" } }));
      return { primeira, inicio: u.modoDeInicio, pulados: Object.keys(u.trilhaPulados).sort() };
    });
    assert.equal(r.primeira, "estatistico", "a escolha do outro aparelho chega mesmo com valor aqui");
    assert.notEqual(r.inicio, "zero", "a mudança daqui, ainda por subir, não é desfeita pela nuvem velha");
    assert.deepEqual(r.pulados, ["x", "y"], "o assunto pulado no outro aparelho chega");
  } finally { await contexto.close(); }
});

test("migração: o modo de início antigo \"reparar\" (Formado) vira \"reparar-manter\" ao abrir, e \"reparar-tema\" do Formado é lido como ele", async () => {
  const { pagina, contexto } = await abrir();
  try{
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => { fazerLoginDemo("aluno"); const u = usuarioAtual(); u.anoFaculdade = "Formado(a)"; u.modoDeInicio = "reparar"; saveState({ imediato: true }); });
    await pagina.reload(); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      const u = db.usuarios.find(x => x.anoFaculdade === "Formado(a)" && x.modoDeInicio);
      const guardado = u.modoDeInicio;
      u.modoDeInicio = "reparar-tema"; state.usuarioAtualId = u.id; const formado = modoDeInicio(u);
      u.anoFaculdade = "6º ano"; const sexto = modoDeInicio(u);
      return { guardado, formado, sexto };
    });
    assert.deepEqual(r, { guardado: "reparar-manter", formado: "reparar-manter", sexto: "reparar-tema" });
  } finally { await contexto.close(); }
});

test("armazenamento cheio: com nuvem e internet sobe na hora; sem internet avisa para não fechar e o navegador pergunta antes de sair", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    await pagina.evaluate(() => fazerLoginDemo("aluno"));
    const r = await pagina.evaluate(() => {
      state.contaTeste = false;
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(){ throw new DOMException("cheio", "QuotaExceededError"); };
      let subiu = 0;
      window.nuvemConectado = () => true;
      window.nuvemPendentes = () => 3;
      window.nuvemSincronizarAgora = () => { subiu++; return Promise.resolve(true); };
      const saida = {};
      Object.defineProperty(navigator, "onLine", { configurable: true, get: () => true });
      saida.gravouComInternet = gravarEstadoAgora();
      saida.subiuComInternet = subiu;
      saida.avisoComInternet = /não feche/i.test(document.body.innerText);
      fecharModal();
      Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false });
      gravarEstadoAgora();
      saida.subiuSemInternet = subiu;
      saida.avisoSemInternet = /não feche nem recarregue/i.test(document.body.innerText);
      const ev = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(ev);
      saida.perguntaAntesDeSair = ev.defaultPrevented;
      // a fila esvaziou: pode sair sem pergunta
      window.nuvemPendentes = () => 0;
      const ev2 = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(ev2);
      saida.perguntaComFilaVazia = ev2.defaultPrevented;
      Storage.prototype.setItem = original;
      fecharModal();
      saida.voltouAGravar = gravarEstadoAgora();
      const ev3 = new Event("beforeunload", { cancelable: true });
      window.nuvemPendentes = () => 3;
      window.dispatchEvent(ev3);
      saida.perguntaDepoisDeGravar = ev3.defaultPrevented;
      return saida;
    });
    assert.equal(r.gravouComInternet, false);
    assert.equal(r.subiuComInternet, 1, "falhou no navegador e há nuvem: sobe na hora");
    assert.equal(r.avisoComInternet, false);
    assert.equal(r.subiuSemInternet, 1, "sem internet não tenta subir");
    assert.equal(r.avisoSemInternet, true, "sem internet a janela pede para não fechar a aba");
    assert.equal(r.perguntaAntesDeSair, true);
    assert.equal(r.perguntaComFilaVazia, false);
    assert.equal(r.voltouAGravar, true);
    assert.equal(r.perguntaDepoisDeGravar, false, "gravou no navegador: a fila está guardada, não precisa perguntar");
  } finally { await contexto.close(); }
});

test("duplicadas: mesmo caso clínico com pergunta diferente não é cópia; enunciado igual por inteiro é", async () => {
  const { pagina, contexto } = await abrir();
  await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
  const r = await pagina.evaluate(() => {
    const caso = "Paciente de 45 anos, diabético, com febre há três dias, tosse produtiva e dispneia progressiva, saturação de 88% em ar ambiente. ";
    return {
      outraPergunta: assinaturaEnunciado(caso + "Qual o diagnóstico mais provável?") === assinaturaEnunciado(caso + "Qual a conduta inicial?"),
      mesmaComFormatacao: assinaturaEnunciado(caso + "Qual a conduta inicial?") === assinaturaEnunciado(caso.toUpperCase() + "  Qual a conduta inicial?!")
    };
  });
  assert.equal(r.outraPergunta, false);
  assert.equal(r.mesmaComFormatacao, true);
  await contexto.close();
});

test("férias: fora de bloco, a sessão revisa o ano e dá 10% ao bloco que vem; aluno novo segue como antes", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno");
      const u = usuarioAtual();
      db.respostas = db.respostas.filter(x => x.usuarioId !== u.id);
      const blocos = blocosDoGrupo(getGrupoDoUsuario(u), u).sort((a,b)=>a.ordem-b.ordem);
      const ultimo = blocos[blocos.length-1];
      const real = CONFIG.hoje;
      // dez dias depois do fim do último bloco, sem nada respondido: aluno novo, sem férias
      CONFIG.hoje = () => new Date(somarDias(ultimo.dataFim, 10) + "T12:00:00");
      const semEstudo = periodoDeFerias(u);
      // estudou o ano: responde questões dos blocos, errando metade
      const doAno = new Set(blocos.flatMap(assuntoIdsDoBloco));
      questoesParaEstudo(u.id).filter(q => doAno.has(q.assuntoId)).slice(0, 120)
        .forEach((q, i) => registrarResposta(u.id, q.id, i % 2 ? q.gabarito : (q.gabarito === "A" ? "B" : "A"), "certeza", 30, "pratica"));
      // as respostas ficam com a data de "hoje" (simulado): voltam para dentro do ano
      db.respostas.forEach(x => { if(x.usuarioId === u.id) x.data = somarDias(ultimo.dataFim, -30); });
      _geracaoDb++;
      const f = periodoDeFerias(u);
      const sessao = f ? montarSessaoRecomendada(u.id, 20) : [];
      const mistura = misturaEfetiva(u);
      CONFIG.hoje = real;
      return { semEstudo, ferias: !!f, proximo: f && f.proximo && f.proximo.nome, total: sessao.length,
        previa: sessao.filter(it => it.origem === "previa").length,
        todasDizemFerias: sessao.filter(it => it.origem !== "complemento").every(it => /Férias/.test(it.motivo)),
        misturaFerias: !!mistura.ferias };
    });
    assert.equal(r.semEstudo, null);
    assert.ok(r.ferias, "deveria estar de férias");
    assert.equal(r.total, 20);
    if(r.proximo) assert.ok(r.previa >= 1 && r.previa <= 3, "prévia do próximo bloco ~10%: " + r.previa);
    assert.ok(r.todasDizemFerias);
    assert.ok(r.misturaFerias);
  } finally { await contexto.close(); }
});

test("passar de ano recomeça o cronograma sem apagar o histórico (respostas, revisão, resumo lido)", async () => {
  const { pagina, contexto } = await abrir();
  try {
    await pagina.goto(comNuvem.url + "index.html"); await pronto(pagina);
    const r = await pagina.evaluate(() => {
      fazerLoginDemo("aluno");
      const u = usuarioAtual();
      u.anoFaculdade = "3º ano";
      const q = questoesParaEstudo(u.id)[0];
      registrarResposta(u.id, q.id, q.gabarito === "A" ? "B" : "A", "certeza", 30, "pratica");
      db.respostas.forEach(x => { if(x.usuarioId === u.id) x.data = "2025-06-01"; });
      u.resumosLidos = { "tema-x": "2025-06-02" };
      _geracaoDb++;
      const antes = respondidaNoAnoLetivo(u.id, q.id);
      const voltando = registrarPassagemDeAno(u, "4º ano", "3º ano");   // voltar não recomeça nada
      const passou = registrarPassagemDeAno(u, "3º ano", "4º ano");
      return { antes, voltando, passou, depois: respondidaNoAnoLetivo(u.id, q.id), historico: jaFoiRespondida(u.id, q.id),
        revisao: !!(db.revisoes[u.id] && db.revisoes[u.id][q.id]), lidoAntes: resumoLidoNoAnoAnterior(u, "tema-x"),
        anteriores: u.anoLetivo.anteriores.map(a => a.ano) };
    });
    assert.equal(r.antes, true);
    assert.equal(r.voltando, false);
    assert.equal(r.passou, true);
    assert.equal(r.depois, false);
    assert.equal(r.historico, true);
    assert.equal(r.revisao, true);
    assert.equal(r.lidoAntes, "2025-06-02");
    assert.deepEqual(r.anteriores, ["3º ano"]);
  } finally { await contexto.close(); }
});
