/* codigo/11f-comparacao-leitura.js — Painel da Turma: comparação "leu o resumo antes × pulou" (seção 24-E, fase 5 da integração resumos × questões).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   24-E. LEU × PULOU — a leitura do resumo faz diferença?
   ==========================================================================
   Uma barra pequena no Painel da Turma, que se abre numa comparação com
   filtros (recorte: turma, ano, faculdade; período) e um gráfico por recorte.
   Mede o par aluno × tema (com 5 respostas ou mais no conjunto planejado):
     - LEU ANTES: a marca de lido do resumo é do mesmo dia ou anterior à
       primeira resposta do aluno a uma questão do conjunto do tema;
     - PULOU: sem marca de lido, ou lido só depois de começar as questões.
   Compara o acerto nas questões do conjunto (primeira resposta de cada
   questão: refazer mede memória) e a fração dos temas começados que fecharam.

   NADA DE NINGUÉM. Só somas, e cada linha só existe com 5 alunos ou mais
   (CONFIG.comparacaoLeitura.minAlunos): com menos, o número seria o de uma ou
   duas pessoas — e é ruído. Na nuvem, quem soma e corta é o banco
   (comparacao_leitura, esquema.sql); o site só manda os conjuntos (ids de
   questão, públicos). Sem nuvem, a mesma conta com as contas deste navegador.

   É CORRELAÇÃO, NÃO CAUSA: quem lê pode ser justamente quem já estuda mais.
   A tela diz isso — a comparação orienta, não prova. */

const COMPARACAO_PERIODOS = { tudo: "Desde o começo", d90: "Últimos 90 dias", d30: "Últimos 30 dias", ano: "Desde 1º de janeiro" };
const COMPARACAO_RECORTES = { todos: "Turma inteira", ano: "Por ano", faculdade: "Por faculdade", turma: "Por turma" };
function _filtroComparacao(){
  const f = filtrosPainelTurma();
  if(!f.cmp) f.cmp = { aberta: false, recorte: "todos", periodo: "tudo" };
  return f.cmp;
}
function mudarComparacaoLeitura(campo, valor){ _filtroComparacao()[campo] = valor; render(); }
function _desdeDaComparacao(periodo){
  const hoje = hojeISO();
  return periodo === "d30" ? somarDias(hoje, -30) : periodo === "d90" ? somarDias(hoje, -90) : periodo === "ano" ? hoje.slice(0, 4) + "-01-01" : null;
}
// os conjuntos dos temas COM resumo (sem resumo não há o que ler): { tema: [ids] }
function _conjuntosDaComparacao(){
  const c = conjuntosPorTema();
  if(!c) return null;
  const out = {};
  for(const k in c) if(!c[k].semResumo) out[k] = c[k].ids;
  return out;
}

/* ---------------------------- a conta (sem nuvem) ----------------------------
   A mesma do banco, linha a linha: [{ recorte, ano, faculdade, grupoId, leu, alunos, temas, respostas, acertos, fechados }]. */
function comparacaoLeituraLocal(conjuntos, desde){
  const minimo = CONFIG.comparacaoLeitura.minAlunos;
  const temaDe = {};
  for(const t in conjuntos) conjuntos[t].forEach(id => { temaDe[id] = t; });
  const pares = [];   // { aluno, ano, fac, grupo, leu, n, ac, fechado }
  db.usuarios.filter(u => contaComoAluno(u) && u.status === "aprovado").forEach(u => {
    const vistas = new Set(), porTema = {};
    db.respostas.forEach(r => {
      if(r.usuarioId !== u.id || vistas.has(r.questaoId) || !temaDe[r.questaoId]) return;
      vistas.add(r.questaoId);   // a primeira resposta de cada questão (db.respostas está em ordem de chegada)
      const p = porTema[temaDe[r.questaoId]] = porTema[temaDe[r.questaoId]] || { n: 0, ac: 0, ini: r.data };
      p.n++; if(r.correta) p.ac++; if(r.data < p.ini) p.ini = r.data;
    });
    for(const t in porTema){
      const p = porTema[t];
      if(p.n < 5 || (desde && p.ini < desde)) continue;
      const lido = u.resumosLidos && u.resumosLidos[t];
      pares.push({ aluno: u.id, ano: u.anoFaculdade || "(sem ano)", fac: u.faculdade || "", grupo: u.grupoId || "",
        leu: typeof lido === "string" && lido <= p.ini, n: p.n, ac: p.ac, fechado: p.n >= conjuntos[t].length });
    }
  });
  const grupos = {};
  const somar = (recorte, ano, faculdade, grupoId, x) => {
    const k = [recorte, ano, faculdade, grupoId, x.leu].join("|");
    const g = grupos[k] = grupos[k] || { recorte, ano, faculdade, grupoId, leu: x.leu, alunosSet: new Set(), temas: 0, respostas: 0, acertos: 0, fechados: 0 };
    g.alunosSet.add(x.aluno); g.temas++; g.respostas += x.n; g.acertos += x.ac; if(x.fechado) g.fechados++;
  };
  pares.forEach(x => { somar("todos", null, null, null, x); somar("ano", x.ano, null, null, x); somar("faculdade", null, x.fac, null, x); somar("turma", x.ano, null, x.grupo, x); });
  return Object.values(grupos).filter(g => g.alunosSet.size >= minimo).map(g => {
    const { alunosSet, ...resto } = g;
    return Object.assign(resto, { alunos: alunosSet.size });
  });
}

/* ---------------------------- carregar ---------------------------- */
function carregarComparacaoLeitura(forcar){
  const f = _filtroComparacao(), desde = _desdeDaComparacao(f.periodo);
  const chave = (nuvemConectado() ? "nuvem|" : "local|") + (desde || "");
  const cache = state.filtroRota.cmpDados;
  if(cache && cache.chave === chave && !forcar && (cache.carregando || cache.linhas || cache.erro)) return cache;
  const conjuntos = _conjuntosDaComparacao();
  if(!conjuntos) return { carregando: true };   // conjuntosPorTema() já pediu o arquivo e redesenha quando chegar
  if(!nuvemConectado()){
    state.filtroRota.cmpDados = { chave, origem: "local", linhas: comparacaoLeituraLocal(conjuntos, desde) };
    return state.filtroRota.cmpDados;
  }
  state.filtroRota.cmpDados = { chave, origem: "nuvem", carregando: true };
  nuvemComparacaoLeitura(conjuntos, desde).then(linhas => {
    state.filtroRota.cmpDados = { chave, origem: "nuvem", linhas: linhas.map(l => ({ recorte: l.recorte, ano: l.ano, faculdade: l.faculdade, grupoId: l.grupo_id,
      leu: !!l.leu, alunos: +l.alunos || 0, temas: +l.temas || 0, respostas: +l.respostas || 0, acertos: +l.acertos || 0, fechados: +l.fechados || 0 })) };
    if(state.route === "painel-turma") render();
  }).catch(e => {
    state.filtroRota.cmpDados = { chave, origem: "nuvem", erro: e && e.status === 404
      ? "O banco ainda não tem a função comparacao_leitura(). Rode o nuvem/esquema.sql de novo no Supabase."
      : (e && e.message) || "Não foi possível carregar a comparação." };
    if(state.route === "painel-turma") render();
  });
  return state.filtroRota.cmpDados;
}

/* ---------------------------- a tela ---------------------------- */
const _pctCmp = (a, n) => n ? Math.round(a / n * 100) : null;
// os dois lados de um grupo (mesmo recorte e valor): { leu, pulou } com a linha ou null
function _ladosDaComparacao(linhas, recorte){
  const porValor = {};
  linhas.filter(l => l.recorte === recorte).forEach(l => {
    const k = recorte === "ano" ? l.ano : recorte === "faculdade" ? l.faculdade : recorte === "turma" ? l.ano + "|" + l.grupoId : "todos";
    const v = porValor[k] = porValor[k] || { chave: k, linha: l, leu: null, pulou: null };
    v[l.leu ? "leu" : "pulou"] = l;
  });
  return Object.values(porValor);
}
function _rotuloDoValor(recorte, l){
  if(recorte === "ano") return l.ano || "(sem ano)";
  if(recorte === "faculdade") return l.faculdade || "(sem faculdade)";
  if(recorte === "turma") return (l.ano || "") + " · " + (nomeDoGrupoPainel(l.grupoId) || "sem turma");
  return "Turma inteira";
}
/* Um gráfico por recorte: na turma inteira, as duas medidas lado a lado (acerto e
   temas fechados); nos recortes, um par de barras (leu × pulou) por valor, para
   comparar os grupos entre si. Barras SVG à mão (graficoBarrasSvg, 04). */
function _graficoDaComparacao(recorte, lados){
  if(recorte === "todos"){
    const g = lados[0] || {};
    const itens = [];
    [["Acerto — leu antes", g.leu, "ac"], ["Acerto — pulou", g.pulou, "ac"], ["Temas fechados — leu antes", g.leu, "fe"], ["Temas fechados — pulou", g.pulou, "fe"]].forEach(([label, l, tipo]) =>
      itens.push({ label, valor: l ? (tipo === "ac" ? _pctCmp(l.acertos, l.respostas) : _pctCmp(l.fechados, l.temas)) : null, n: l ? (tipo === "ac" ? l.respostas : l.temas) : 0 }));
    return graficoBarrasSvg(itens);
  }
  const itens = [];
  lados.sort((a, b) => _rotuloDoValor(recorte, a.linha).localeCompare(_rotuloDoValor(recorte, b.linha), "pt-BR")).forEach(v => {
    const nome = _rotuloDoValor(recorte, v.linha);
    itens.push({ label: nome + " · leu", valor: v.leu ? _pctCmp(v.leu.acertos, v.leu.respostas) : null, n: v.leu ? v.leu.respostas : 0 });
    itens.push({ label: nome + " · pulou", valor: v.pulou ? _pctCmp(v.pulou.acertos, v.pulou.respostas) : null, n: v.pulou ? v.pulou.respostas : 0 });
  });
  return itens.length ? graficoBarrasSvg(itens) : "";
}
function htmlComparacaoLeitura(){
  const f = _filtroComparacao(), d = carregarComparacaoLeitura(false), minimo = CONFIG.comparacaoLeitura.minAlunos;
  const linhas = d.linhas || [];
  const geral = _ladosDaComparacao(linhas, "todos")[0];
  const resumoBarra = d.erro ? escapeHtml(d.erro) : d.carregando ? "carregando…" : geral && geral.leu && geral.pulou
    ? `acerto <strong>${_pctCmp(geral.leu.acertos, geral.leu.respostas)}%</strong> de quem leu antes × <strong>${_pctCmp(geral.pulou.acertos, geral.pulou.respostas)}%</strong> de quem pulou`
    : `ainda sem ${minimo} alunos de cada lado para comparar`;
  const barra = `<div class="card-flat mb-2 flex justify-between items-center gap-1 quebra cmp-leitura-barra">
    <span class="text-sm">${iconeSvg("book")} <strong>Leu o resumo × pulou:</strong> ${resumoBarra}</span>
    <button class="btn btn-ghost btn-sm" onclick="mudarComparacaoLeitura('aberta', ${!f.aberta})">${f.aberta ? "Recolher" : "Ver comparação"}</button></div>`;
  if(!f.aberta) return barra;
  const lados = _ladosDaComparacao(linhas, f.recorte);
  const opcoes = (mapa, atual) => Object.entries(mapa).map(([k, v]) => `<option value="${k}" ${k === atual ? "selected" : ""}>${v}</option>`).join("");
  const tabela = lados.length ? `<table class="table mt-2 text-sm"><thead><tr><th>${COMPARACAO_RECORTES[f.recorte]}</th><th>Lado</th><th>Alunos</th><th>Temas começados</th><th>Acerto no conjunto</th><th>Temas fechados</th></tr></thead><tbody>
    ${lados.flatMap(v => [["leu antes", v.leu], ["pulou", v.pulou]].map(([lado, l]) => `<tr><td>${escapeHtml(_rotuloDoValor(f.recorte, v.linha))}</td><td>${lado}</td>${l
      ? `<td>${l.alunos}</td><td>${l.temas}</td><td>${_pctCmp(l.acertos, l.respostas)}% <span class="muted">(${l.respostas})</span></td><td>${_pctCmp(l.fechados, l.temas)}% <span class="muted">(${l.fechados})</span></td>`
      : `<td colspan="4" class="muted">menos de ${minimo} alunos — não aparece</td>`}</tr>`)).join("")}</tbody></table>` : "";
  return `${barra}<div class="card mb-2 cmp-leitura">
    <div class="card-title">${iconeSvg("chart")} Leu o resumo antes × pulou direto às questões</div>
    <p class="text-xs muted">Cada aluno × tema com 5 ou mais questões do conjunto planejado. <strong>Leu antes</strong> = marcou o resumo como lido até o dia da primeira questão do tema. Acerto = primeira resposta de cada questão; temas fechados = conjunto inteiro feito. Só aparecem grupos com ${minimo} alunos ou mais. É correlação, não causa: quem lê pode ser quem já estuda mais.</p>
    <div class="flex gap-2 mt-1 quebra">
      <label class="text-sm flex items-center gap-1">Recorte <select class="select" aria-label="Recorte da comparação" onchange="mudarComparacaoLeitura('recorte', this.value)">${opcoes(COMPARACAO_RECORTES, f.recorte)}</select></label>
      <label class="text-sm flex items-center gap-1">Período <select class="select" aria-label="Período da comparação" onchange="mudarComparacaoLeitura('periodo', this.value)">${opcoes(COMPARACAO_PERIODOS, f.periodo)}</select></label>
      ${d.origem === "nuvem" ? `<button class="link-btn text-xs" onclick="carregarComparacaoLeitura(true); render()">atualizar</button>` : ""}
    </div>
    ${d.erro ? `<p class="text-sm mt-2">${escapeHtml(d.erro)}</p>` : d.carregando ? `<p class="text-sm muted mt-2">Carregando…</p>`
      : lados.length ? `<div class="mt-2">${_graficoDaComparacao(f.recorte, lados)}</div>${tabela}`
      : `<p class="text-sm muted mt-2">Nenhum grupo com ${minimo} alunos ou mais neste recorte e período.</p>`}
    ${d.origem === "local" ? `<p class="text-xs muted mt-1">Sem a nuvem: conta só as contas deste navegador.</p>` : ""}
  </div>`;
}
