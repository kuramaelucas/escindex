/* codigo/05g-ciclo-por-tema.js — ciclo por tema: ler o resumo → conjunto planejado de questões → resultado → releitura opcional (seção 4-E).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   4-E. CICLO POR TEMA (docs/PROJETO-INTEGRACAO-RESUMOS.md, seções 2 a 4-B)
   ==========================================================================
   Cada tema tem um CONJUNTO PLANEJADO de até 20 questões, gerado fora do
   navegador (npm run conjuntos-por-tema → resumos/conjuntos-por-tema.js) e
   igual para todos: quem construiu do zero e quem reparou falhas são medidos
   pela mesma régua. A ordem importa: as primeiras cobrem as partes do tema
   que mais caem.

   NADA NOVO É GUARDADO. O estado do tema sai do que já existe:
   - leitura = u.resumosLidos (09e, já sobe para a nuvem);
   - progresso = a PRIMEIRA resposta da pessoa a cada questão do conjunto
     (revisão depois não conta: traz de volta o que ela errou e puxaria o
     acerto para baixo por construção — a mesma regra das fases de Formado);
   - por isso "continuar de onde parou" é automático: o graduando que volta a
     pediatria numa segunda passagem recebe as questões do conjunto que ainda
     não fez, nunca as 20 de novo.

   Quem segue o ciclo:
   - antes do 6º ano: sempre, pelos assuntos do bloco atual do calendário;
     a leitura é RECOMENDADA, nunca obrigatória (24/11/2026);
   - 6º ano e Formado(a) em "do zero": mesma regra (6º ano pelo bloco do
     calendário; Formado pela fila da trilha, dados/trilha-formados.js);
   - 6º ano em "reparar falhas por tema": direto às questões, sem leitura;
   - Formado em "reparar e manter": 1º estágio, o conjunto de cada tema da
     trilha como diagnóstico (< 75% recomenda o resumo); 2º estágio, o tema
     fechado com ≥ 75% entra em MANUTENÇÃO — "Não esquecer": poucas questões
     por dia, primeiro as do conjunto pós-resumo ainda não feitas (temas que a
     pessoa leu e não terminou), depois questões novas dos temas mantidos.
   Tema sem resumo: só as questões, e a tela diz por quê (seção 4-B).
   Fechou o tema com menos de 75% de acerto: sugere reler o resumo — sempre
   opcional, nunca trava o tema seguinte. */
// questoesDeManutencao: a meta pequena do "Não esquecer" (seção 7 do projeto: "metas diárias pequenas")
const CICLO_POR_TEMA = { corteDeAcerto: 0.75, questoesDeManutencao: 10 };

/* ---------------------------- os conjuntos (carga sob demanda) ---------------------------- */
// Pede resumos/conjuntos-por-tema.js (e o catálogo) na primeira vez e redesenha quando chegam.
function conjuntosPorTema(){
  const c = window.EscResumos && window.EscResumos.conjuntos;
  if(c) return c;
  _carregarScriptDeResumo("conjuntos-por-tema").then(ok => { if(ok) render(); });
  return null;
}
// a chave (pasta do resumo, ou id do assunto sem resumo) cujo conjunto atende o assunto
function temaDoAssunto(assuntoId){
  const c = conjuntosPorTema();
  if(!c) return null;
  for(const chave in c) if(c[chave].assuntos.includes(assuntoId)) return chave;
  return null;
}
function tituloDoTema(chave){
  const c = conjuntosPorTema(), t = c && c[chave];
  if(!t) return chave;
  return t.semResumo ? nomeAssunto(t.assunto) : tituloDoResumo(chave);
}

/* ---------------------------- estado de um tema ---------------------------- */
function _primeirasRespostas(usuarioId){
  const m = new Map();
  // depois da passagem de ano o conjunto do tema recomeça (05h): conta só o que veio depois
  const inicio = inicioDoAnoLetivo(getUsuario(usuarioId));
  for(const r of db.respostas) if(r.usuarioId === usuarioId && !m.has(r.questaoId) && (!inicio || (r.data || "") >= inicio)) m.set(r.questaoId, r);
  return m;
}
/* { chave, titulo, semResumo, ids (só as que servem agora), feitas, acertos, taxa,
     proximas, concluido, abaixoDoCorte, lidoEm, ultimaData } */
function estadoDoTema(u, chave, primeiras){
  const c = conjuntosPorTema(), t = c && c[chave];
  if(!t) return null;
  primeiras = primeiras || _primeirasRespostas(u.id);
  // questão que saiu do estudo depois de gerado o conjunto (anulada, esperando figura) não conta nem trava
  const ids = t.ids.filter(id => { const q = getQuestao(id); return q && (q.status || "ativa") === "ativa" && !aguardaImagem(q); });
  const feitasR = ids.map(id => primeiras.get(id)).filter(Boolean);
  const acertos = feitasR.filter(r => r.correta).length;
  const concluido = ids.length > 0 && feitasR.length >= ids.length;
  const taxa = feitasR.length ? acertos / feitasR.length : null;
  return {
    chave, titulo: tituloDoTema(chave), semResumo: !!t.semResumo, assunto: t.assunto, ids,
    feitas: feitasR.length, acertos, taxa, concluido,
    proximas: ids.filter(id => !primeiras.has(id)),
    // questões de assunto incorporado ao resumo depois que a pessoa começou: vêm primeiro (lib-conjuntos)
    incorporadas: new Set(t.incorporadas || []),
    novasIncorporadas: feitasR.length ? ids.filter(id => !primeiras.has(id) && (t.incorporadas || []).includes(id)).length : 0,
    abaixoDoCorte: concluido && taxa < CICLO_POR_TEMA.corteDeAcerto,
    // lido antes da passagem de ano: a releitura volta a ser recomendada, e a tela diz quando foi lido
    lidoEm: t.semResumo || resumoLidoNoAnoAnterior(u, chave) ? null : resumoLidoEm(u, chave),
    lidoNoAnoAnterior: t.semResumo ? null : resumoLidoNoAnoAnterior(u, chave),
    ultimaData: feitasR.reduce((m, r) => (r.data > m ? r.data : m), ""),
  };
}

/* ---------------------------- quem segue o ciclo e em que ordem ---------------------------- */
// "graduando" | "zero" | "reparar-tema" | "reparar-manter" | null (fora do ciclo: equipe)
function caminhoDoCiclo(u){
  u = u || usuarioAtual();
  if(!u || !(u.papel === "aluno" || state.modoAluno)) return null;
  const grupo = grupoDoModoDeInicio(u);
  if(!grupo) return "graduando";
  return modoDeInicio(u);
}
/* A leitura é recomendada (botão "Ler o resumo (recomendado)") para quem
   constrói do zero, enquanto não leu. Nunca trava as questões, nem para o
   graduando (decisão de 24/11/2026, seção 7 do PROJETO-INTEGRACAO-RESUMOS):
   travar afastava quem já sabe o tema e só queria praticar. */
function leituraRecomendada(u, e){
  const cam = caminhoDoCiclo(u);
  return !!e && !e.semResumo && !e.lidoEm && (cam === "graduando" || cam === "zero");
}
/* Ordem dos assuntos: o bloco atual do calendário (graduando e 6º ano do zero)
   ou a fila da trilha de Formados (Formado do zero e reparar por tema). */
function _assuntosNaOrdemDoCiclo(u){
  const cam = caminhoDoCiclo(u);
  if(!cam) return [];
  const peloCalendario = cam === "graduando" || (cam === "zero" && grupoDoModoDeInicio(u) === "sexto");
  if(peloCalendario){ const b = getBlocoAtual(u); if(b) return assuntoIdsDoBloco(b); }
  return (typeof SEED_TRILHA_FORMADOS !== "undefined" && SEED_TRILHA_FORMADOS && SEED_TRILHA_FORMADOS.ordem) || [];
}
/* { atual, ultimoConcluido, caminho, peloCalendario } — atual = primeiro tema da ordem
   ainda não concluído; ultimoConcluido = o fechado mais recente (para o resultado). */
function cicloDoAluno(u){
  u = u || usuarioAtual();
  const caminho = caminhoDoCiclo(u);
  if(!caminho || !conjuntosPorTema()) return null;
  const peloCalendario = caminho === "graduando" || (caminho === "zero" && grupoDoModoDeInicio(u) === "sexto");
  const primeiras = _primeirasRespostas(u.id), vistos = new Set();
  let atual = null, ultimoConcluido = null;
  for(const a of _assuntosNaOrdemDoCiclo(u)){
    const chave = temaDoAssunto(a);
    if(!chave || vistos.has(chave)) continue;
    vistos.add(chave);
    const e = estadoDoTema(u, chave, primeiras);
    if(!e || !e.ids.length) continue;
    if(e.concluido){ if(!ultimoConcluido || e.ultimaData > ultimoConcluido.ultimaData) ultimoConcluido = e; }
    else if(!atual) atual = e;
  }
  return { atual, ultimoConcluido, caminho, peloCalendario };
}

/* ---------------------------- questões reservadas ao pós-resumo ----------------------------
   A questão do conjunto planejado de um tema é feita no ciclo (depois do
   resumo), não solta na sessão recomendada: se ela aparecesse antes, o
   conjunto chegava "gasto" e a régua do tema (primeira resposta) media o
   acaso da sessão, não a leitura. Só para quem segue o ciclo; a questão já
   respondida não é reservada (a revisão espaçada traz de volta o que a pessoa
   errou, inclusive do conjunto). Não é proibição: quando as questões fora
   dos conjuntos acabam num trecho da sessão, as do conjunto entram (05c,
   completarComConjuntosDosResumos). */
let _cacheReservadasPosResumo = null;
function questoesReservadasAoPosResumo(u){
  if(!u || !caminhoDoCiclo(u)) return new Set();
  // pede o arquivo sem redesenhar (conjuntosPorTema redesenha): a sessão já
  // está montada, e um render fora de hora refazia a tela da questão no meio do uso
  const c = window.EscResumos && window.EscResumos.conjuntos;
  if(!c){ _carregarScriptDeResumo("conjuntos-por-tema"); return new Set(); }
  const chave = u.id + "|" + _geracaoDb + "|" + db.respostas.length;
  if(_cacheReservadasPosResumo && _cacheReservadasPosResumo.chave === chave) return _cacheReservadasPosResumo.ids;
  const respondidas = _primeirasRespostas(u.id), ids = new Set();
  for(const k in c) for(const id of c[k].ids) if(!respondidas.has(id)) ids.add(id);
  _cacheReservadasPosResumo = { chave, ids };
  return ids;
}
// as reservadas que a sessão pode usar quando as outras acabarem (05c, completarComConjuntosDosResumos)
function questoesReservadasDaSessao(usuarioId){
  const reservadas = questoesReservadasAoPosResumo(getUsuario(usuarioId));
  return reservadas.size ? questoesParaEstudo(usuarioId).filter(q => reservadas.has(q.id)) : [];
}
function questoesDaSessaoRecomendada(usuarioId){
  const reservadas = questoesReservadasAoPosResumo(getUsuario(usuarioId));
  const todas = questoesParaEstudo(usuarioId);
  return reservadas.size ? todas.filter(q => !reservadas.has(q.id)) : todas;
}

/* ---------------------------- "Não esquecer" (manutenção, reparar e manter) ----------------------------
   Nada guardado: o tema entra em manutenção quando o conjunto dele fecha com
   ≥ 75% (mesma régua do resultado). Só para o Formado em "reparar e manter". */
function temasEmManutencao(u, primeiras){
  const c = conjuntosPorTema();
  if(!c || caminhoDoCiclo(u) !== "reparar-manter") return [];
  primeiras = primeiras || _primeirasRespostas(u.id);
  return Object.keys(c).map(k => estadoDoTema(u, k, primeiras)).filter(e => e && e.concluido && !e.abaixoDoCorte);
}
/* As questões da manutenção de hoje, até `n`: primeiro as do conjunto
   pós-resumo que a pessoa ainda não fez (temas lidos e não terminados — a
   leitura já foi investida, falta fixar), depois questões novas (nunca
   respondidas, fora do conjunto) dos temas em manutenção, alternando os temas
   para não virar uma sessão de um assunto só. Cada item diz o porquê. */
function questoesNaoEsquecer(u, n){
  const c = conjuntosPorTema();
  if(!c || caminhoDoCiclo(u) !== "reparar-manter") return [];
  n = n || CICLO_POR_TEMA.questoesDeManutencao;
  const primeiras = _primeirasRespostas(u.id), itens = [], usados = new Set();
  const por = (id, motivo) => { if(itens.length < n && !usados.has(id)){ usados.add(id); itens.push({ questaoId: id, motivo }); } };
  for(const k of Object.keys(c)){
    const e = estadoDoTema(u, k, primeiras);
    if(e && e.lidoEm && !e.concluido) e.proximas.forEach(id => por(id, "Não esquecer: questão pós-resumo de " + e.titulo + " que ainda falta (você leu o resumo em " + formatDataBR(e.lidoEm) + ")"));
  }
  const mantidos = temasEmManutencao(u, primeiras);
  if(itens.length < n && mantidos.length){
    const disponiveis = questoesParaEstudo(u.id);
    const filas = mantidos.map(e => {
      const assuntos = new Set(c[e.chave].assuntos), doConjunto = new Set(c[e.chave].ids);
      return { e, ids: disponiveis.filter(q => assuntos.has(q.assuntoId) && !doConjunto.has(q.id) && !primeiras.has(q.id) && !aguardaImagem(q)).map(q => q.id) };
    }).filter(f => f.ids.length);
    for(let i = 0; itens.length < n && filas.some(f => i < f.ids.length); i++)
      filas.forEach(f => { if(i < f.ids.length) por(f.ids[i], "Não esquecer: " + f.e.titulo + " está em manutenção (" + Math.round(f.e.taxa * 100) + "% no conjunto) — questão nova para manter"); });
  }
  return itens;
}
function iniciarNaoEsquecer(){
  const u = usuarioAtual(), itens = u && questoesNaoEsquecer(u);
  if(!itens || !itens.length){ toast("Nada para manter agora: nenhum tema fechado com 75% ou mais ainda tem questão nova."); return; }
  iniciarSessaoComLista(itens, "pratica");
}
function _htmlNaoEsquecer(u){
  if(caminhoDoCiclo(u) !== "reparar-manter") return "";
  const mantidos = temasEmManutencao(u), hoje = questoesNaoEsquecer(u);
  if(!mantidos.length && !hoje.length) return `<p class="text-xs muted mt-1">Não esquecer: quando um tema fechar com ${Math.round(CICLO_POR_TEMA.corteDeAcerto * 100)}% ou mais, ele entra em manutenção aqui.</p>`;
  return `<div class="card-flat mt-1 flex justify-between items-center gap-1 quebra"><span class="text-sm"><strong>Não esquecer</strong>: ${mantidos.length} ${mantidos.length === 1 ? "tema em manutenção" : "temas em manutenção"}${hoje.length ? ` · ${hoje.length} ${hoje.length === 1 ? "questão" : "questões"} para hoje` : " · nada pendente hoje"}</span>${hoje.length
    ? `<button class="btn btn-secondary btn-sm" onclick="iniciarNaoEsquecer()">Fazer a manutenção</button>` : ""}</div>`;
}

/* ---------------------------- ações ---------------------------- */
function iniciarQuestoesDoTema(chave){
  const u = usuarioAtual(), e = u && estadoDoTema(u, chave);
  if(!e) return;
  if(!e.proximas.length){ toast("Você já fez todas as questões do conjunto deste tema."); return; }
  const total = e.ids.length;
  iniciarSessaoComLista(e.proximas.map(id => ({ questaoId: id,
    motivo: "Conjunto planejado de " + e.titulo + ": questão " + (e.ids.indexOf(id) + 1) + " de " + total + (e.incorporadas.has(id)
      ? " (assunto vizinho incorporado ao resumo: estas vêm primeiro)" : " (escolhidas para cobrir cada parte do tema)") })), "pratica");
}
function lerResumoDoTema(chave){ lerResumoDoAssunto(chave); }

/* ---------------------------- resumo × questões, ao lado da meta ----------------------------
   Uma linha junto da meta diária: qual resumo está indicado agora e quem está
   atrasado em relação a quem. QUESTÕES ATRASADAS = temas cujo resumo já foi
   lido e o conjunto ainda não fechou; RESUMO ATRASADO = o tema da vez ainda
   sem leitura (aí a sugestão é ler antes das questões). */
function situacaoResumoEQuestoes(u){
  const ciclo = cicloDoAluno(u);
  if(!ciclo) return null;
  const primeiras = _primeirasRespostas(u.id), vistos = new Set();
  const lidosAbertos = [];
  for(const a of _assuntosNaOrdemDoCiclo(u)){
    const chave = temaDoAssunto(a);
    if(!chave || vistos.has(chave)) continue;
    vistos.add(chave);
    const e = estadoDoTema(u, chave, primeiras);
    if(e && e.ids.length && e.lidoEm && !e.concluido) lidosAbertos.push(e);
  }
  const atual = ciclo.atual;
  const resumoAtrasado = !!(atual && !atual.semResumo && !atual.lidoEm);
  return { atual, resumoAtrasado, lidosAbertos, faltamQuestoes: lidosAbertos.reduce((n, e) => n + e.proximas.length, 0) };
}
function htmlResumoAoLadoDaMeta(u){
  questoesReservadasAoPosResumo(u);   // já pede os conjuntos (em silêncio): a sessão que sair daqui já os conhece
  if(!CONFIG.integracaoResumos.cicloNoInicio) return "";
  const s = situacaoResumoEQuestoes(u);
  if(!s || !s.atual) return "";
  const e = s.atual, ch = escapeHtml(e.chave);
  let texto, botao;
  if(s.resumoAtrasado){
    texto = `Resumo indicado: <strong>${escapeHtml(e.titulo)}</strong> · <span class="badge badge-amber">resumo atrasado</span> leia-o antes das questões do tema.`;
    botao = `<button class="btn btn-secondary btn-sm" onclick="lerResumoDoTema('${ch}')">${iconeSvg("book")} Ler o resumo</button>`;
  }else if(s.faltamQuestoes){
    const n = s.lidosAbertos.length;
    texto = `Resumo indicado: <strong>${escapeHtml(e.titulo)}</strong>${e.lidoEm ? " (lido)" : ""} · <span class="badge badge-amber">questões atrasadas</span> ${n} ${plural(n, "tema lido espera", "temas lidos esperam")} ${s.faltamQuestoes} ${plural(s.faltamQuestoes, "questão", "questões")} do conjunto.`;
    const alvo = s.lidosAbertos[0];
    botao = `<button class="btn btn-secondary btn-sm" onclick="iniciarQuestoesDoTema(${argJs(alvo.chave)})">Fazer as questões de ${escapeHtml(alvo.titulo)}</button>`;
  }else{
    texto = `Resumo indicado: <strong>${escapeHtml(e.titulo)}</strong>${e.semResumo ? " (sem resumo: direto às questões)" : ""} · resumos e questões em dia.`;
    botao = "";
  }
  return `<div class="text-sm mt-1 flex gap-1 items-center quebra">${iconeSvg("book")} <span>${texto}</span>${botao}</div>`;
}

/* ---------------------------- prática extra (acima das 20) ----------------------------
   O conjunto de 20 é igual para todos os perfis e não muda (é a régua). O que
   passa dele é PRÁTICA EXTRA: questões do tema fora do conjunto e nunca
   respondidas, na proporção da origem pelo perfil — consolidação (Teste de
   Progresso, autorais) × provas de residência, a mesma de fracaoConsolidacao
   (05a), que a pessoa já vê explicada nas sessões. Dentro de cada lado,
   primeiro os assuntos do tema em que ela mais erra, depois as provas mais
   recentes. */
const PRATICA_EXTRA_TAMANHO = 10;
function montarPraticaExtra(u, chave, n){
  const c = conjuntosPorTema(), t = c && c[chave];
  if(!t) return { itens: [], disponiveis: 0 };
  n = n || PRATICA_EXTRA_TAMANHO;
  const primeiras = _primeirasRespostas(u.id), doConjunto = new Set(t.ids), assuntos = new Set(t.assuntos);
  const pool = questoesParaEstudo(u.id).filter(q => assuntos.has(q.assuntoId) && !doConjunto.has(q.id) && !primeiras.has(q.id) && !ehDissertativa(q) && !aguardaImagem(q));
  const erro = {};
  primeiras.forEach(r => { if(r.assuntoId && assuntos.has(r.assuntoId)){ const e = erro[r.assuntoId] = erro[r.assuntoId] || [0, 0]; e[0]++; if(!r.correta) e[1]++; } });
  const taxa = a => erro[a] ? erro[a][1] / erro[a][0] : 0;
  const ordenar = (p, k) => p.slice().sort((a, b) => taxa(b.assuntoId) - taxa(a.assuntoId) || (Number(b.ano) || 0) - (Number(a.ano) || 0) || String(a.id).localeCompare(String(b.id))).slice(0, k);
  const escolhidas = selecionarComProgressao(pool, Math.min(n, pool.length), u, ordenar);
  const origem = textoProgressao(u);
  return { disponiveis: pool.length, itens: escolhidas.map(q => ({ questaoId: q.id,
    motivo: "Prática extra de " + tituloDoTema(chave) + ": além das " + t.ids.length + " do conjunto · " + (ehConsolidacao(q) ? "consolidação" : "prova de residência") + " (no seu perfil: " + origem + ")" })) };
}
function iniciarPraticaExtra(chave){
  const u = usuarioAtual(), r = u && montarPraticaExtra(u, chave);
  if(!r || !r.itens.length){ toast("Não sobrou questão nova deste tema fora do conjunto: você já respondeu todas."); return; }
  iniciarSessaoComLista(r.itens, "pratica");
}

/* ---------------------------- o cartão do Início ---------------------------- */
function _htmlResultadoDoTema(e){
  if(!e) return "";
  const pctTxt = Math.round(e.taxa * 100) + "%";
  if(!e.abaixoDoCorte) return `<p class="text-sm mt-1">${iconeSvg("check")} Último tema fechado: <strong>${escapeHtml(e.titulo)}</strong>, ${pctTxt} de acerto (${e.acertos} de ${e.feitas}). <button class="link-btn" onclick="iniciarPraticaExtra(${argJs(e.chave)})">Prática extra deste tema</button></p>`;
  /* releu depois de fechar? então a sugestão já foi atendida. Estrito (>): a marca de lido guarda só
     o dia, e quem leu ANTES das questões no mesmo dia em que fechou o tema ainda deve ver a sugestão. */
  if(e.lidoEm && e.lidoEm > e.ultimaData) return "";
  return `<div class="card-flat mt-1"><p class="text-sm"><strong>${escapeHtml(e.titulo)}</strong>: ${pctTxt} de acerto (${e.acertos} de ${e.feitas}), abaixo de ${Math.round(CICLO_POR_TEMA.corteDeAcerto * 100)}%.
    ${e.semResumo ? "Este assunto ainda não tem resumo: vale revisar os erros dele." : "Recomendamos reler o resumo — ele abre marcado nos trechos em que você errou. É opcional: o próximo tema já está liberado."}</p>
    <div class="flex gap-1 mt-1 quebra">${e.semResumo
      ? `<button class="btn btn-secondary btn-sm" onclick="navigate('revisao')">Revisar os erros</button>`
      : `<button class="btn btn-secondary btn-sm" onclick="lerResumoDoTema(${argJs(e.chave)})">${iconeSvg("book")} Reler o resumo</button>`}</div></div>`;
}
function htmlCartaoDoCicloPorTema(u){
  if(!CONFIG.integracaoResumos.cicloNoInicio) return "";
  const ciclo = cicloDoAluno(u);
  if(!ciclo) return "";
  const e = ciclo.atual, cam = ciclo.caminho;
  const porque = cam === "graduando" ? "Você constrói o conhecimento do zero pelo calendário: em cada tema do bloco, recomendamos ler o resumo antes das questões — se já domina o tema, pode pular direto para elas."
    : cam === "zero" ? "Você escolheu construir do zero: recomendamos ler o resumo do tema antes das questões, mas pode pular direto para elas."
    : cam === "reparar-manter" ? "Você escolheu reparar e manter: 20 questões por tema como diagnóstico (abaixo de 75%, o resumo é recomendado); tema com 75% ou mais entra em \"Não esquecer\", com poucas questões por dia."
    : "Você escolheu reparar falhas por tema: direto às questões; abaixo de 75% no tema, o resumo é sugerido.";
  let corpo;
  if(!e) corpo = `<p class="text-sm mt-1">Todos os temas ${ciclo.peloCalendario ? "deste bloco" : "da sua trilha"} com conjunto planejado estão fechados. A sessão recomendada segue com revisão e questões novas.</p>`;
  else {
    const recomendada = leituraRecomendada(u, e);
    const passo1 = e.semResumo ? `<li class="text-sm muted">Este assunto ainda não tem resumo: o tema vai direto às questões.</li>`
      : `<li class="text-sm">${e.lidoEm ? `${iconeSvg("check")} Resumo lido em ${formatDataBR(e.lidoEm)}` : e.lidoNoAnoAnterior ? `<strong>Reler o resumo</strong> — você o leu em ${formatDataBR(e.lidoNoAnoAnterior)}, no ano anterior; o tema recomeça neste ano` : recomendada ? "<strong>Ler o resumo</strong> (recomendado antes das questões)" : "Resumo (opcional neste caminho)"}</li>`;
    const passo2 = `<li class="text-sm">${e.feitas ? `Questões: <strong>${e.feitas} de ${e.ids.length}</strong>${e.feitas ? ` · ${Math.round(e.taxa * 100)}% de acerto até aqui` : ""}` : `<strong>${e.ids.length} questões</strong> escolhidas para cobrir cada parte do tema`}</li>`;
    corpo = `<div class="text-sm mt-1">Tema agora: <strong>${escapeHtml(e.titulo)}</strong></div>
      <ol class="mt-1">${passo1}${passo2}</ol>
      <div class="flex gap-1 mt-1 quebra">
        ${e.semResumo ? "" : `<button class="btn btn-secondary btn-sm" onclick="lerResumoDoTema(${argJs(e.chave)})">${iconeSvg("book")} ${e.lidoEm || e.lidoNoAnoAnterior ? "Reler o resumo" : recomendada ? "Ler o resumo (recomendado)" : "Ler o resumo"}</button>`}
        ${recomendada
          ? `<button class="link-btn text-sm" onclick="iniciarQuestoesDoTema(${argJs(e.chave)})">Pular para as questões</button>`
          : `<button class="btn btn-secondary btn-sm" onclick="iniciarQuestoesDoTema(${argJs(e.chave)})">${e.feitas ? "Continuar as questões" : "Fazer as questões"}</button>`}
      </div>`;
  }
  // botões secundários: o Início tem uma só ação principal ("Começar agora"), regra do visual
  return `<div class="card mt-2">
    <div class="card-title">${iconeSvg("book")} Seu tema</div>
    ${explicacaoRecolhida("Por que este tema?", `<p class="text-sm muted">${porque} As questões contam para a sua meta normalmente.</p>`)}
    ${corpo}
    ${_htmlResultadoDoTema(ciclo.ultimoConcluido)}
    ${_htmlNaoEsquecer(u)}
  </div>`;
}

/* ---------------------------- pós-leitura (no fim do resumo) ----------------------------
   A parte do ciclo que já está no ar (CONFIG.integracaoResumos.posLeitura): marcou o resumo como
   lido, o conjunto planejado do tema aparece logo abaixo. Mesma régua do ciclo — primeira resposta,
   continua de onde parou, < 75% sugere reler — e nada trava. */
function htmlPosLeituraDoResumo(u, resumoId){
  if(!CONFIG.integracaoResumos.posLeitura || !u || !resumoLidoEm(u, resumoId)) return "";
  if(!conjuntosPorTema()) return "";
  const e = estadoDoTema(u, resumoId);
  if(!e || !e.ids.length) return "";
  const pctTxt = e.taxa === null ? "" : Math.round(e.taxa * 100) + "%";
  let linha, botao = "";
  if(!e.feitas) { linha = `Agora, <strong>${e.ids.length} questões pós-leitura</strong>, escolhidas para cobrir cada parte deste tema.`; botao = "Fazer as questões pós-leitura"; }
  else if(!e.concluido) { linha = `Questões pós-leitura: <strong>${e.feitas} de ${e.ids.length}</strong> · ${pctTxt} de acerto até aqui. Você continua das que ainda não fez.` + (e.novasIncorporadas
    ? ` O resumo passou a cobrir um assunto vizinho: ${e.novasIncorporadas === 1 ? "a questão nova vem" : `as <strong>${e.novasIncorporadas} questões novas</strong> vêm`} primeiro.` : ""); botao = "Continuar as questões"; }
  else linha = `Questões pós-leitura feitas: <strong>${pctTxt}</strong> de acerto (${e.acertos} de ${e.feitas}).` + (e.abaixoDoCorte
    ? ` Abaixo de ${Math.round(CICLO_POR_TEMA.corteDeAcerto * 100)}%: vale reler os trechos marcados acima — opcional.` : "");
  // fechado o conjunto, a prática extra (acima das 20) — só se ainda há questão nova do tema
  const extra = e.concluido && montarPraticaExtra(u, resumoId).disponiveis > 0;
  return `<div class="resumo-pos-leitura card-flat mt-1 flex justify-between items-center gap-1 quebra"><span class="text-sm">${linha}</span>${botao
    ? `<button class="btn btn-primary btn-sm" onclick="iniciarQuestoesDoTema(${argJs(resumoId)})">${botao}</button>`
    : extra ? `<button class="btn btn-secondary btn-sm" title="Questões do tema fora do conjunto, na proporção de origem do seu perfil" onclick="iniciarPraticaExtra(${argJs(resumoId)})">Prática extra</button>` : ""}</div>`;
}

/* ---------------------------- o cronograma na tela de Resumos ----------------------------
   Os resumos entraram no cronograma (08/12/2026, saíram do Beta): a lista diz quais temas
   já passaram, qual é o de agora e quais vêm a seguir. Quem segue o calendário da
   faculdade vê pelos blocos (passados · atual · próximo); quem segue a trilha de Formados
   (ou estuda sem calendário), pela ordem da trilha: tema com o conjunto fechado = passou,
   o primeiro aberto = agora, os seguintes = próximos. Só lê; nada novo é guardado. */
const CRONOGRAMA_DOS_RESUMOS = { proximosDaTrilha: 4 };
function _resumosDosAssuntos(assuntoIds, cat){
  const set = new Set(assuntoIds), vistos = new Set(), out = [];
  for(const r of cat){
    const dele = [r.assunto].concat(r.assuntos || []);
    if(dele.some(a => set.has(a)) && !vistos.has(r.id)){ vistos.add(r.id); out.push(r.id); }
  }
  return out;
}
/* { como: "calendario"|"trilha", passados:[ids], atual:[ids], proximos:[ids], nomeAtual, nomeProximo } ou null */
function cronogramaDosResumos(u){
  u = u || usuarioAtual();
  const cat = catalogoDeResumos();
  if(!u || !cat) return null;
  const bloco = getBlocoAtual(u);
  const blocos = bloco ? blocosDoGrupo(getGrupoDoUsuario(u), u) : [];
  if(bloco && blocos.length){
    const atual = _resumosDosAssuntos(assuntoIdsDoBloco(bloco), cat);
    const prox = getProximoBloco(bloco, blocos);
    const proximos = prox ? _resumosDosAssuntos(assuntoIdsDoBloco(prox), cat).filter(id => !atual.includes(id)) : [];
    const ja = new Set(atual.concat(proximos));
    const passados = _resumosDosAssuntos(getBlocosPassados(bloco, blocos).flatMap(assuntoIdsDoBloco), cat).filter(id => !ja.has(id));
    return { como: "calendario", passados, atual, proximos, nomeAtual: bloco.nome, nomeProximo: prox ? prox.nome : null };
  }
  const ordem = (typeof SEED_TRILHA_FORMADOS !== "undefined" && SEED_TRILHA_FORMADOS && SEED_TRILHA_FORMADOS.ordem) || [];
  if(!ordem.length || !conjuntosPorTema()) return null;
  const primeiras = _primeirasRespostas(u.id), vistos = new Set(), passados = [], atual = [], proximos = [];
  const temResumo = new Set(cat.map(r => r.id));
  for(const a of ordem){
    const chave = temaDoAssunto(a);
    if(!chave || vistos.has(chave) || !temResumo.has(chave)) continue;
    vistos.add(chave);
    const e = estadoDoTema(u, chave, primeiras);
    if(!e || !e.ids.length) continue;
    if(e.concluido) passados.push(chave);
    else if(!atual.length) atual.push(chave);
    else if(proximos.length < CRONOGRAMA_DOS_RESUMOS.proximosDaTrilha) proximos.push(chave);
  }
  return { como: "trilha", passados, atual, proximos, nomeAtual: null, nomeProximo: null };
}
// a etiqueta de um resumo na lista: "já passou" · "agora" · "próximo" (ou "")
function etapaDoResumoNoCronograma(crono, id){
  if(!crono) return "";
  if(crono.atual.includes(id)) return "agora";
  if(crono.proximos.includes(id)) return "proximo";
  if(crono.passados.includes(id)) return "passou";
  return "";
}

/* Pular direto para as questões, sem ler: o conjunto planejado do tema (continua de onde
   parou); fechado ou sem conjunto, as questões ainda não feitas dos assuntos do resumo. */
function pularParaAsQuestoesDoResumo(id){
  const u = usuarioAtual(); if(!u) return;
  const e = conjuntosPorTema() ? estadoDoTema(u, id) : null;
  if(e && e.proximas.length){ iniciarQuestoesDoTema(id); return; }
  const r = (catalogoDeResumos() || []).find(x => x.id === id);
  const assuntos = new Set(r ? [r.assunto].concat(r.assuntos || []) : []);
  const feitas = new Set(db.respostas.filter(x => x.usuarioId === u.id).map(x => x.questaoId));
  const lista = questoesParaEstudo(u.id).filter(q => assuntos.has(q.assuntoId) && !ehDissertativa(q));
  const novas = lista.filter(q => !feitas.has(q.id));
  const escolha = (novas.length ? novas : lista).slice(0, 20);
  if(!escolha.length){ toast("Não há questões disponíveis deste tema agora.", "err"); return; }
  iniciarSessaoComLista(escolha.map(q => ({ questaoId: q.id, motivo: "Questões do tema " + (r ? r.titulo : "") + (novas.length ? " que você ainda não fez" : " (você já fez todas: revisão)") })), "pratica");
}
