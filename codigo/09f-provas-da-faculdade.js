/* codigo/09f-provas-da-faculdade.js — a aba da faculdade em "Provas e Simulados" (seção 14-C): as provas que colegas enviaram para toda a faculdade.
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   14-C. PROVAS DA FACULDADE
   Quem envia questões escolhendo "toda a minha faculdade" (12a) grava cada
   questão com grupoId = id da faculdade. Elas ficam FORA do estudo automático
   da plataforma (questoesAtivas esconde grupoId): aparecem só aqui, uma prova
   por envio (loteId), com quem enviou e o mês/ano, para o colega abrir, fazer
   como simulado ou praticar. Sem tabela nova: tudo sai de db.questoes.
   ========================================================================== */
function provasDaFaculdade(u){
  const idFac = idDaFaculdade(u);
  if(!idFac) return [];
  const lotes = {};
  db.questoes.forEach(q => {
    if(q.grupoId !== idFac || (q.status !== "ativa" && q.status !== "desatualizada")) return;
    // questão antiga, sem loteId: agrupa por quem enviou, instituição, ano e dia
    const chave = q.loteId || [q.criadoPor, q.banca, q.ano, q.criadoEm].join("|");
    const l = lotes[chave] || (lotes[chave] = { chave, ids: [], banca: q.banca, ano: q.ano, criadoPor: q.criadoPor, autorNome: q.autorNome || "", em: q.importadoEm || q.criadoEm || "" });
    l.ids.push(q.id);
    if(!l.autorNome && q.autorNome) l.autorNome = q.autorNome;
  });
  return Object.values(lotes).sort((a, b) => String(b.em).localeCompare(String(a.em)));
}
function nomeDeQuemEnviou(l){
  const usuario = getUsuario(l.criadoPor);
  return l.autorNome || (usuario && usuario.nome) || "colega da faculdade";
}
function mesAnoDoEnvio(em){
  const d = new Date(String(em).length === 10 ? em + "T12:00:00" : em);
  return isNaN(d) ? "" : d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}
function htmlAbaDaFaculdade(u){
  const nome = faculdadeDoUsuario(u);
  const lotes = provasDaFaculdade(u);
  if(!lotes.length) return `<div class="empty-state">Ainda não há provas enviadas para toda a ${escapeHtml(nome)}. Em <button class="link-btn" onclick="navigate('importar-questoes')">Enviar Questões</button>, escolha "Toda a faculdade" e a prova aparece aqui para os seus colegas. Elas não entram no estudo automático da plataforma.</div>`;
  return `<p class="text-sm muted mb-2">Provas enviadas por colegas de ${escapeHtml(nome)}. Ficam só aqui: não entram nas trilhas, revisões nem sessões automáticas.</p>
    <div class="grid grid-3">${lotes.map(l => `<div class="card">
      <div class="card-title">${escapeHtml(l.banca || "Prova")}${l.ano ? " " + escapeHtml(String(l.ano)) : ""}</div>
      <div class="text-sm">${l.ids.length} ${plural(l.ids.length, "questão", "questões")}</div>
      <div class="text-xs muted mt-1">Enviada por ${escapeHtml(nomeDeQuemEnviou(l))}${mesAnoDoEnvio(l.em) ? " em " + escapeHtml(mesAnoDoEnvio(l.em)) : ""}</div>
      <div class="flex gap-1 mt-2 quebra">
        <button class="btn btn-primary btn-sm" onclick="fazerProvaDaFaculdade(${argJs(l.chave)}, true)">${iconeSvg("clock")} Fazer como simulado</button>
        <button class="btn btn-secondary btn-sm" onclick="fazerProvaDaFaculdade(${argJs(l.chave)}, false)">${iconeSvg("play")} Praticar</button>
      </div></div>`).join("")}</div>`;
}
/* Pela chave do lote, não pela posição: a nuvem pode trazer uma prova nova
   entre o desenho e o clique, e a posição passaria a abrir outra prova. */
function fazerProvaDaFaculdade(chave, comoSimulado){
  const u = usuarioAtual();
  const l = provasDaFaculdade(u).find(x => x.chave === chave); if(!l){ toast("Esta prova não está mais disponível.", "err"); return; }
  const ordem = id => (getQuestao(id) || {}).numeroNaProva || 9999;
  const ids = [...l.ids].sort((a, b) => ordem(a) - ordem(b));
  const rotulo = "Prova " + (l.banca || "") + (l.ano ? " " + l.ano : "") + " — " + faculdadeDoUsuario(u);
  const itens = ids.map(id => ({ questaoId: id, motivo: rotulo }));
  if(!comoSimulado){ iniciarSessaoComLista(itens, "pratica"); return; }
  limparDestaquesDasQuestoes(ids);
  state.sessaoAtual = { id: uid("simsessao"), tipo: "simulado", simuladoId: null, titulo: rotulo + " (simulado)",
    itens, indiceAtual: 0, respostasSimulado: {}, versaoProva: "original", semClassificacao: true,
    duracaoMin: ids.length * 2, finalizado: false, modoAprendizado: false,
    inicioMs: Date.now(), tsQuestao: Date.now(), tempos: {} };
  navigate("simulado-ativo");
}
