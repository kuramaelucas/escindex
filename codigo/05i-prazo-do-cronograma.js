/* codigo/05i-prazo-do-cronograma.js — fase 3 do ciclo por tema (seção 4-G): cada tema com prazo, meta sugerida pelo prazo (piso 8 / teto 20), "Pôr em dia" e o tema da semana na sessão recomendada.
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   4-G. PRAZO DO CRONOGRAMA (docs/PROJETO-INTEGRACAO-RESUMOS.md, seção 5 e etapa 6)
   ==========================================================================
   Nada novo é guardado sobre o andamento: o prazo de cada tema, o atraso e a
   meta sugerida saem do calendário, da trilha e das respostas, a cada abertura
   (guardar exigiria migração, coluna na nuvem e risco de divergir).

   - PRAZO DE CADA TEMA. Pelo calendário (graduando, 6º ano do zero): o fim do
     bloco em que o tema cai. Pela trilha (Formado, 6º ano reparando): os temas
     da fila repartidos por igual entre o começo e a data-alvo — 15/09 do ano
     da prova (reta final: depois disso, só revisão e simulados), ou a data que
     a pessoa escolheu. O começo é a primeira resposta a uma questão de
     conjunto; sem nenhuma, hoje — quem chega agora não nasce atrasado.
   - ESTADO. Conjunto fechado = feito; prazo vencido e aberto = atrasado (vai
     para "Pôr em dia"); o primeiro aberto no prazo (ou todos do bloco atual) =
     agora; o resto = próximo. Tema de bloco que terminou antes de a pessoa
     começar = anterior (passou no calendário, mas não é cobrado como atraso).
   - O CRONOGRAMA NÃO ANDA PARA TRÁS: atrasado nunca empurra o tema da semana;
     ele espera em "Pôr em dia" e é feito quando a pessoa quiser.
   - META SUGERIDA. A taxa que cumpre todos os prazos (para cada prazo, as
     questões que faltam até ele ÷ as semanas até ele, mais 25% de revisão; vale
     a maior). Se a meta da pessoa não cabe, a tela mostra quantas questões por
     tema cabem: piso de 8 (as 8 primeiras do conjunto, que cobrem as seções de
     maior peso), o resto aos temas que mais caem, até 20. A pessoa escolhe
     "Usar a sugestão" ou manter a meta: nada muda sozinho. */

const PRAZO_DO_CRONOGRAMA = { mes: 9, dia: 15, piso: 8, teto: 20, fracaoRevisao: 0.25, fracaoDoTemaNaSessao: 0.5 };

/* ---------------------------- a data-alvo ----------------------------
   { data, escolhida, retaFinal } ou null (graduando sem prova-alvo: o prazo é o do bloco). */
function dataAlvoDoCronograma(u){
  const hoje = hojeISO();
  if(u && dataISOValida(u.dataAlvoCronograma) && u.dataAlvoCronograma >= hoje) return { data: u.dataAlvoCronograma, escolhida: true, retaFinal: false };
  const prova = provaAlvoDoUsuario(u);
  if(!prova) return null;
  const p = x => String(x).padStart(2, "0");
  let data = prova.data.slice(0, 4) + "-" + p(PRAZO_DO_CRONOGRAMA.mes) + "-" + p(PRAZO_DO_CRONOGRAMA.dia);
  if(data > prova.data) data = prova.data;   // prova antes de setembro: o prazo é a própria prova
  return { data, escolhida: false, retaFinal: data < hoje };
}
function abrirDataAlvoDoCronograma(){
  const u = usuarioAtual(), a = dataAlvoDoCronograma(u);
  abrirModalTitulado("Até quando fechar os temas", `
    <p class="text-sm muted">Recomendamos <strong>15/09</strong> do ano da prova: depois disso, só revisão e simulados. Se a sua reta final começa em outra data, escolha aqui — o prazo de cada tema e a meta sugerida se refazem.</p>
    <div class="field mt-2"><label class="label" for="dataAlvoCronograma">Data</label><input class="input" type="date" id="dataAlvoCronograma" min="${hojeISO()}" value="${a ? a.data : ""}" style="max-width:12rem"></div>
    <div class="flex gap-1 mt-2 quebra"><button class="btn btn-primary" onclick="salvarDataAlvoDoCronograma(document.getElementById('dataAlvoCronograma').value)">Salvar</button>
      ${u.dataAlvoCronograma ? `<button class="btn btn-ghost" onclick="salvarDataAlvoDoCronograma('')">Voltar ao recomendado</button>` : ""}</div>`);
}
function salvarDataAlvoDoCronograma(v){
  const u = usuarioAtual(); if(!u) return;
  if(v && !(dataISOValida(v) && v >= hojeISO())){ toast("Escolha uma data a partir de hoje.", "err"); return; }
  if(v) u.dataAlvoCronograma = v; else delete u.dataAlvoCronograma;
  u.dataAlvoCronogramaEm = new Date().toISOString();   // a escolha mais recente vale nos outros aparelhos (03a)
  saveState(); fecharModal(); render();
  toast(v ? "Data salva: o cronograma se refez até " + formatDataBR(v) + "." : "Voltou ao recomendado (15/09).");
}

/* ---------------------------- o cronograma de temas ---------------------------- */
// a ordem dos temas (chaves de conjunto) de uma lista de assuntos, sem repetir
function _temasDosAssuntos(assuntoIds, vistos){
  const out = [];
  for(const a of assuntoIds){ const k = temaDoAssunto(a); if(k && !vistos.has(k)){ vistos.add(k); out.push(k); } }
  return out;
}
// quando a pessoa começou o ciclo: a primeira resposta a uma questão de conjunto (no ano letivo)
function _inicioDoCiclo(u, primeiras){
  const c = conjuntosPorTema(); let ini = "";
  if(c) for(const k in c) for(const id of c[k].ids){ const r = primeiras.get(id); if(r && r.data && (!ini || r.data < ini)) ini = r.data; }
  return ini || hojeISO();
}
/* { como: "calendario"|"trilha", itens: [{ chave, e, prazo, bloco, estado }], alvo, retaFinal, inicio } ou null.
   Cache por geração do banco: o Início e a tela de Resumos pedem várias vezes por desenho. */
let _cacheCronogramaDeTemas = null;
function cronogramaDeTemas(u){
  u = u || usuarioAtual();
  const cam = caminhoDoCiclo(u);
  if(!cam || !conjuntosPorTema()) return null;
  // o título de cada tema vem do catálogo de resumos, que chega depois: sem ele na chave, o "Pôr em dia" ficava com o id cru
  const comCatalogo = window.EscResumos && window.EscResumos.catalogo ? 1 : 0;
  const chaveCache = u.id + "|" + _geracaoDb + "|" + db.respostas.length + "|" + hojeISO() + "|" + (u.dataAlvoCronograma || "") + "|" + comCatalogo;
  if(_cacheCronogramaDeTemas && _cacheCronogramaDeTemas.chave === chaveCache) return _cacheCronogramaDeTemas.valor;
  const valor = _montarCronogramaDeTemas(u, cam);
  _cacheCronogramaDeTemas = { chave: chaveCache, valor };
  return valor;
}
function _montarCronogramaDeTemas(u, cam){
  const hoje = hojeISO(), primeiras = _primeirasRespostas(u.id), vistos = new Set();
  const inicio = _inicioDoCiclo(u, primeiras);
  const peloCalendario = cam === "graduando" || (cam === "zero" && grupoDoModoDeInicio(u) === "sexto");
  const brutos = [];   // { chave, prazo, bloco, atual }
  let alvo = null, retaFinal = false, como;
  const bloco = peloCalendario ? getBlocoAtual(u) : null;
  if(bloco){
    como = "calendario";
    const blocos = blocosDoGrupo(getGrupoDoUsuario(u), u).slice().sort((a, b) => a.ordem - b.ordem);
    for(const b of blocos) _temasDosAssuntos(assuntoIdsDoBloco(b), vistos).forEach(chave => brutos.push({ chave, prazo: b.dataFim, bloco: b, atual: b.ordem === bloco.ordem, antes: b.dataFim < inicio }));
    alvo = blocos.length ? blocos[blocos.length - 1].dataFim : null;
  }else{
    como = "trilha";
    const a = dataAlvoDoCronograma(u);
    const ordem = (typeof SEED_TRILHA_FORMADOS !== "undefined" && SEED_TRILHA_FORMADOS && SEED_TRILHA_FORMADOS.ordem) || [];
    if(!a || !ordem.length) return null;
    alvo = a.data; retaFinal = a.retaFinal;
    const chaves = _temasDosAssuntos(ordem, vistos).filter(k => { const e = estadoDoTema(u, k, primeiras); return e && e.ids.length; });
    const dias = Math.max(1, diasEntre(inicio, alvo));
    chaves.forEach((chave, k) => brutos.push({ chave, prazo: somarDias(inicio, Math.ceil((k + 1) * dias / chaves.length)), bloco: null, atual: false, antes: false }));
  }
  const itens = [];
  let temAgora = false;
  for(const b of brutos){
    const e = estadoDoTema(u, b.chave, primeiras);
    if(!e || !e.ids.length) continue;
    let estado;
    if(e.concluido) estado = "feito";
    else if(b.antes) estado = "anterior";
    else if(b.prazo < hoje) estado = "atrasado";
    else if(como === "calendario" ? b.atual : !temAgora && !retaFinal) { estado = "agora"; temAgora = true; }
    else estado = "proximo";
    itens.push({ chave: b.chave, e, prazo: b.prazo, bloco: b.bloco, estado });
  }
  return { como, itens, alvo, retaFinal, inicio };
}
function temasAtrasados(u){ const c = cronogramaDeTemas(u); return c ? c.itens.filter(it => it.estado === "atrasado") : []; }

/* ---------------------------- a meta sugerida pelo prazo ---------------------------- */
// quanto o tema cai nas provas reais do banco: decide quem fica com mais questões quando a meta não cabe
let _cacheDemandaDosTemas = null;
function demandaDoTema(chave){
  const c = conjuntosPorTema(), t = c && c[chave];
  if(!t) return 0;
  if(!_cacheDemandaDosTemas || _cacheDemandaDosTemas.geracao !== _geracaoDb){
    const porAssunto = {};
    questoesAtivas().forEach(q => { if(q.real) porAssunto[q.assuntoId] = (porAssunto[q.assuntoId] || 0) + 1; });
    _cacheDemandaDosTemas = { geracao: _geracaoDb, porAssunto };
  }
  return t.assuntos.reduce((s, a) => s + (_cacheDemandaDosTemas.porAssunto[a] || 0), 0);
}
function metaSemanalAtual(u){ return u.metaQuestoesSemana || metaSemanalSugerida(u); }
/* { sugeridaSemana, atualSemana, cabe, novas, temas, cotas: {chave: n}, media, ate } ou null */
function metaPeloPrazo(u){
  const crono = cronogramaDeTemas(u);
  if(!crono || crono.retaFinal) return null;
  const hoje = hojeISO(), fr = PRAZO_DO_CRONOGRAMA.fracaoRevisao;
  const pendentes = crono.itens.filter(it => it.estado === "agora" || it.estado === "proximo").sort((a, b) => a.prazo.localeCompare(b.prazo));
  if(!pendentes.length) return null;
  let acumulado = 0, taxa = 0;
  pendentes.forEach(it => {
    acumulado += it.e.proximas.length;
    const semanas = Math.max(1, diasEntre(hoje, it.prazo) / 7);
    taxa = Math.max(taxa, acumulado * (1 + fr) / semanas);
  });
  const sugeridaSemana = Math.ceil(taxa), atualSemana = metaSemanalAtual(u);
  const ate = pendentes[pendentes.length - 1].prazo;
  const cotas = {};
  pendentes.forEach(it => { cotas[it.chave] = it.e.ids.length; });
  const cabe = atualSemana >= sugeridaSemana;
  if(!cabe){
    // o que cabe de questão nova até o último prazo, e a repartição piso → demanda → teto
    const semanas = Math.max(1, diasEntre(hoje, ate) / 7);
    let orcamento = Math.floor(atualSemana / (1 + fr) * semanas);
    const falta = it => Math.max(0, cotas[it.chave] - it.e.feitas);
    pendentes.forEach(it => { cotas[it.chave] = Math.min(it.e.ids.length, Math.max(PRAZO_DO_CRONOGRAMA.piso, it.e.feitas)); orcamento -= falta(it); });
    pendentes.slice().sort((a, b) => demandaDoTema(b.chave) - demandaDoTema(a.chave)).forEach(it => {
      if(orcamento <= 0) return;
      const teto = Math.min(PRAZO_DO_CRONOGRAMA.teto, it.e.ids.length), mais = Math.min(orcamento, teto - cotas[it.chave]);
      if(mais > 0){ cotas[it.chave] += mais; orcamento -= mais; }
    });
  }
  const valores = Object.values(cotas);
  return { sugeridaSemana, atualSemana, cabe, temas: pendentes.length, novas: pendentes.reduce((s, it) => s + it.e.proximas.length, 0),
    cotas, media: Math.round(valores.reduce((s, n) => s + n, 0) / valores.length), ate, como: crono.como };
}
function usarMetaPeloPrazo(){
  const u = usuarioAtual(), m = u && metaPeloPrazo(u);
  if(!m) return;
  u.metaQuestoesSemana = m.sugeridaSemana;
  saveState(); render();
  toast("Meta semanal ajustada para " + m.sugeridaSemana + " questões: cabem as 20 de cada tema até " + formatDataBR(m.ate) + ".");
}
// "Manter minha meta" vale até a sugestão mudar (outro número): não insiste a cada desenho
function manterMinhaMetaDoPrazo(sugerida){ state.metaDoPrazoDispensada = sugerida; render(); }

/* ---------------------------- o tema da semana na sessão recomendada ----------------------------
   A sessão recomendada passa a trazer, primeiro, as questões do conjunto do tema
   de agora (até metade dela), até a cota do tema. Só quando a leitura não é a
   recomendação pendente: tema com resumo ainda não lido por quem constrói do
   zero fica no botão "Ler o resumo" do cartão — o conjunto chega intacto à leitura. */
function questoesDoTemaDaSemana(u, n){
  if(!CONFIG.integracaoResumos.cicloNoInicio || n <= 0) return [];
  const crono = cronogramaDeTemas(u);
  if(!crono || crono.retaFinal) return [];
  const meta = metaPeloPrazo(u), itens = [];
  for(const it of crono.itens){
    if(it.estado !== "agora" || itens.length >= n) continue;
    if(leituraRecomendada(u, it.e)) continue;
    const cota = meta && meta.cotas[it.chave] != null ? meta.cotas[it.chave] : it.e.ids.length;
    const ainda = Math.max(0, cota - it.e.feitas);
    // na ordem do conjunto: as primeiras cobrem as seções de maior peso
    it.e.ids.filter(id => it.e.proximas.includes(id)).slice(0, Math.min(ainda, n - itens.length)).forEach(id => itens.push({ questaoId: id, origem: "tema_da_semana",
      motivo: "Tema " + (crono.como === "calendario" ? "do bloco" : "da semana") + ": " + it.e.titulo + " — questão " + (it.e.ids.indexOf(id) + 1) + " de " + cota + " (prazo " + formatDataBR(it.prazo) + ")" }));
  }
  return itens;
}
function sessaoComTemaDaSemana(usuarioId, tamanho, montarResto){
  const u = getUsuario(usuarioId);
  const doTema = questoesDoTemaDaSemana(u, Math.ceil(tamanho * PRAZO_DO_CRONOGRAMA.fracaoDoTemaNaSessao));
  if(!doTema.length) return montarResto(tamanho);
  const usados = new Set(doTema.map(it => it.questaoId));
  const resto = montarResto(tamanho).filter(it => !usados.has(it.questaoId)).slice(0, Math.max(0, tamanho - doTema.length));
  return [...doTema, ...resto];
}

/* ---------------------------- os cartões do Início ---------------------------- */
/* Duas datas no mesmo Início parecem contradição: o fim dos temas (15/09) e a prova-alvo (01/12). */
function _fraseDaProvaNaRetaFinal(u, a){
  const prova = typeof provaAlvoDoUsuario === "function" ? provaAlvoDoUsuario(u) : null;
  if(!prova || prova.data <= a.data) return "";
  return `<p class="text-xs muted mt-1">${formatDataBR(a.data)} é o fim dos temas; a prova-alvo é em ${formatDataBR(prova.data)} (${escapeHtml(tempoParaProvaAlvo(prova.dias))}). Do fim dos temas até a prova ficam só a revisão e os simulados.</p>`;
}
function htmlCartaoDoPrazo(u){
  if(!CONFIG.integracaoResumos.cicloNoInicio) return "";
  const crono = cronogramaDeTemas(u);
  if(!crono) return "";
  const a = crono.como === "trilha" ? dataAlvoDoCronograma(u) : null;
  const mudar = crono.como === "trilha" ? ` <button class="link-btn" onclick="abrirDataAlvoDoCronograma()">mudar a data</button>` : "";
  if(crono.retaFinal) return `<div class="card mt-2"><div class="card-title">${iconeSvg("calendar")} Reta final</div>
    <p class="text-sm">Passou de ${formatDataBR(a.data)}, a data até a qual os temas eram distribuídos: sem tema novo — agora é revisão, erros e simulados.${mudar}</p>${_fraseDaProvaNaRetaFinal(u, a)}${htmlPorEmDia(u)}</div>`;
  const m = metaPeloPrazo(u);
  let corpo = "";
  if(m){
    const ate = crono.como === "calendario" ? "até o fim dos blocos (" + formatDataBR(m.ate) + ")" : "até " + formatDataBR(m.ate) + (a && !a.escolhida ? " (reta final recomendada)" : "");
    corpo = `<p class="text-sm">${m.temas} ${plural(m.temas, "tema", "temas")} pela frente ${ate}: ${m.novas} ${plural(m.novas, "questão nova", "questões novas")} dos conjuntos, mais a revisão. Ritmo que cumpre todos os prazos: <strong>${m.sugeridaSemana} por semana</strong> (≈ ${Math.ceil(m.sugeridaSemana / DIAS_DE_ESTUDO_NA_META_SEMANAL)} por dia em ${DIAS_DE_ESTUDO_NA_META_SEMANAL} dias). Sua meta: ${m.atualSemana} por semana.${mudar}</p>`;
    if(m.cabe) corpo += `<p class="text-xs muted mt-1">${iconeSvg("check")} Sua meta cobre o cronograma: as ${PRAZO_DO_CRONOGRAMA.teto} questões de cada tema cabem.</p>`;
    else if(state.metaDoPrazoDispensada !== m.sugeridaSemana) corpo += `<div class="card-flat mt-1"><p class="text-sm">Com ${m.atualSemana} por semana cabem, em média, <strong>${m.media} questões por tema</strong>: os temas que mais caem nas provas ficam com até ${PRAZO_DO_CRONOGRAMA.teto}; os demais com ${PRAZO_DO_CRONOGRAMA.piso} (as ${PRAZO_DO_CRONOGRAMA.piso} primeiras do conjunto já cobrem as partes de maior peso). Para fazer as ${PRAZO_DO_CRONOGRAMA.teto} em todos, a meta seria ${m.sugeridaSemana} por semana.</p>
      <div class="flex gap-1 mt-1 quebra"><button class="btn btn-primary btn-sm" onclick="usarMetaPeloPrazo()">Usar a sugestão (${m.sugeridaSemana}/semana)</button><button class="btn btn-ghost btn-sm" onclick="manterMinhaMetaDoPrazo(${m.sugeridaSemana})">Manter minha meta</button></div></div>`;
    else corpo += `<p class="text-xs muted mt-1">Mantendo a sua meta: em média ${m.media} questões por tema (piso ${PRAZO_DO_CRONOGRAMA.piso}, até ${PRAZO_DO_CRONOGRAMA.teto} nos que mais caem).</p>`;
  }
  const porEmDia = htmlPorEmDia(u);
  if(!corpo && !porEmDia) return "";
  return `<div class="card mt-2"><div class="card-title">${iconeSvg("calendar")} Prazo dos temas</div>${corpo}${porEmDia}</div>`;
}
/* "Pôr em dia": os temas com prazo vencido e conjunto aberto. Não mexe no cronograma:
   o tema da semana continua na sessão recomendada; estes ficam aqui, para quando der. */
const POR_EM_DIA_VISIVEIS = 4;
/* Os atrasados na ordem em que valem mais a pena: os que mais caem nas provas primeiro
   (demandaDoTema); empatando, o prazo mais antigo. Quem vê só os 4 primeiros vê os 4 que mais caem. */
function temasAtrasadosPorDemanda(u){
  return temasAtrasados(u).slice().sort((x, y) => demandaDoTema(y.chave) - demandaDoTema(x.chave) || (x.prazo < y.prazo ? -1 : x.prazo > y.prazo ? 1 : 0));
}
function htmlPorEmDia(u){
  const atrasados = temasAtrasadosPorDemanda(u);
  if(!atrasados.length) return "";
  const faltam = atrasados.reduce((s, it) => s + it.e.proximas.length, 0);
  const vistos = state.porEmDiaTodos ? atrasados : atrasados.slice(0, POR_EM_DIA_VISIVEIS);
  // nas férias o total de questões assusta (e não é tarefa de férias): a frase vira sugestão dos que mais caem
  const ferias = typeof periodoDeFerias === "function" && !!periodoDeFerias(u);
  const abertura = ferias
    ? `${atrasados.length} ${plural(atrasados.length, "tema ficou", "temas ficaram")} sem fazer durante o ano. Sugestão para as férias: pôr em dia ${state.porEmDiaTodos ? "estes" : "primeiro os " + vistos.length + " que mais caem nas provas"}, e ver um pouco do que vem aí (uma parte pequena da sessão recomendada é prévia do próximo bloco).`
    : `${atrasados.length} ${plural(atrasados.length, "tema passou", "temas passaram")} do prazo com o conjunto aberto (${faltam} ${plural(faltam, "questão", "questões")}), na ordem dos que mais caem nas provas. O cronograma não volta atrás: os próximos temas seguem nas datas previstas, e estes você faz quando quiser.`;
  return `<div class="card-flat mt-1 por-em-dia"><div class="text-sm"><span class="badge badge-amber">Pôr em dia</span> ${abertura}</div>
    ${vistos.map(it => `<div class="flex justify-between items-center gap-1 mt-1 quebra"><span class="text-sm">${escapeHtml(it.e.titulo)} <span class="text-xs muted">· prazo ${formatDataBR(it.prazo)} · ${it.e.feitas} de ${it.e.ids.length} feitas</span></span>
      <span class="flex gap-1">${!it.e.semResumo && !it.e.lidoEm ? `<button class="btn btn-ghost btn-sm" onclick="lerResumoDoTema(${argJs(it.chave)})">${iconeSvg("file-text")} Resumo</button>` : ""}<button class="btn btn-secondary btn-sm" onclick="iniciarQuestoesDoTema(${argJs(it.chave)})">Fazer</button></span></div>`).join("")}
    ${atrasados.length > vistos.length ? `<button class="link-btn text-xs mt-1" onclick="state.porEmDiaTodos=true;render()">ver os ${atrasados.length} temas</button>` : ""}</div>`;
}
