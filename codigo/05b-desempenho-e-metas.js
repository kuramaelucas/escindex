/* codigo/05b-desempenho-e-metas.js — Motor de estudos (seção 4), parte 2: desempenho (assunto, dia, mês, janela), calibração da confiança, metas de questões e de cartões, lembrete, o que mais cai e a nota estimada.
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ---------- desempenho / sugestões / calibração de confiança ---------- */
/* PRIMEIRA RESPOSTA. Refazer uma questão (revisão espaçada, "praticar erradas")
   mede memória daquela questão, não domínio do assunto — e infla justamente os
   assuntos mais revisados. Por isso a taxa que decide prioridade e nota conta
   só a primeira resposta de cada questão; as repetições entram à parte, como
   retenção (`taxaTodas`). Resposta sem questaoId conta como questão própria. */
function chaveCronologica(r){ return r.respondidaEm || r.data || ""; }
function primeirasRespostas(usuarioId, filtro){
  const primeira = new Map();
  db.respostas.forEach(r=>{
    if(r.usuarioId!==usuarioId || (filtro && !filtro(r))) return;
    const k = r.questaoId || r.id;
    const atual = primeira.get(k);
    if(!atual || chaveCronologica(r) < chaveCronologica(atual)) primeira.set(k, r);
  });
  return [...primeira.values()].sort((a,b)=>chaveCronologica(a).localeCompare(chaveCronologica(b)));
}
/* Faixa de Wilson (95%) em %: "3 de 4" e "75 de 100" não valem o mesmo, e a
   taxa solta esconde isso. Fica melhor que a faixa normal com amostra pequena
   e com taxa perto de 0 ou 100. */
function faixaDeWilson(acertos, total){
  if(!total) return {minimo:0, maximo:100};
  const z = 1.96, p = acertos/total, z2 = z*z;
  const centro = (p + z2/(2*total)) / (1 + z2/total);
  const meia = z*Math.sqrt(p*(1-p)/total + z2/(4*total*total)) / (1 + z2/total);
  return {minimo: Math.max(0, Math.round((centro-meia)*100)), maximo: Math.min(100, Math.round((centro+meia)*100))};
}
/* Acerto estimado de um recorte (assunto ou área) misturando o que veio ANTES
   com as últimas questões. As últimas fazem parte do total, então misturar
   "recente" com "total" contaria o recente duas vezes e o peso mudaria com o
   tamanho do histórico; por isso a comparação é recente × antigo, sem
   sobreposição. O peso do recente é a sua parte nos dados, contando em dobro
   (CONFIG.incidencia.pesoDaRecencia): com histórico longo ele fica perto de
   0,3; com pouco histórico, onde o recente é quase tudo, ele domina. Cada
   lado é puxado para o acerto geral (respostasDePeso) para não premiar nem
   punir amostra pequena. `m` = {total, acertos, recente:{total, acertos}},
   com `recente` contido em `total`. */
function acertoEstimadoDoRecorte(m, taxaGeral){
  const k = CONFIG.incidencia.respostasDePeso;
  const rec = m.recente;
  const antigoTotal = m.total - (rec ? rec.total : 0);
  if(!rec || rec.total < CONFIG.incidencia.minRecentesParaPesar || antigoTotal <= 0)
    return (m.acertos + k*taxaGeral) / (m.total + k);
  const pRecente = (rec.acertos + k*taxaGeral) / (rec.total + k);
  const pAntigo = (m.acertos - rec.acertos + k*taxaGeral) / (antigoTotal + k);
  const f = CONFIG.incidencia.pesoDaRecencia * rec.total;
  const w = f / (f + antigoTotal);
  return (1-w)*pAntigo + w*pRecente;
}
/* O porquê do número de um assunto, para a dica da tela: a plataforma explica o que faz. */
function textoDetalheDoAssunto(d){
  return "Primeira resposta de cada questão: "+d.acertos+" de "+d.total+" ("+d.taxa+"%, faixa provável "+d.minimo+"–"+d.maximo+"%). "
    +"Últimas "+d.recente.total+": "+d.recente.taxa+"%. "
    +"Contando as repetições: "+d.taxaTodas+"% em "+d.totalTodas+". "
    +"O número principal compara o que veio antes com as últimas questões, que pesam mais.";
}
function desempenhoPorAssunto(usuarioId){
  const porAssunto = {};
  primeirasRespostas(usuarioId).forEach(r=>{
    (porAssunto[r.assuntoId] = porAssunto[r.assuntoId]||[]).push(r);
  });
  const repeticoes = {};
  db.respostas.forEach(r=>{
    if(r.usuarioId!==usuarioId) return;
    const m = repeticoes[r.assuntoId] = repeticoes[r.assuntoId] || {total:0, acertos:0};
    m.total++; if(r.correta) m.acertos++;
  });
  const geral = acertoGeralDoUsuario(usuarioId).taxa;
  return Object.entries(porAssunto).map(([assuntoId, respostas])=>{
    const total = respostas.length;
    const acertos = respostas.filter(r=>r.correta).length;
    // evolução: média móvel em blocos, para dar uma linha de tendência mesmo
    // com poucos dados (comum no início de uso)
    const tamanhoBloco = Math.max(1, Math.ceil(total/8));
    const evolucao = [];
    for(let i=0;i<total;i+=tamanhoBloco){
      const fatia = respostas.slice(i, i+tamanhoBloco);
      evolucao.push(pct(fatia.filter(r=>r.correta).length, fatia.length));
    }
    const ult = respostas.slice(-CONFIG.incidencia.questoesRecentes);
    const recente = {total: ult.length, acertos: ult.filter(r=>r.correta).length};
    recente.taxa = pct(recente.acertos, recente.total);
    const todas = repeticoes[assuntoId] || {total, acertos};
    const faixa = faixaDeWilson(acertos, total);
    return {
      assuntoId, total, acertos, taxa: pct(acertos,total), evolucao,
      recente, minimo: faixa.minimo, maximo: faixa.maximo,
      acertoEstimado: acertoEstimadoDoRecorte({total, acertos, recente}, geral),
      totalTodas: todas.total, taxaTodas: pct(todas.acertos, todas.total),
      especialidadeId: especialidadeDeAssunto(assuntoId)?.id,
      areaId: areaDeAssunto(assuntoId)?.id,
      // preguiçosa: filtra todas as respostas a cada assunto e quase ninguém lê;
      // prioridadesDeEstudo chama esta função várias vezes por tela
      get proximaRevisao(){ const r = proximaRevisaoAssunto(usuarioId, assuntoId); return r ? r.proxima : null; },
    };
  // do mais certamente fraco ao menos: o teto da faixa pesa mais que a taxa solta,
  // senão "0 de 1" ficaria sempre no topo e "2 de 10" (muito mais convincente) abaixo
  }).sort((a,b)=>a.maximo-b.maximo || a.taxa-b.taxa);
}
/* CURVA DE RETENÇÃO: depois de um acerto firme, quanto a pessoa acerta a mesma
   questão quando ela volta em N dias? É o teste da escada de revisão com o
   uso real: se aos 30–60 dias o acerto continua alto, o intervalo pode
   crescer; se já caiu, está longo demais. Só conta par "acerto firme → próxima
   resposta" (é nesse caso que a escada decide esperar mais) e ignora o mesmo
   dia. Só diagnostica — nunca muda a escada sozinha. */
const FAIXAS_DE_RETENCAO = [
  {id:"ate14", rotulo:"até 14 dias", ate:14}, {id:"ate30", rotulo:"15 a 30 dias", ate:30},
  {id:"ate60", rotulo:"31 a 60 dias", ate:60}, {id:"mais60", rotulo:"mais de 60 dias", ate:Infinity},
];
function curvaDeRetencao(usuarioId){
  const faixas = FAIXAS_DE_RETENCAO.map(f=>({...f, n:0, acertos:0}));
  const porQuestao = {};
  db.respostas.forEach(r=>{ if(r.usuarioId===usuarioId && r.questaoId && r.data) (porQuestao[r.questaoId] = porQuestao[r.questaoId]||[]).push(r); });
  Object.values(porQuestao).forEach(rs=>{
    rs.sort((a,b)=>chaveCronologica(a).localeCompare(chaveCronologica(b)));
    for(let i=1;i<rs.length;i++){
      if(!acertoFirme(rs[i-1])) continue;
      const dias = diasEntre(rs[i-1].data, rs[i].data);
      if(dias<1) continue;
      const f = faixas.find(x=>dias<=x.ate);
      f.n++; if(rs[i].correta) f.acertos++;
    }
  });
  const meta = CONFIG.retencaoAlvo;
  return faixas.map(f=>{
    const w = faixaDeWilson(f.acertos, f.n);
    let veredito = "poucos";                                   // amostra pequena não decide nada
    if(f.n >= CONFIG.minParesParaRetencao) veredito = w.minimo >= meta+5 ? "alargar" : w.maximo < meta-5 ? "encurtar" : "adequada";
    return {...f, taxa: f.n ? pct(f.acertos, f.n) : null, minimo: w.minimo, maximo: w.maximo, veredito};
  });
}
/* SIMULADO × ESTUDO. Para cada assunto em que a pessoa respondeu em simulado,
   compara o acerto lá (resposta com origem "simulado") com o acerto nas
   questões feitas fora de simulado (qualquer outra origem). A diferença é o
   que interessa: quem acerta o assunto no estudo e erra no simulado perde
   para o relógio, o cansaço ou o formato da prova, não para o conteúdo; e o
   contrário (erra nos dois) é lacuna de conteúdo. Só afirma a comparação com
   pelo menos 3 respostas fora de simulado no assunto (`base` = false avisa a
   tela de que a base é pequena). `sessaoId` limita à tentativa que acabou. */
const MINIMO_RESPOSTAS_PARA_COMPARAR = 3;
function comparativoSimuladoEstudo(usuarioId, opcoes){
  const sessaoId = opcoes && opcoes.sessaoId;
  const sim = {}, est = {};
  db.respostas.forEach(r=>{
    if(r.usuarioId!==usuarioId || !r.assuntoId) return;
    if(r.origem==="simulado"){
      if(sessaoId && r.sessaoId!==sessaoId) return;
      (sim[r.assuntoId] = sim[r.assuntoId]||[]).push(r);
    }else{
      (est[r.assuntoId] = est[r.assuntoId]||[]).push(r);
    }
  });
  return Object.keys(sim).map(assuntoId=>{
    const s = sim[assuntoId], e = est[assuntoId]||[];
    const simAcertos = s.filter(r=>r.correta).length, estAcertos = e.filter(r=>r.correta).length;
    const simTaxa = pct(simAcertos, s.length), estTaxa = e.length ? pct(estAcertos, e.length) : null;
    return {
      assuntoId, simTotal:s.length, simAcertos, simTaxa,
      estTotal:e.length, estAcertos, estTaxa,
      base: e.length >= MINIMO_RESPOSTAS_PARA_COMPARAR,
      // positivo = rende menos no simulado do que no estudo
      queda: (estTaxa!==null && e.length >= MINIMO_RESPOSTAS_PARA_COMPARAR) ? estTaxa - simTaxa : null,
    };
  }).sort((a,b)=>{
    if((a.queda===null) !== (b.queda===null)) return a.queda===null ? 1 : -1;
    return (b.queda||0) - (a.queda||0) || a.simTaxa - b.simTaxa;
  });
}

// agrega o desempenho por assunto nas 5 grandes áreas — sempre retorna as
// 5, mesmo sem nenhuma resposta ainda, pra dar uma visão completa
function desempenhoPorArea(usuarioId){
  const porAssunto = desempenhoPorAssunto(usuarioId);
  const acumulado = {};
  porAssunto.forEach(d=>{
    if(!d.areaId) return;
    if(!acumulado[d.areaId]) acumulado[d.areaId] = {total:0, acertos:0, assuntos:[]};
    acumulado[d.areaId].total += d.total;
    acumulado[d.areaId].acertos += d.acertos;
    acumulado[d.areaId].assuntos.push(d);
  });
  return db.taxonomia.areas.map(area=>{
    const info = acumulado[area.id] || {total:0, acertos:0, assuntos:[]};
    return {
      areaId: area.id, nome: area.nome, total: info.total, acertos: info.acertos,
      taxa: info.total ? pct(info.acertos, info.total) : null,
      assuntos: info.assuntos.sort((a,b)=>a.maximo-b.maximo || a.taxa-b.taxa),   // mesma ordem de desempenhoPorAssunto
    };
  });
}
/* ---------- desempenho recente, por dia e por mês -------------------------
   A tela de Meu Desempenho mostra quatro recortes de tempo, escolhidos pelo
   próprio aluno: últimos 14 dias, últimos 30 dias, últimos 12 meses e o ano
   corrente mês a mês.

   Dias sem estudo entram na lista com taxa `null` em vez de sumirem. Isso é
   proposital: um gráfico que pula os dias parados dá a impressão de rotina
   contínua que não existiu, e a constância é justamente o que essas janelas
   curtas deveriam revelar. */
function desempenhoPorDia(usuarioId, dias){
  const respostas = db.respostas.filter(r=>r.usuarioId===usuarioId);
  const porDia = {};
  respostas.forEach(r=>{
    if(!porDia[r.data]) porDia[r.data] = {total:0, acertos:0};
    porDia[r.data].total++;
    if(r.correta) porDia[r.data].acertos++;
  });
  const hoje = hojeISO();
  const lista = [];
  for(let i=dias-1; i>=0; i--){
    const data = somarDias(hoje, -i);
    const info = porDia[data] || {total:0, acertos:0};
    const d = new Date(data+"T00:00:00");
    lista.push({
      chave: data,
      label: String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0"),
      total: info.total, acertos: info.acertos,
      erros: info.total - info.acertos,
      taxa: info.total ? pct(info.acertos, info.total) : null,
    });
  }
  return lista;
}
const NOMES_MES_CURTO = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
/* modo "12meses": os 12 meses que terminam no mês atual (inclui o ano passado).
   modo "ano": de janeiro do ano corrente até o mês atual. */
function desempenhoPorMes(usuarioId, modo){
  const respostas = db.respostas.filter(r=>r.usuarioId===usuarioId);
  const porMes = {};
  respostas.forEach(r=>{
    const chave = r.data.slice(0,7); // AAAA-MM
    if(!porMes[chave]) porMes[chave] = {total:0, acertos:0};
    porMes[chave].total++;
    if(r.correta) porMes[chave].acertos++;
  });
  const hoje = new Date(hojeISO()+"T00:00:00");
  const anoAtual = hoje.getFullYear(), mesAtual = hoje.getMonth();
  const meses = [];
  if(modo==="ano"){
    for(let m=0; m<=mesAtual; m++) meses.push({ano:anoAtual, mes:m});
  }else{
    for(let i=11; i>=0; i--){
      const d = new Date(anoAtual, mesAtual-i, 1);
      meses.push({ano:d.getFullYear(), mes:d.getMonth()});
    }
  }
  return meses.map(({ano,mes})=>{
    const chave = ano+"-"+String(mes+1).padStart(2,"0");
    const info = porMes[chave] || {total:0, acertos:0};
    return {
      chave,
      label: NOMES_MES_CURTO[mes] + (modo==="ano" ? "" : "/"+String(ano).slice(2)),
      total: info.total, acertos: info.acertos,
      erros: info.total - info.acertos,
      taxa: info.total ? pct(info.acertos, info.total) : null,
    };
  });
}
/* Resumo de uma janela qualquer: soma o período inteiro e compara com a
   janela imediatamente anterior, do mesmo tamanho. A comparação é o que
   transforma o número em informação — 68% só quer dizer algo ao lado do
   que era antes. */
function resumoJanela(usuarioId, dias){
  const hoje = hojeISO();
  const inicio = somarDias(hoje, -(dias-1));
  const inicioAnterior = somarDias(hoje, -(2*dias-1));
  const fimAnterior = somarDias(hoje, -dias);
  const minhas = db.respostas.filter(r=>r.usuarioId===usuarioId);
  const noPeriodo = minhas.filter(r=>r.data>=inicio && r.data<=hoje);
  const anterior = minhas.filter(r=>r.data>=inicioAnterior && r.data<=fimAnterior);
  const taxa = noPeriodo.length ? pct(noPeriodo.filter(r=>r.correta).length, noPeriodo.length) : null;
  const taxaAnterior = anterior.length ? pct(anterior.filter(r=>r.correta).length, anterior.length) : null;
  const diasComEstudo = new Set(noPeriodo.map(r=>r.data)).size;
  return {
    dias, total: noPeriodo.length,
    acertos: noPeriodo.filter(r=>r.correta).length,
    erros: noPeriodo.filter(r=>!r.correta).length,
    taxa, taxaAnterior,
    variacao: (taxa!==null && taxaAnterior!==null) ? taxa-taxaAnterior : null,
    diasComEstudo,
    mediaPorDiaEstudado: diasComEstudo ? Math.round(noPeriodo.length/diasComEstudo) : 0,
  };
}

/* ---------- assunto a assunto, em períodos de 15 dias --------------------
   Quinzena é a escala em que um assunto já tem respostas suficientes para
   dizer algo (por dia seria ruído, por mês esconderia a virada). Os períodos
   terminam hoje e voltam de 15 em 15 dias até a primeira resposta da pessoa,
   no máximo `maxPeriodos`.

   O assunto que a pessoa NÃO estudou numa quinzena fica com a célula `null`
   em vez de 0%: "não fez" e "fez e errou tudo" são coisas opostas, e a
   comparação entre quinzenas (70% e depois 80%, 8 em 10) só vale entre as
   que têm resposta. A tendência compara a última quinzena com resposta com a
   anterior que também teve. */
const DIAS_DO_PERIODO = 15;
function evolucaoPorAssunto(usuarioId, maxPeriodos){
  maxPeriodos = maxPeriodos || 12;
  const minhas = db.respostas.filter(r=>r.usuarioId===usuarioId && r.assuntoId);
  if(!minhas.length) return {periodos:[], assuntos:[], cortou:false};
  const hoje = hojeISO();
  const primeira = minhas.reduce((m,r)=>r.data<m?r.data:m, hoje);
  const necessarios = Math.max(1, Math.ceil((diasEntre(primeira, hoje)+1)/DIAS_DO_PERIODO));
  const n = Math.min(necessarios, maxPeriodos);
  const periodos = [];
  for(let j=0; j<n; j++){
    const fim = somarDias(hoje, -DIAS_DO_PERIODO*(n-1-j));
    const inicio = somarDias(fim, -(DIAS_DO_PERIODO-1));
    const dm = iso => iso.slice(8,10)+"/"+iso.slice(5,7);
    periodos.push({inicio, fim, rotulo: dm(inicio)+"–"+dm(fim)});
  }
  const limite = periodos[0].inicio;
  const porAssunto = {};
  minhas.forEach(r=>{
    if(r.data<limite || r.data>hoje) return;
    const j = Math.min(n-1, Math.floor(diasEntre(limite, r.data)/DIAS_DO_PERIODO));
    const a = porAssunto[r.assuntoId] = porAssunto[r.assuntoId] || {assuntoId:r.assuntoId, celulas:Array.from({length:n}, ()=>null), total:0, acertos:0};
    const c = a.celulas[j] = a.celulas[j] || {total:0, acertos:0};
    c.total++; a.total++;
    if(r.correta){ c.acertos++; a.acertos++; }
  });
  const assuntos = Object.values(porAssunto).map(a=>{
    a.celulas.forEach(c=>{ if(c) c.taxa = pct(c.acertos, c.total); });
    const feitas = a.celulas.filter(Boolean);
    const ultima = feitas[feitas.length-1], anterior = feitas[feitas.length-2];
    return Object.assign(a, {
      taxa: pct(a.acertos, a.total),
      areaId: (areaDeAssunto(a.assuntoId)||{}).id,
      variacao: (feitas.length>=2) ? ultima.taxa - anterior.taxa : null,
      periodosComEstudo: feitas.length,
    });
  }).sort((x,y)=>y.total-x.total);
  return {periodos, assuntos, cortou: necessarios>maxPeriodos};
}

/* Desempenho somado de TODAS as questões respondidas pelo usuário, sem
   separar por área ou assunto — incluindo quantas questões distintas do
   banco ele já viu (cobertura) e como está o desempenho considerando
   apenas a última tentativa de cada questão. */
function desempenhoTotal(usuarioId){
  const respostas = db.respostas.filter(r=>r.usuarioId===usuarioId);
  const total = respostas.length;
  const acertos = respostas.filter(r=>r.correta).length;
  const distintas = [...new Set(respostas.map(r=>r.questaoId))];
  const bancoAtivo = questoesAtivas(true).length;
  let ultimasCertas = 0;
  distintas.forEach(qid=>{ const ult = ultimaResposta(usuarioId, qid); if(ult && ult.correta) ultimasCertas++; });
  const porArea = {};
  respostas.forEach(r=>{ (porArea[r.areaId] = porArea[r.areaId] || {total:0, acertos:0}); porArea[r.areaId].total++; if(r.correta) porArea[r.areaId].acertos++; });
  return {
    total, acertos,
    taxa: total ? pct(acertos, total) : null,
    distintas: distintas.length,
    bancoAtivo,
    cobertura: bancoAtivo ? pct(distintas.length, bancoAtivo) : 0,
    taxaUltimaTentativa: distintas.length ? pct(ultimasCertas, distintas.length) : null,
    naoRespondidas: Math.max(0, bancoAtivo - distintas.length),
  };
}
function sugestoesDeMelhoria(usuarioId, limite){
  // vale o acerto estimado (histórico + últimas questões), não a taxa da vida inteira:
  // quem já virou o jogo num assunto deixa de ser lembrado dele
  return desempenhoPorAssunto(usuarioId).filter(d=>d.total>=5 && d.acertoEstimado<0.7).slice(0, limite||5);
}
/* Ritmo do aluno ao longo de todas as respostas cronometradas. */
function analiseDeTempo(usuarioId){
  const respostas = db.respostas.filter(r=>r.usuarioId===usuarioId && r.tempoSeg);
  if(respostas.length < 5) return null;
  const segs = respostas.map(r=>r.tempoSeg).sort((a,b)=>a-b);
  const meio = Math.floor(segs.length/2);
  const mediana = segs.length%2 ? segs[meio] : Math.round((segs[meio-1]+segs[meio])/2);
  const media = Math.round(segs.reduce((a,b)=>a+b,0)/segs.length);
  const certas = respostas.filter(r=>r.correta), erradas = respostas.filter(r=>!r.correta);
  const medIa = (lista)=> lista.length ? Math.round(lista.reduce((a,b)=>a+b.tempoSeg,0)/lista.length) : null;
  const porAssunto = {};
  respostas.forEach(r=>{ (porAssunto[r.assuntoId] = porAssunto[r.assuntoId] || []).push(r.tempoSeg); });
  const assuntosLentos = Object.entries(porAssunto)
    .filter(([,l])=>l.length>=3)
    .map(([assuntoId,l])=>({assuntoId, n:l.length, media: Math.round(l.reduce((a,b)=>a+b,0)/l.length)}))
    .sort((a,b)=>b.media-a.media).slice(0,5);
  return {n:respostas.length, media, mediana, mediaAcertos: medIa(certas), mediaErros: medIa(erradas), assuntosLentos};
}

/* ---------- calibração: onde a confiança engana ----------
   Errar achando que sabia é o erro mais caro: o aluno não volta ao assunto
   porque acha que já domina. Estas funções separam a fila de revisão por
   tipo de erro, em vez de tratar todo erro do mesmo jeito. */
/* As três listas saem de UMA passada pelo banco, guardada por geração do db
   e pessoa: a tela de Revisão e o Início pedem as três no mesmo desenho, e
   cada uma refazia a varredura de todas as questões. Devolve cópias. */
let _cacheCalibracao = null;
function _calibracaoDoUsuario(usuarioId){
  // a visão de faculdade muda as questões ativas sem passar por saveState
  const chave = _geracaoDb + "|" + usuarioId + "|" + faculdadeDaVisao();
  if(_cacheCalibracao && _cacheCalibracao.chave === chave) return _cacheCalibracao;
  const certeza = [], chute = [], duvida = [];
  questoesParaEstudo(usuarioId).forEach(q=>{
    const u = ultimaResposta(usuarioId, q.id); if(!u) return;
    if(!u.correta && u.confianca==="certeza") certeza.push(q);
    else if(u.correta && u.confianca==="chute") chute.push(q);
    else if(!u.correta && u.confianca==="duvida") duvida.push(q);
  });
  return (_cacheCalibracao = { chave, certeza, chute, duvida });
}
function questoesErroComCerteza(usuarioId){ return _calibracaoDoUsuario(usuarioId).certeza.slice(); }
function questoesAcertoNoChute(usuarioId){ return _calibracaoDoUsuario(usuarioId).chute.slice(); }
function questoesErroNaDuvida(usuarioId){ return _calibracaoDoUsuario(usuarioId).duvida.slice(); }
function assuntosComFalsaSeguranca(usuarioId, minimo){
  minimo = minimo || 3;
  const porAssunto = {};
  db.respostas.filter(r=>r.usuarioId===usuarioId && r.confianca==="certeza").forEach(r=>{
    (porAssunto[r.assuntoId] = porAssunto[r.assuntoId] || []).push(r);
  });
  return Object.entries(porAssunto)
    .map(([assuntoId, lista])=>({assuntoId, n:lista.length, taxa: pct(lista.filter(r=>r.correta).length, lista.length)}))
    .filter(x=>x.n>=minimo && x.taxa<70)
    .sort((a,b)=>a.taxa-b.taxa);
}
function praticarFilaDeConfianca(tipo){
  const u = usuarioAtual();
  const mapa = {
    certeza: {lista: questoesErroComCerteza(u.id), motivo:"Você errou esta questão achando que tinha certeza"},
    chute:   {lista: questoesAcertoNoChute(u.id),  motivo:"Você acertou no chute — o acerto não significa domínio"},
    duvida:  {lista: questoesErroNaDuvida(u.id),   motivo:"Você errou estando na dúvida"},
  }[tipo];
  if(!mapa || !mapa.lista.length){ toast("Nenhuma questão nesta fila no momento."); return; }
  iniciarSessaoComLista(embaralhar(mapa.lista).slice(0,20).map(q=>({questaoId:q.id, motivo:mapa.motivo})), "pratica");
}
function praticarAssuntoFalsaSeguranca(assuntoId){
  perguntarLerResumoAntes([assuntoId], () => _praticarFalsaSeguranca(assuntoId));   // ler o resumo antes? (09e)
}
function _praticarFalsaSeguranca(assuntoId){
  const pool = questoesParaEstudo(usuarioAtual().id).filter(q=>q.assuntoId===assuntoId);
  if(!pool.length){ toast("Não há questões ativas deste assunto.", "err"); return; }
  iniciarSessaoComLista(embaralharSemRepetir(usuarioAtual().id, pool).slice(0,15).map(q=>({questaoId:q.id, motivo:"Assunto em que sua confiança não bate com o acerto: "+nomeAssunto(assuntoId)})), "pratica");
}
function calibracaoConfianca(usuarioId){
  const respostas = db.respostas.filter(r=>r.usuarioId===usuarioId);
  const porTipo = {certeza:[], duvida:[], chute:[]};
  respostas.forEach(r=>{ if(porTipo[r.confianca]) porTipo[r.confianca].push(r); });
  const resumo = {};
  Object.keys(porTipo).forEach(tipo=>{
    const lista = porTipo[tipo];
    resumo[tipo] = {n:lista.length, taxa: lista.length ? pct(lista.filter(r=>r.correta).length, lista.length) : null};
  });
  const alertaExcessoConfianca = resumo.certeza.n>=10 && resumo.certeza.taxa<75;
  return {...resumo, alertaExcessoConfianca};
}

/* Quem notificou: a equipe precisa saber de quem veio a sinalização ou a dúvida
   para responder à pessoa certa. O nome vem do perfil local e, na falta dele,
   do `autorNome` que sobe junto na nuvem (ninguém enxerga o perfil dos outros). */
function nomeDeQuemSinalizou(s){ const a = getUsuario(s.usuarioId); return (a && a.nome) || s.autorNome || "Usuário"; }
/* "Ana", "Ana e Bruno", "Ana, Bruno e mais 2": nomes repetidos contam uma vez só. */
function resumirNomes(nomes, maximo){
  maximo = maximo || 2;
  const unicos = [...new Set((nomes||[]).filter(Boolean))];
  if(unicos.length <= maximo) return unicos.length>1 ? unicos.slice(0,-1).join(", ")+" e "+unicos[unicos.length-1] : (unicos[0]||"");
  return unicos.slice(0,maximo).join(", ")+" e mais "+(unicos.length-maximo);
}
/* ---------- notificações da página inicial (calculadas na hora, sem precisar
   de um servidor de notificações — cada papel vê o que é relevante pra ele) ---------- */
function gerarNotificacoes(usuario){
  const notifs = [];
  // no modo aluno a equipe vê os lembretes de aluno SOMADOS aos do seu papel:
  // sair de cena para estudar não pode esconder pedido de acesso nem dúvida
  if(usuario.papel==="aluno" || state.modoAluno){
    // a turma passou a ser escolhida DEPOIS do cadastro (o cadastro pergunta
    // só o ano), então a plataforma precisa lembrar quem ainda não escolheu —
    // no calendário oficial o aluno vê o bloco do Grupo A, que pode não ser o
    // dele
    if(getGrupoDoUsuario(usuario).oficial && temCalendarioProprio(usuario.anoFaculdade)){
      // aluno de outra escola não tem turma no rodízio daqui: o convite é para o calendário da escola dele
      notifs.push(segueCalendarioDaFaculdade(usuario)
        ? {icon:"users", texto:"Escolha a sua turma do rodízio em Meu Grupo — até lá você segue o calendário oficial.", rota:"meu-grupo"}
        : {icon:"users", texto:"Monte em Meu Grupo o calendário da sua faculdade (ou entre no de um colega) — até lá a sessão não tem bloco atual.", rota:"meu-grupo"});
    }
    const vencidas = questoesRevisaoEspacadaVencidas(usuario.id).length;
    if(vencidas>0) notifs.push({icon:"refresh", texto:vencidas+" "+plural(vencidas,"questão","questões")+" "+flexionar(vencidas, "vencida(s)")+" para revisão espaçada.", rota:"revisao"});
    const bloco = getBlocoAtual(usuario);
    const simsRecomendados = (bloco && !contaTesteAtiva()) ? db.simulados.filter(s=>s.recomendadoParaBlocos && s.recomendadoParaBlocos.includes(bloco.id) && !db.resultadosSimulados.some(r=>r.usuarioId===usuario.id && r.simuladoId===s.id)) : [];
    if(simsRecomendados.length) notifs.push({icon:"clipboard", texto:simsRecomendados.length+" "+flexionar(simsRecomendados.length, "simulado(s) novo(s) recomendado(s)")+" para o seu bloco.", rota:"simulados", aba:"simulados"});
    const progMeta = progressoDaMeta(usuario);
    if(!progMeta.batida) notifs.push({icon:"target", texto:textoDoProgressoDaMeta(progMeta), rota:"estudar"});
    const metaCards = metaCartoesDoUsuario(usuario);
    const cardsHoje = cartoesRevisadosHoje(usuario.id);
    if(cardsHoje < metaCards) notifs.push({icon:"cards", texto:"Faltam "+(metaCards-cardsHoje)+" "+flexionar((metaCards-cardsHoje), "cartão(ões)")+" para bater sua meta de flashcards.", rota:"flashcards"});
    const pendente = sessaoEmAndamentoDe(usuario);
    if(pendente) notifs.push({icon:"refresh", texto:"Você tem uma sessão pela metade ("+respostasFeitas(pendente).length+" de "+pendente.itens.length+") esperando para continuar.", rota:"estudar"});
  }
  // quem pediu para entrar em algum grupo que a pessoa criou (Meu Grupo mostra e aprova)
  const pedidosTurma = quantosPedidosDeEntradaNoGrupo(usuario);
  if(pedidosTurma) notifs.push({icon:"users", texto:pedidosTurma+(pedidosTurma===1?" pessoa pediu":" pessoas pediram")+" para entrar no seu grupo.", rota:"meu-grupo"});
  // pedidos de acesso à plataforma: deste navegador e da nuvem (vigiarPedidosDeAcesso)
  if(podeAprovarCadastros(usuario)){
    const pendCad = quantosPedidosDeAcesso();
    if(pendCad) notifs.push({icon:"check", texto:pendCad+(pendCad===1?" pedido de acesso aguardando":" pedidos de acesso aguardando")+" aprovação.", rota:"aprovar-cadastros"});
  }
  if(usuario.papel==="admin"){
    const diasSemBackup = db.ultimoBackupEm ? diasEntre(db.ultimoBackupEm, hojeISO()) : 999;
    if(diasSemBackup>=7) notifs.push({icon:"archive", texto: db.ultimoBackupEm ? "Já se passaram "+diasSemBackup+" dias desde o último backup. Exporte um novo." : "Você ainda não fez nenhum backup dos dados. Exporte um agora.", rota:"perfil"});
    // a tela de feedback exige a permissão "cadastros" (PERMISSAO_DA_ROTA): avisar o moderador de algo que ele não abre só leva a uma rota bloqueada
    const feedbacksNovos = podeAdmin("cadastros", usuario) ? db.feedbacks.filter(f=>!f.lido) : [];
    if(feedbacksNovos.length) notifs.push({icon:"message", texto:feedbacksNovos.length+" "+flexionar(feedbacksNovos.length, "feedback(s) novo(s)")+" de "+resumirNomes(feedbacksNovos.map(f=>f.autorNome || (getUsuario(f.usuarioId)||{}).nome || "Usuário"))+".", rota:"feedback-usuarios"});
  }
  if(usuario.papel==="admin" || usuario.papel==="professor"){
    // questões que a turma enviou (de qualquer aparelho, com a nuvem) esperando aprovação
    const sugeridas = questoesSugeridas().length;
    if(sugeridas) notifs.push({icon:"upload", texto:sugeridas+(sugeridas===1?" questão enviada aguardando":" questões enviadas aguardando")+" aprovação.", rota:"revisao-dificeis", abaQualidade:"sugeridas"});
    const dif = questoesDificeis().length;
    if(dif) notifs.push({icon:"alert", texto:dif+" "+plural(dif,"questão","questões")+" na fila de difíceis.", rota:"revisao-dificeis"});
    const sinalizadas = questoesSinalizadas();
    // abre direto na aba das sinalizadas: sem isso o aviso levava à aba de Difíceis e a sinalização parecia não ter chegado
    if(sinalizadas.length){
      const quem = resumirNomes(sinalizadas.flatMap(q=>q.sinalizacoes.map(nomeDeQuemSinalizou)));
      notifs.push({icon:"flag", texto:sinalizadas.length+" "+plural(sinalizadas.length,"questão","questões")+" "+flexionar(sinalizadas.length, "sinalizada(s)")+" por "+quem+".", rota:"revisao-dificeis", abaQualidade:"sinalizadas"});
    }
  }
  if(usuario.papel==="residente" || usuario.papel==="admin" || usuario.papel==="professor"){
    // só some quando alguém responde (resposta oficial); ver a lista não apaga o aviso
    const pend = duvidasPendentes(usuario.papel==="residente" ? usuario : null);
    if(pend.length) notifs.push({icon:"message", texto:pend.length+" "+flexionar(pend.length, "dúvida(s)")+" aguardando resposta, de "+resumirNomes(pend.map(nomeAutorComentario))+".", rota:"fila-duvidas"});
  }
  return notifs;
}
/* Recolhida por padrão: a maior parte é lembrete que muda o dia todo (meta de
   hoje, cartões, revisão vencida) e não precisa ocupar o Início inteiro. O
   cabeçalho já diz quantas são; abrir mostra a lista. A escolha fica
   guardada enquanto a página está aberta. */
function alternarNotificacoes(){
  state.notificacoesAbertas = !state.notificacoesAbertas;
  render();
}
function renderNotificacoesCard(usuario){
  const notifs = gerarNotificacoes(usuario);
  if(!notifs.length) return "";
  const aberta = !!state.notificacoesAbertas;
  return `<div class="card card-compacto mb-2">
    <div class="flex justify-between items-center clicavel" role="button" tabindex="0" aria-expanded="${aberta}" onclick="alternarNotificacoes()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();alternarNotificacoes()}">
      <div class="card-title sem-m">${iconeSvg("alert")} Notificações <span class="badge badge-accent">${notifs.length}</span></div>
      <span class="text-xs muted">${aberta ? "recolher" : "ver"} ${iconeSvg(aberta ? "arrow-up" : "arrow-down")}</span>
    </div>
    ${aberta ? `<div class="mt-2">${notifs.map(n=>`<div class="flex items-center gap-1 mb-1" ${n.rota?`style="cursor:pointer" onclick="${n.aba?`mudarAbaProvas('${n.aba}');`:""}${n.abaQualidade?`state.filtroRota.abaQualidade='${n.abaQualidade}';`:""}navigate('${n.rota}')"`:""}>${iconeSvg(n.icon)}<span class="text-sm">${escapeHtml(n.texto)}</span></div>`).join("")}</div>` : ""}
  </div>`;
}
function sequenciaDiasEstudo(usuarioId){
  const dias = new Set(db.respostas.filter(r=>r.usuarioId===usuarioId).map(r=>r.data));
  let seq=0, cursor=hojeISO();
  while(dias.has(cursor)){ seq++; cursor = somarDias(cursor,-1); }
  return seq;
}
function questoesRespondidasHoje(usuarioId){ return db.respostas.filter(r=>r.usuarioId===usuarioId && r.data===hojeISO()).length; }
/* Quantas questões entram em cada sessão recomendada: escolha da pessoa
   (Ajustar meta), senão o padrão. Separado da meta porque quem faz 40 por
   dia costuma preferir duas sessões de 20 — e quem estuda de uma vez, a meta inteira. */
function tamanhoDaSessaoDoUsuario(usuario){ return (usuario && usuario.tamanhoSessao) || CONFIG.tamanhoSessaoPadrao; }
/* SESSÃO EXTRA: a que vem depois da meta batida. O piso fixo de 5 dava uma
   sessão que mal começava; o padrão é metade da meta diária (mínimo 5) e a
   pessoa escolhe outro número em Ajustar meta (u.tamanhoSessaoExtra). Com meta
   semanal, a "diária" é a semanal dividida pelos dias de estudo. */
function sessaoExtraPadrao(usuario){
  const diaria = usuario && usuario.metaQuestoesSemana ? Math.ceil(usuario.metaQuestoesSemana / DIAS_DE_ESTUDO_NA_META_SEMANAL) : metaDoUsuario(usuario);
  return Math.max(5, Math.round(diaria / 2));
}
function tamanhoDaSessaoExtra(usuario){ return (usuario && usuario.tamanhoSessaoExtra) || sessaoExtraPadrao(usuario); }
function metaDoUsuario(usuario){ return (usuario && usuario.metaQuestoesDia) || (db.configGeral && db.configGeral.metaRecomendadaQuestoesDia) || CONFIG.metaRecomendadaQuestoesDia; }
/* META SEMANAL. Quem não estuda os 7 dias (plantão, fim de semana livre) não
   pode aparecer "atrasado" num dia de folga. Com u.metaQuestoesSemana a meta
   passa a ser da semana (segunda a domingo): a pessoa está EM DIA quando já fez
   a parte proporcional aos dias que passaram — com 140 na semana, quinta-feira
   (4º dia) pede 80. Um dia sem estudar só pesa se as outras não cobriram.
   Sem o campo, vale a meta diária de sempre. */
const DIAS_DE_ESTUDO_NA_META_SEMANAL = 5;   // sugestão inicial: a meta diária em 5 dias da semana
function inicioDaSemanaISO(iso){
  const d = new Date((iso || hojeISO()) + "T12:00:00");
  return somarDias(iso || hojeISO(), -((d.getDay() + 6) % 7));
}
function metaSemanalSugerida(usuario){ return metaDoUsuario(usuario) * DIAS_DE_ESTUDO_NA_META_SEMANAL; }
function questoesRespondidasNaSemana(usuarioId){
  const ini = inicioDaSemanaISO(), hoje = hojeISO();
  return db.respostas.filter(r => r.usuarioId===usuarioId && r.data >= ini && r.data <= hoje).length;
}
/* O retrato da meta do dia, diária ou semanal: o que as telas, o aviso e a sessão leem. */
function progressoDaMeta(usuario){
  const semanal = !!(usuario && usuario.metaQuestoesSemana);
  if(!semanal){
    const alvo = metaDoUsuario(usuario), feitas = questoesRespondidasHoje(usuario.id);
    return { semanal, alvo, feitas, esperado: alvo, faltam: Math.max(0, alvo - feitas), batida: feitas >= alvo, faltamNaSemana: 0 };
  }
  const alvo = usuario.metaQuestoesSemana, feitas = questoesRespondidasNaSemana(usuario.id);
  const dia = diasEntre(inicioDaSemanaISO(), hojeISO()) + 1;          // 1 = segunda … 7 = domingo
  const esperado = Math.min(alvo, Math.ceil(alvo * dia / 7));
  return { semanal, alvo, feitas, esperado, dia, faltam: Math.max(0, esperado - feitas), batida: feitas >= esperado, faltamNaSemana: Math.max(0, alvo - feitas) };
}
/* O texto curto do progresso, igual em todas as telas. */
function textoDoProgressoDaMeta(m){
  if(!m.semanal) return m.batida ? "Meta de hoje batida." : `Faltam ${m.faltam} ${plural(m.faltam,"questão","questões")} para a meta de hoje.`;
  if(m.feitas >= m.alvo) return "Meta da semana batida.";
  return m.batida ? `Você está em dia com a meta da semana (${m.feitas} de ${m.alvo}); faltam ${m.faltamNaSemana} até domingo.`
                  : `Faltam ${m.faltam} ${plural(m.faltam,"questão","questões")} para ficar em dia com a meta da semana (${m.feitas} de ${m.alvo}).`;
}

/* ---------- sessão pelo tempo que a pessoa tem --------------------------------
   "Tenho 30 minutos": quantas questões cabem depende do ritmo DELA, não de um
   número fixo. A base é o tempo mediano das últimas respostas com tempo
   registrado (a mediana não se deixa levar pela questão em que a pessoa
   largou o celular) e somamos 10% de folga: numa sessão real há troca de
   questão, leitura da explicação e pausa, e quem planeja pelo tempo mínimo
   estoura o horário. Sem histórico (menos de 5 tempos), vale um padrão. */
const FOLGA_DE_TEMPO_POR_QUESTAO = 1.10;
const TEMPO_PADRAO_POR_QUESTAO_SEG = 120;
const MINIMO_DE_TEMPOS_PARA_RITMO = 5;
// atalhos da janela "Tempo contado", em minutos: 15, 30, 45, 1h, 1h30 e 2h
const ATALHOS_DE_TEMPO_DA_SESSAO = [15, 30, 45, 60, 90, 120];
const LIMITE_DE_QUESTOES_POR_TEMPO = 200;   // 8 h num ritmo de 1 min: o teto é só para a lista não estourar
function ritmoPorQuestao(usuarioId){
  const tempos = db.respostas
    .filter(r => r.usuarioId===usuarioId && r.tempoSeg>0 && !r.textoResposta)
    .slice(-200).map(r => r.tempoSeg).sort((a,b)=>a-b);
  const medido = tempos.length >= MINIMO_DE_TEMPOS_PARA_RITMO;
  const meio = Math.floor(tempos.length/2);
  const base = medido ? (tempos.length%2 ? tempos[meio] : (tempos[meio-1]+tempos[meio])/2) : TEMPO_PADRAO_POR_QUESTAO_SEG;
  return {baseSeg: Math.round(base), estimadoSeg: Math.round(base*FOLGA_DE_TEMPO_POR_QUESTAO), medido, amostra: tempos.length};
}
function questoesQueCabemEm(usuarioId, minutos){
  const {estimadoSeg} = ritmoPorQuestao(usuarioId);
  return Math.min(LIMITE_DE_QUESTOES_POR_TEMPO, Math.max(3, Math.floor(minutos*60/estimadoSeg)));
}
/* "1h30" / "45 min" — o jeito de falar o tempo na janela */
function rotuloDeMinutos(min){
  const h = Math.floor(min/60), m = min%60;
  if(!h) return m+" min";
  return m ? h+"h"+String(m).padStart(2,"0") : h+"h";
}
/* A conta por extenso, para a pessoa conferir antes de aplicar. */
function contaDoTempoDaSessao(usuarioId, minutos){
  const r = ritmoPorQuestao(usuarioId);
  const origem = r.medido ? `seu ritmo (${formatarDuracao(r.baseSeg)} por questão)` : `${formatarDuracao(TEMPO_PADRAO_POR_QUESTAO_SEG)} por questão, o padrão — você ainda não tem tempos registrados`;
  const n = questoesQueCabemEm(usuarioId, minutos);
  return {n, texto: `${rotuloDeMinutos(minutos)} ÷ ${formatarDuracao(r.estimadoSeg)} por questão (${origem} + 10% de folga) = <strong>${n} questões</strong>`};
}

/* ---------- a mesma régua diária, agora também para os cartões -------------
   Tem gente que estuda melhor por flashcard do que por questão longa — e tem
   dia (fila de espera, ônibus, dez minutos entre um plantão e outro) em que
   só cabe cartão. Por isso a revisão rápida ganhou a mesma estrutura que já
   organizava as questões: uma meta diária, o progresso do dia à vista e a
   sequência de dias seguidos. É a mesma ideia em outro formato, não um
   segundo sistema: quem preferir estudar por cartão tem como manter ritmo
   sem depender da meta de questões. */
function cartoesRevisadosHoje(usuarioId){
  const revs = (db.revisoesFlashcards && db.revisoesFlashcards[usuarioId]) || {};
  return Object.values(revs).filter(r=>r.ultimaData===hojeISO()).length;
}
/* A sequência precisa de um diário de dias à parte: cada cartão guarda só a
   ÚLTIMA data em que foi visto, então rever hoje um cartão de ontem apagaria
   ontem do mapa e zeraria a sequência de quem estuda todo dia — exatamente o
   contrário do que a sequência deveria premiar. */
function sequenciaDiasCartoes(usuarioId){
  const dias = new Set((db.diasCartoes && db.diasCartoes[usuarioId]) || []);
  let seq=0, cursor=hojeISO();
  while(dias.has(cursor)){ seq++; cursor = somarDias(cursor,-1); }
  return seq;
}
/* Quantos cartões a pessoa já revisou — o número que a tela de desempenho
   mostra ao lado (e não junto) das questões. São duas unidades diferentes:
   um cartão leva segundos e não tem acerto nem erro, só autoavaliação, então
   somá-lo às questões respondidas daria um total que não significa nada.
   Aqui contam as REVISÕES (cada vez que um cartão foi visto, que é o esforço
   de fato) e, à parte, quantos cartões diferentes já passaram pelo baralho. */
function resumoCartoesFeitos(usuarioId){
  const revs = (db.revisoesFlashcards && db.revisoesFlashcards[usuarioId]) || {};
  const entradas = Object.values(revs);
  const revisoes = entradas.reduce((soma, r) => soma + (r.vistas || 1), 0);
  const hoje = hojeISO();
  return {
    revisoes,
    cartoes: entradas.length,
    hoje: entradas.filter(r => r.ultimaData === hoje).length,
    dias: ((db.diasCartoes && db.diasCartoes[usuarioId]) || []).length,
    sequencia: sequenciaDiasCartoes(usuarioId),
    vencidos: entradas.filter(r => r.proximaRevisao && proximaRevisaoCartao(r) <= hoje).length,
  };
}
/* Quantos cartões a pessoa revisou num dia. O contador existe desde a
   revisão de 22/09; para os dias anteriores a ele sobra o que dá para saber
   dos próprios cartões (a última data de cada um), que é exato no dia em que
   se olha e vira um piso para trás — por isso o número de um dia antigo vem
   marcado como aproximado na tela, em vez de fingir precisão que não há. */
function cartoesFeitosNoDia(usuarioId, dia){
  const contados = db.cartoesPorDia && db.cartoesPorDia[usuarioId] && db.cartoesPorDia[usuarioId][dia];
  if(typeof contados === "number") return { n: contados, exato: true };
  const revs = (db.revisoesFlashcards && db.revisoesFlashcards[usuarioId]) || {};
  const n = Object.values(revs).filter(r => r.ultimaData === dia).length;
  return { n, exato: dia === hojeISO() };
}
function metaCartoesDoUsuario(usuario){
  return (usuario && usuario.metaCartoesDia)
    || (db.configGeral && db.configGeral.metaCartoesDia)
    || CONFIG.metaCartoesDia;
}

/* ---------- lembrete de meta diária (Notification do navegador) -----------
   A plataforma já avisa DENTRO do app quando a meta do dia não foi batida
   (ver gerarNotificacoes, acima) — mas isso só ajuda quem já abriu o app.
   Este lembrete usa a Notification API do navegador para avisar mesmo que
   a pessoa só tenha a aba aberta em outra janela/minimizada.
   ONDE FUNCIONA: com o Esc aberto em alguma aba (checarLembreteMetaDiaria,
   a cada minuto), em qualquer navegador. Com o app FECHADO, só onde o
   navegador acorda o service worker de tempos em tempos (Chrome e Edge,
   com o Esc instalado como aplicativo): a página deixa um recado com o
   horário e o andamento da meta (atualizarRecadoLembrete, seção 27-C) e o
   sw.js decide se avisa. O horário ali é aproximado — o navegador escolhe
   quando acorda, em geral uma vez a cada uma ou duas horas. */
function notificacaoDisponivel(){ return typeof Notification !== "undefined"; }
function ativarLembreteMetaDiaria(){
  if(!notificacaoDisponivel()){ toast("Este navegador não suporta notificações.", "err"); return; }
  Notification.requestPermission().then(perm=>{
    const u = usuarioAtual();
    if(perm === "granted"){
      u.lembreteMetaAtivo = true;
      if(!u.lembreteMetaHorario) u.lembreteMetaHorario = "20:00";
      saveState();
      toast("Lembrete ativado. Você será avisado às "+u.lembreteMetaHorario+" se ainda não tiver batido a meta do dia.");
      atualizarRecadoLembrete();
      pedirLembreteComAppFechado();
    } else {
      toast("Permissão de notificação negada pelo navegador.", "err");
    }
    render();
  });
}
function desativarLembreteMetaDiaria(){
  const u = usuarioAtual();
  u.lembreteMetaAtivo = false;
  saveState();
  atualizarRecadoLembrete();
  render();
}
function salvarHorarioLembreteMeta(valor){
  const u = usuarioAtual();
  u.lembreteMetaHorario = valor || "20:00";
  saveState();
  atualizarRecadoLembrete();
}
/* Chamada a cada minuto (ver INICIALIZAÇÃO, fim do arquivo). Só considera o
   usuário logado nesta aba — cada aluno usa seu próprio navegador. */
function checarLembreteMetaDiaria(){
  if(!state.usuarioAtualId || !notificacaoDisponivel() || Notification.permission!=="granted") return;
  const u = usuarioAtual();
  if(!u || u.papel!=="aluno" || !u.lembreteMetaAtivo) return;
  const horario = u.lembreteMetaHorario || "20:00";
  const agora = CONFIG.hoje();
  const hhmm = String(agora.getHours()).padStart(2,"0")+":"+String(agora.getMinutes()).padStart(2,"0");
  if(hhmm < horario) return;
  if(u.lembreteMetaUltimoEnvio === hojeISO()) return; // já avisou (ou já bateu a meta) hoje
  const faltamQ = progressoDaMeta(u).faltam;
  const faltamC = Math.max(metaCartoesDoUsuario(u) - cartoesRevisadosHoje(u.id), 0);
  u.lembreteMetaUltimoEnvio = hojeISO();
  saveState();
  if(faltamQ===0 && faltamC===0) return; // meta batida, nada para lembrar
  const partes = [];
  if(faltamQ>0) partes.push(faltamQ+" "+plural(faltamQ,"questão","questões")+"");
  if(faltamC>0) partes.push(faltamC+" "+plural(faltamC,"cartão","cartões")+"");
  mostrarNotificacao(CONFIG.nomePlataforma+" — meta do dia", "Faltam "+partes.join(" e ")+" para bater sua meta de hoje.", "estudar");
  atualizarRecadoLembrete();
}

/* ---------- fila de questões "difíceis" para revisão do professor ---------- */
function questoesDificeis(){
  return questoesAtivas()
    .filter(q=>q.estatisticas.respostas>=CONFIG.minRespostasParaAvaliarDificuldade)
    .filter(q=>(q.estatisticas.acertos/q.estatisticas.respostas) < CONFIG.limiarTaxaAcertoDificil)
    .filter(q=>!q.revisadaProfessor)
    .sort((a,b)=>(a.estatisticas.acertos/a.estatisticas.respostas)-(b.estatisticas.acertos/b.estatisticas.respostas));
}

/* QUESTÃO SUSPEITA PELA TURMA. Taxa de acerto baixa pode ser só questão difícil;
   o que denuncia gabarito ou enunciado com problema é o PADRÃO do erro: a turma
   escolhe com certeza uma alternativa que não é o gabarito, ou a errada é mais
   marcada que a certa. `linhas` vem de acerto_por_questao() (primeira resposta
   de cada aluno, só questão com 3 alunos ou mais). Aqui só entra questão com
   CONFIG.minAlunosParaSuspeita alunos: com 3 ou 4, um aluno muda tudo. */
function suspeitasDeQuestoes(linhas){
  const lista = [];
  (linhas||[]).forEach(l=>{
    const alunos = +l.alunos, acertos = +l.acertos, certeza = +l.erros_com_certeza;
    if(alunos < CONFIG.minAlunosParaSuspeita) return;
    const q = getQuestao(l.questao_id);
    if(!q || ehDissertativa(q) || q.status!=="ativa" || q.revisadaProfessor) return;
    const escolhas = l.alternativas || {};
    const [altTop, nTop] = Object.entries(escolhas).sort((a,b)=>b[1]-a[1])[0] || [null, 0];
    const sinais = [];
    const compartilhaCerteza = certeza/alunos;
    if(altTop && altTop!==q.gabarito && nTop > (escolhas[q.gabarito]||0)) sinais.push("mais alunos marcaram a "+altTop+" ("+nTop+") do que o gabarito, a "+q.gabarito+" ("+(escolhas[q.gabarito]||0)+")");
    if(compartilhaCerteza >= CONFIG.erroComCertezaSuspeito) sinais.push(Math.round(compartilhaCerteza*100)+"% da turma errou dizendo ter certeza");
    if(!sinais.length) return;
    const sinalizacoes = (q.sinalizacoes||[]).length;
    lista.push({ q, alunos, taxa: pct(acertos, alunos), certeza: Math.round(compartilhaCerteza*100), altTop, sinais, sinalizacoes,
                 pontos: compartilhaCerteza + (sinais.length>1 ? 0.5 : 0.25) + 0.1*sinalizacoes });
  });
  return lista.sort((a,b)=>b.pontos-a.pontos);
}
/* ---------- O QUE MAIS CAI NA PROVA (incidência na banca) -----------------
   As provas reais que estão no banco dizem, assunto por assunto, o que a
   banca cobra — e quanto. Cruzado com o acerto de cada pessoa, isso vira a
   pergunta que interessa na reta final: "o que cai muito E eu ainda erro?".

   incidenciaNaBanca(banca) conta as questões REAIS daquela banca (anuladas
   incluídas: a banca cobrou o tema, só errou a questão) por assunto e por
   grande área, e em quantos anos diferentes cada assunto apareceu.

   prioridadesDeEstudo(usuarioId, banca) dá uma nota de prioridade a cada
   assunto cobrado:
       prioridade = (fatia da prova que o assunto ocupa) × (1 − acerto estimado)
   O acerto estimado é "puxado" para o acerto geral da pessoa quando há
   poucas respostas no assunto (média com CONFIG.incidencia.respostasDePeso
   respostas imaginárias no acerto geral): 1 erro em 1 questão não pode
   virar "0% de acerto, prioridade máxima". Assunto nunca respondido entra
   com o acerto geral — a pessoa não sabe se sabe, e a prova cobra. */
let _cacheIncidencia = null;
function bancaDeReferencia(){ return (db.configGeral && db.configGeral.bancaFoco) || CONFIG.bancaFoco; }
/* Passando TODAS_AS_PROVAS no lugar da banca, a conta olha todas as provas
   reais de residência do banco (o cronograma do 6º ano usa isso: o que mais
   cai no conjunto das provas, não só numa instituição). */
const TODAS_AS_PROVAS = "*";
function incidenciaNaBanca(banca){
  banca = banca || bancaDeReferencia();
  if(_cacheIncidencia && _cacheIncidencia.geracao===geracaoDoConteudo() && _cacheIncidencia.banca===banca) return _cacheIncidencia.r;
  const daProva = banca===TODAS_AS_PROVAS ? (q=>!ehConsolidacao(q) && !q.grupoId) : (q=>q.real && q.banca===banca);
  const reais = db.questoes.filter(q=>daProva(q) && q.status!=="desatualizada");
  const porAssunto = {}, porArea = {}, anos = new Set();
  reais.forEach(q=>{
    anos.add(q.ano);
    const a = porAssunto[q.assuntoId] = porAssunto[q.assuntoId] || { assuntoId:q.assuntoId, areaId:q.areaId, n:0, anos:new Set() };
    a.n++; a.anos.add(q.ano);
    porArea[q.areaId] = (porArea[q.areaId]||0) + 1;
  });
  const r = { banca, total: reais.length, anos: [...anos].sort(), porAssunto, porArea };
  _cacheIncidencia = { geracao:geracaoDoConteudo(), banca, r };
  return r;
}
function acertoGeralDoUsuario(usuarioId){
  const rs = primeirasRespostas(usuarioId);
  return { total: rs.length, acertos: rs.filter(r=>r.correta).length,
           taxa: rs.length ? rs.filter(r=>r.correta).length/rs.length : CONFIG.incidencia.acertoPresumido };
}
/* A sessão recomendada pede as prioridades duas vezes (pesos e "o que mais
   cai"), e cada pedido refazia o desempenho por assunto. Cache por geração
   do db (as respostas mudam a conta), pessoa e banca; devolve cópia da
   lista para quem ordenar no lugar não estragar o cache. */
let _cachePrioridades = null;
function prioridadesDeEstudo(usuarioId, banca){
  banca = banca || bancaDeReferencia();
  const chave = _geracaoDb + "|" + usuarioId + "|" + banca;
  if(!_cachePrioridades || _cachePrioridades.chave !== chave) _cachePrioridades = { chave, lista: _calcularPrioridadesDeEstudo(usuarioId, banca) };
  return _cachePrioridades.lista.slice();
}
function _calcularPrioridadesDeEstudo(usuarioId, banca){
  const inc = incidenciaNaBanca(banca);
  if(!inc.total) return [];
  const geral = acertoGeralDoUsuario(usuarioId);
  const minhas = {};
  desempenhoPorAssunto(usuarioId).forEach(d=>{ minhas[d.assuntoId] = d; });
  const lista = Object.values(inc.porAssunto).map(a=>{
    const m = minhas[a.assuntoId] || { total:0, acertos:0 };
    const acertoEstimado = m.total ? m.acertoEstimado : geral.taxa;
    const fatia = a.n / inc.total;
    return {
      assuntoId: a.assuntoId, areaId: a.areaId, questoesNaProva: a.n, anosQueCaiu: a.anos.size,
      fatia, respondidas: m.total, acertos: m.acertos, taxa: m.total ? pct(m.acertos, m.total) : null,
      acertoEstimado, prioridade: fatia * (1 - acertoEstimado),
    };
  });
  const max = Math.max(...lista.map(x=>x.prioridade), 1e-9);
  lista.forEach(x=>{ x.prioridadeRelativa = x.prioridade/max; });
  return lista.sort((a,b)=>b.prioridade-a.prioridade);
}
/* Peso de cada assunto na montagem da sessão recomendada: 1 para quem não
   cai na prova, até 1 + CONFIG.incidencia.pesoNaSessao para o assunto de
   maior prioridade. Não tira nada do bloco atual — só muda a ORDEM em que os
   assuntos do bloco são visitados, então o que cai muito e a pessoa erra
   aparece primeiro. */
function pesosDeIncidencia(usuarioId){
  const extra = CONFIG.incidencia.pesoNaSessao;
  const mapa = {};
  if(!extra) return mapa;
  prioridadesDeEstudo(usuarioId).forEach(p=>{ mapa[p.assuntoId] = 1 + extra*p.prioridadeRelativa; });
  return mapa;
}
function assuntosQueMaisCaem(usuarioId){
  return new Set(prioridadesDeEstudo(usuarioId).slice(0, CONFIG.incidencia.topParaDestacar).map(p=>p.assuntoId));
}

/* ---------- SE A PROVA FOSSE HOJE (estimativa de nota) --------------------
   A prova da banca tem uma proporção de questões por grande área (a média
   das provas reais do banco). A nota esperada é essa proporção aplicada ao
   acerto da pessoa em cada área:
       nota = Σ (fatia da área na prova) × (acerto estimado na área)
   com o mesmo "puxão" para o acerto geral quando a área tem poucas
   respostas. A faixa (mais ou menos) é o erro-padrão dessa conta: com
   poucas respostas ela é larga, e a tela diz isso em vez de fingir precisão.
   Só aparece a partir de CONFIG.incidencia.minRespostasParaNota questões diferentes respondidas. */
function estimativaDeNota(usuarioId, banca){
  const inc = incidenciaNaBanca(banca);
  const geral = acertoGeralDoUsuario(usuarioId);
  if(!inc.total || geral.total < CONFIG.incidencia.minRespostasParaNota) return null;
  const principal = notaDasRespostas(inc, primeirasRespostas(usuarioId), geral.taxa);
  /* Simulado × estudo lado a lado: no simulado há relógio, cansaço e a prova
     inteira de uma vez — a nota de lá é a que mais se parece com a do dia.
     Cada lado conta a primeira resposta DE CADA QUESTÃO naquele contexto. */
  const sim = primeirasRespostas(usuarioId, r=>r.origem==="simulado");
  const est = primeirasRespostas(usuarioId, r=>r.origem!=="simulado");
  const min = CONFIG.incidencia.minRespostasSimuladoParaNota;
  return Object.assign({ banca: inc.banca, anos: inc.anos, respostas: geral.total }, principal, {
    simulado: sim.length >= min ? Object.assign({respostas: sim.length}, notaDasRespostas(inc, sim, geral.taxa)) : null,
    estudo: sim.length >= min && est.length >= CONFIG.incidencia.minRespostasParaNota ? Object.assign({respostas: est.length}, notaDasRespostas(inc, est, geral.taxa)) : null,
    faltamParaSimulado: sim.length >= min ? 0 : min - sim.length,
  });
}
function notaDasRespostas(inc, respostas, taxaGeral){
  const k = CONFIG.incidencia.respostasDePeso;
  let nota = 0, variancia = 0;
  const areas = db.taxonomia.areas.map(area=>{
    const rs = respostas.filter(r=>r.areaId===area.id);
    const acertos = rs.filter(r=>r.correta).length;
    // a área tem mais respostas que o assunto: a janela das "últimas" é o dobro
    const ult = rs.slice(-2*CONFIG.incidencia.questoesRecentes);
    const p = acertoEstimadoDoRecorte({total:rs.length, acertos, recente:{total:ult.length, acertos:ult.filter(r=>r.correta).length}}, taxaGeral);
    const fatia = (inc.porArea[area.id]||0) / inc.total;
    nota += fatia * p;
    variancia += fatia*fatia * p*(1-p) / (rs.length + k);
    return { areaId: area.id, nome: area.nome, fatia, respondidas: rs.length, taxa: rs.length ? pct(acertos, rs.length) : null, acertoEstimado: p,
             pontos: fatia * p * 100 };
  });
  const ep = Math.sqrt(variancia);
  return { nota: Math.round(nota*100),
           minimo: Math.max(0, Math.round((nota - 1.96*ep)*100)), maximo: Math.min(100, Math.round((nota + 1.96*ep)*100)), areas };
}

/* ---------- a prova-alvo e o prazo da revisão ----------
   Só tem prova-alvo quem está no 6º ano ou é Formado(a) (CONFIG.provaAlvo.anos).
   Sem data marcada vale o 1º de dezembro — o próximo que ainda não passou —,
   e a pessoa pode trocar pela data exata da primeira prova importante
   (usuario.provaAlvoData). Do 3º ao 5º ano, e para quem não informou o ano,
   não há prova-alvo: a data seria um palpite, e a plataforma prefere não ter
   a data a ter uma que não é da pessoa. */
function temProvaAlvo(usuario){
  return !!usuario && CONFIG.provaAlvo.anos.includes(usuario.anoFaculdade);
}
function dataISOValida(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return false;
  const d = new Date(iso + "T00:00:00");
  return !isNaN(d) && dataLocalISO(d) === iso;
}
/* { data, exata, dias } — `exata` quando é a data que a pessoa escolheu;
   `dias` é quanto falta (0 = hoje). Data exata que já passou volta ao padrão.
   Devolve null para quem não tem prova-alvo. */
function provaAlvoDoUsuario(usuario){
  if(!temProvaAlvo(usuario)) return null;
  const hoje = hojeISO();
  if(dataISOValida(usuario.provaAlvoData) && usuario.provaAlvoData >= hoje){
    return { data: usuario.provaAlvoData, exata: true, dias: diasEntre(hoje, usuario.provaAlvoData) };
  }
  const p = x => String(x).padStart(2, "0");
  const doAno = ano => ano + "-" + p(CONFIG.provaAlvo.mes) + "-" + p(CONFIG.provaAlvo.dia);
  const ano = +hoje.slice(0, 4);
  const data = doAno(ano) >= hoje ? doAno(ano) : doAno(ano + 1);
  return { data, exata: false, dias: diasEntre(hoje, data) };
}
/* "faltam 58 dias" / "faltam cerca de 14 meses": o número exato de dias a três
   anos de distância é falsa precisão. */
function tempoParaProvaAlvo(dias){
  if(dias === 0) return "é hoje";
  if(dias <= 100) return "falta" + (dias === 1 ? " 1 dia" : "m " + dias + " dias");
  const meses = Math.round(dias / 30.4);
  return "faltam cerca de " + (meses >= 24 ? Math.round(meses / 12) + " anos" : meses + " meses");
}
/* O intervalo de revisão (dias), sem passar de uma fração do tempo que falta
   para a prova-alvo (CONFIG.revisaoPelaProva) e sem baixar do piso. Sem
   prova-alvo, devolve o intervalo como veio. */
function limitarIntervaloPelaProva(usuarioId, intervalo){
  const cfg = CONFIG.revisaoPelaProva;
  if(!cfg || !cfg.ligado) return intervalo;
  const alvo = provaAlvoDoUsuario(getUsuario(usuarioId));
  if(!alvo) return intervalo;
  const teto = Math.max(CONFIG.intervaloMinimoRevisao, Math.round(alvo.dias * cfg.fracaoDoPrazo));
  return Math.min(intervalo, teto);
}
