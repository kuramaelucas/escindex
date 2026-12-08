/* codigo/05c-cronogramas-de-sessao.js — Motor de estudos (seção 4), parte 3: a sessão de quem não segue calendário, o cronograma de Formados e o do 6º ano (dificuldade por assunto, sessão do dia).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* SESSÃO SEM CALENDÁRIO. Quem não segue bloco nenhum (o formado sem grupo, ou
   quem está num grupo que existe só para dividir questões) não tem "matéria
   do momento": a sessão é 40% revisão espaçada (o que errou e o que já
   venceu, sem repetir o que domina) e o resto é questão que a pessoa ainda
   não viu, com os assuntos de maior prioridade (o que mais cai e ela mais
   erra) vindo antes. */
/* CRONOGRAMA DE FORMADOS (CONFIG.cronogramaFormado). A sessão de quem é
   Formado(a): cada assunto anda sozinho por três FASES, cada uma com mais
   questão difícil que a anterior (`fases`: 50/35/15, 35/50/15 e 15/50/35 de
   fácil/média/difícil). Nenhuma fase é "só fácil": quem sabe o assunto vê
   questão difícil desde o começo e sobe rápido; quem não sabe fica na
   mistura mais leve até acertar. QUAIS assuntos vêm da trilha (05e), na
   ordem da demanda nas provas × pré-requisitos (a antiga cota por grande
   área saiu na fusão com a trilha). */
function cronogramaDeFormado(usuario){
  const c = CONFIG.cronogramaFormado;
  return c && usuario && c.anos.includes(usuario.anoFaculdade) ? c : null;
}
const ROTULO_NIVEL_FORMADO = ["fácil", "média", "difícil"];
let _cacheFasesFormado = null;
/* FASE DE CADA ASSUNTO, refeita do histórico (nada a guardar, nada a
   sincronizar). Só a PRIMEIRA resposta de cada questão conta: a revisão traz
   de volta justamente o que a pessoa errou e puxaria a fase para baixo por
   construção. Acerto no chute conta como erro (é lacuna, não domínio). Sobe
   de fase quem acerta as `amostraRapida` primeiras daquela fase (100%) ou,
   com `amostraMinima` respostas, quem acerta a régua do ritmo escolhido das
   últimas `janela`. Passou da última: assunto concluído, sai das questões
   novas e consolida na trilha, 05e (os erros dele seguem na revisão espaçada). */
function fasesDosAssuntosFormado(usuarioId){
  const regua = reguaDoFormado(getUsuario(usuarioId));
  const chave = usuarioId+"|"+_geracaoDb+"|"+db.respostas.length+"|"+regua.join(",");
  if(_cacheFasesFormado && _cacheFasesFormado.chave === chave) return _cacheFasesFormado.mapa;
  const c = CONFIG.cronogramaFormado, mapa = {}, vistas = new Set();
  const quando = r => r.respondidaEm || ((r.data || "")+"T12");
  // a ordem do histórico decide a fase; a nuvem pode trazer respostas antigas depois das novas
  const minhas = db.respostas.filter(r=>r.usuarioId===usuarioId && r.assuntoId).sort((a,b)=>quando(a).localeCompare(quando(b)));
  minhas.forEach(r=>{
    if(vistas.has(r.questaoId)) return;
    vistas.add(r.questaoId);
    // o assunto ATUAL da questão: reclassificada depois da resposta, ela passa a contar no assunto novo (é ele que a sessão sorteia)
    const q = getQuestao(r.questaoId), assunto = (q && q.assuntoId) || r.assuntoId;
    const e = mapa[assunto] || (mapa[assunto] = faseVaziaFormado());
    e.total++; e.ultimaData = r.data || e.ultimaData;
    if(e.fase >= c.fases.length) return;
    e.naFase.push(!!r.correta && r.confianca !== "chute");
    if(q) e.porNivel[nivelProprioDaQuestao(q, usuarioId)]++;
    if(passouDaFaseFormado(e.naFase, e.fase, regua)){ e.fase++; e.naFase = []; e.porNivel = [0,0,0]; }
  });
  Object.values(mapa).forEach(e=>{ e.concluido = e.fase >= c.fases.length; e.acertosNaFase = e.naFase.filter(Boolean).length; });
  _cacheFasesFormado = { chave, mapa };
  return mapa;
}
function faseVaziaFormado(){ return { fase:0, total:0, naFase:[], porNivel:[0,0,0], acertosNaFase:0, concluido:false, ultimaData:"" }; }
/* Ritmo escolhido pelo aluno (Estudar > Ritmo das fases) e a régua de cada fase. */
function ritmoDoFormado(usuario){
  const r = usuario && usuario.reguaFormado;
  return CONFIG.cronogramaFormado.reguas[r] ? r : "padrao";
}
function reguaDoFormado(usuario){
  const c = CONFIG.cronogramaFormado, base = c.reguas[ritmoDoFormado(usuario)].acerto;
  return c.ajusteDaReguaPorFase.map(a => Math.round((base + a)*100)/100);
}
function passouDaFaseFormado(lista, fase, regua){
  const c = CONFIG.cronogramaFormado, n = lista.length;
  if(n === c.amostraRapida && lista.every(Boolean)) return true;      // 100% de saída: não precisa esperar a amostra
  if(n < c.amostraMinima) return false;
  const ultimas = lista.slice(-c.janela);
  return ultimas.filter(Boolean).length / ultimas.length >= regua[fase];
}
/* MENOS RETORNO (Formado). Quem faz ~200 questões por semana acumula revisão
   mais rápido do que consegue fazer: medido no simulador, a fila vencida era
   toda de ACERTOS antigos voltando em 30 e 60 dias — os erros a sessão dava
   conta — e era ela que empurrava a fatia de revisão para cima, tirando
   questão nova. Para o formado, que precisa cobrir o banco: acerto COM
   CERTEZA sai da revisão (é a melhor prova de que sabe); num assunto
   consolidado na trilha, sai qualquer acerto. Erro e chute sempre voltam;
   acerto na dúvida volta enquanto o assunto não está consolidado. */
function dispensadaDaRevisaoFormado(usuarioId, questaoId){
  if(!cronogramaDeFormado(getUsuario(usuarioId))) return false;
  const rs = respostasDaQuestao(usuarioId, questaoId), ultima = rs[rs.length-1];
  if(!ultima || !acertoFirme(ultima)) return false;
  if(ultima.confianca === "certeza") return true;
  const q = getQuestao(questaoId); if(!q) return false;
  // consolidado = o que a trilha diz (fases, regra da trilha, pulado; reaberto não conta); sem trilha, passou das fases
  const t = trilhaDeFormado(usuarioId), it = t && t.itens.find(x => x.id === q.assuntoId);
  return t ? !!(it && it.consolidado) : faseDoAssuntoFormado(usuarioId, q.assuntoId).concluido;
}
function faseDoAssuntoFormado(usuarioId, assuntoId){ return fasesDosAssuntosFormado(usuarioId)[assuntoId] || faseVaziaFormado(); }
/* Qual dificuldade vem agora num assunto: sorteada com peso igual ao que
   falta para cada nível chegar à mistura da fase (fácil/média/difícil já
   respondidas nesta fase + as já postas nesta sessão). A primeira questão da
   fase sai na proporção exata da mistura e as seguintes corrigem o desvio —
   se fosse sempre "a mais atrasada", toda fase começaria pelo mesmo nível e,
   com poucas questões por assunto, a proporção nunca fecharia. Nível sem
   questão nova disponível fica de fora. */
function proximoNivelDaFase(fase, jaFeitas, disponiveis, sorteio){
  const mistura = CONFIG.cronogramaFormado.fases[fase];
  const n = jaFeitas.reduce((s,x)=>s+x, 0) + 1;
  const pesos = [0,1,2].map(l => disponiveis[l] ? Math.max(0, mistura[l]*n - jaFeitas[l]) : 0);
  let total = pesos.reduce((s,x)=>s+x, 0);
  if(!total){   // só sobrou nível acima da cota: vai o de mistura maior entre os disponíveis
    [0,1,2].forEach(l=>{ pesos[l] = disponiveis[l] ? mistura[l] : 0; });
    total = pesos.reduce((s,x)=>s+x, 0);
    if(!total) return null;
  }
  let r = (sorteio || Math.random)() * total;
  for(const l of [0,1,2]){ if(pesos[l] > 0 && (r -= pesos[l]) < 0) return l; }
  return [2,1,0].find(l => pesos[l] > 0);
}
/* Fatia da sessão que é revisão: pouca no começo (quem acabou de chegar tem
   pouco a rever). Quem faz muitas questões por semana acumula revisões
   vencidas mais rápido do que a fatia fixa as devolve; com a fila grande
   (`filaVencida`) a fatia sobe, e a tela diz isso. */
function fracaoRevisaoFormado(usuarioId, filaVencida){
  const c = CONFIG.cronogramaFormado;
  const feitas = db.respostas.filter(r=>r.usuarioId===usuarioId).length;
  const degrau = c.revisaoPorRespostas.find(([ate]) => feitas < ate);
  if(degrau) return degrau[1];
  return filaVencida >= c.filaQueAceleraRevisao ? c.revisaoComFilaGrande : CONFIG.revisaoSemCalendario;
}
function montarSessaoDeFormado(usuario, tamanho){
  const usuarioId = usuario.id, c = CONFIG.cronogramaFormado;
  const partes = partesDaRevisaoEspacada(usuarioId);
  const nRevisao = Math.round(tamanho * fracaoRevisaoFormado(usuarioId, partes.erros.length + partes.decaimentos.length));
  const itens = [...partes.erros, ...partes.decaimentos].slice(0, nRevisao).map(v=>({questaoId:v.questao.id,
    origem: v.motivo==="erro" ? "revisao_erro" : "revisao_decaimento",
    motivo: v.motivo==="erro" ? "Revisão espaçada — erro/chute anterior" : "Revisão espaçada — já faz tempo desde o último acerto"}));
  const usados = new Set(itens.map(it=>it.questaoId));
  const fases = fasesDosAssuntosFormado(usuarioId);
  const faseDe = a => fases[a] || faseVaziaFormado();
  /* QUAIS assuntos: a trilha (05e) — os "em estudo", na ordem da fila (o que
     mais cai e o que é base vem antes); os outros só entram se esses não
     bastarem, e o consolidado por último. Sem o arquivo da trilha, valem
     todos os assuntos ainda não concluídos. QUAL dificuldade: a fase de cada
     assunto (proximoNivelDaFase). */
  const trilha = trilhaDeFormado(usuarioId);
  const itemDaTrilha = {}; if(trilha) trilha.itens.forEach(it => { itemDaTrilha[it.id] = it; });
  const consolidado = id => trilha ? !!(itemDaTrilha[id] && itemDaTrilha[id].consolidado && !itemDaTrilha[id].misc) : faseDe(id).concluido;
  const raro = id => !!(trilha && itemDaTrilha[id] && itemDaTrilha[id].misc);
  /* Duas passadas: primeiro as questões fora dos conjuntos dos resumos; as do
     conjunto (questoesReservadasDaSessao, 05g) só depois que aquelas acabarem. */
  let assuntos = {};
  const montarAssuntos = lista => {
    assuntos = {};
    lista.forEach(q=>{
      if(usados.has(q.id) || respondidaNoAnoLetivo(usuarioId, q.id)) return;
      const a = assuntos[q.assuntoId] || (assuntos[q.assuntoId] = { id:q.assuntoId, niveis:[[],[],[]], naSessao:[0,0,0], postas:0 });
      a.niveis[nivelProprioDaQuestao(q)].push(q);
    });
    Object.values(assuntos).forEach(a=>{ a.niveis = a.niveis.map(l=>embaralhar(l)); });
  };
  montarAssuntos(questoesDaSessaoRecomendada(usuarioId));
  const tirar = (a, motivoExtra) => {
    const e = faseDe(a.id), fase = Math.min(e.fase, c.fases.length - 1);   // reaberto depois de concluir: mistura da última fase
    const feitas = e.porNivel.map((n,l)=>n + a.naSessao[l]);
    const nivel = proximoNivelDaFase(fase, feitas, a.niveis.map(l=>l.length));
    if(nivel === null) return false;
    const q = a.niveis[nivel].pop();
    a.naSessao[nivel]++; a.postas++; usados.add(q.id);
    itens.push({questaoId:q.id, origem:"nao_vista", motivo: motivoFormado(e, a.id, nivel) + (motivoExtra || "")});
    return true;
  };
  // miscelânea (05e): assunto com pouquíssimas questões entra raramente, sorteado à parte — nunca vira grupo visível
  if(trilha){
    const pool = Object.values(assuntos).filter(a => raro(a.id));
    let vagas = 0; for(let i = itens.length; i < tamanho; i++) if(Math.random() < c.miscelania.chance) vagas++;
    sortearComPeso(pool, pool.length, () => 1).slice(0, vagas).forEach(a => {
      const q = a.niveis.flat()[0]; if(!q) return;
      a.niveis = a.niveis.map(l => l.filter(x => x.id !== q.id)); a.postas++; usados.add(q.id);
      itens.push({questaoId:q.id, origem:"nao_vista", motivo:"Miscelânea — "+nomeAssunto(a.id)+" tem poucas questões no banco, então aparece só de vez em quando"});
    });
  }
  // dentro de cada grupo: na trilha, quanto mais acima na fila, mais peso; fora dela, o novo, o que mais cai e a pessoa erra, e o que não aparece há semanas
  const pesoInc = pesosDeIncidencia(usuarioId), hoje = hojeISO();
  const emEstudo = trilha ? trilha.emEstudo.map(it => it.id) : [];
  const lugar = {}; emEstudo.forEach((id, i) => { lugar[id] = i; });
  const peso = a => {
    if(a.id in lugar) return 1 + 1.5 * (1 - lugar[a.id] / Math.max(1, emEstudo.length));
    const e = faseDe(a.id), espera = e.ultimaData ? Math.min(c.esperaMaxima, 1 + diasEntre(e.ultimaData, hoje)/7) : 1;
    return (e.total ? 1 : c.pesoAssuntoNovo) * (pesoInc[a.id] || 1) * espera;
  };
  const rodadas = sufixo => {
    const todos = Object.values(assuntos).filter(a => !raro(a.id));
    const grupos = (trilha
      ? [[todos.filter(a => a.id in lugar), " · na sua trilha"], [todos.filter(a => !(a.id in lugar) && !consolidado(a.id)), " · fora da trilha (os assuntos em estudo não bastaram)"], [todos.filter(a => consolidado(a.id)), " · assunto já consolidado (faltou questão nos outros)"]]
      : [[todos.filter(a => !consolidado(a.id)), ""], [todos.filter(a => consolidado(a.id)), " · assunto já concluído (faltou questão nos outros)"]])
      .map(([lista, extra]) => [lista, extra + sufixo]);
    // rodadas: uma questão por assunto por vez, até o teto de `maxPorAssunto`; no último grupo, o teto some (banco quase todo respondido)
    grupos.forEach(([lista, extra], g) => {
      const fila = sortearComPeso(lista, lista.length, peso);
      for(const teto of g === grupos.length - 1 ? [c.maxPorAssunto, Infinity] : [c.maxPorAssunto]){
        let andou = true;
        while(itens.length < tamanho && andou){
          andou = false;
          for(const a of fila){ if(itens.length >= tamanho) break; if(a.postas < teto && tirar(a, extra)) andou = true; }
        }
      }
    });
  };
  rodadas("");
  if(itens.length < tamanho){ montarAssuntos(questoesReservadasDaSessao(usuarioId)); rodadas(MOTIVO_DO_CONJUNTO_DO_RESUMO); }
  if(itens.length < tamanho){
    const sobra = questoesParaEstudo(usuarioId).filter(q=>!usados.has(q.id));
    embaralharSemRepetir(usuarioId, sobra).slice(0, tamanho - itens.length).forEach(q=>itens.push({questaoId:q.id, origem:"complemento", motivo:"Complemento — você já respondeu quase tudo do banco"}));
  }
  return embaralhar(itens);
}
function motivoFormado(e, assuntoId, nivel){
  const total = CONFIG.cronogramaFormado.fases.length, rotulo = " · questão "+ROTULO_NIVEL_FORMADO[nivel];
  if(!e.total) return "Exploração — "+nomeAssunto(assuntoId)+" é novo para você · fase 1 de "+total+rotulo;
  return "Fase "+(e.fase+1)+" de "+total+" — "+nomeAssunto(assuntoId)+": "+e.acertosNaFase+" "+flexionar(e.acertosNaFase, "acerto(s)")+" em "+e.naFase.length+" nesta fase"+rotulo;
}
const pctFormado = x => Math.round(x*100)+"%";
/* O que a tela diz: a regra (com os números do CONFIG) e em que ponto a pessoa está. */
function explicacaoCronogramaFormado(usuario){
  const c = cronogramaDeFormado(usuario); if(!c) return "";
  // um conjunto só: chamar questoesParaEstudo por assunto custava ~300 ms a cada abertura do Estudar
  const naoVistas = new Set(), comQuestao = new Set(), areas = new Set(), areaDoAssunto = {};
  questoesParaEstudo(usuario.id).forEach(q=>{ comQuestao.add(q.assuntoId); areas.add(q.areaId); areaDoAssunto[q.assuntoId] = q.areaId; if(!jaFoiRespondida(usuario.id, q.id)) naoVistas.add(q.assuntoId); });
  const fases = fasesDosAssuntosFormado(usuario.id);
  const ids = [...comQuestao], porFase = c.fases.map(()=>0);
  let explorados = 0, concluidos = 0, esgotados = 0;
  // por área: onde cada matéria está ("CM: 12 na fase 2, 3 concluídos"), para a pessoa ver o que ficou para trás
  const daArea = {};
  ids.forEach(a=>{ const e = fases[a], d = daArea[areaDoAssunto[a]] = daArea[areaDoAssunto[a]] || { fases: c.fases.map(()=>0), concluidos: 0, novos: 0 };
    if(e && e.total) explorados++; else d.novos++;
    if(e && e.concluido){ concluidos++; d.concluidos++; }
    else if(!naoVistas.has(a)) esgotados++;
    else if(e && e.total){ porFase[e.fase]++; d.fases[e.fase]++; } });
  const textoDasAreas = [...areas].map(k=>{ const d = daArea[k] || { fases:[], concluidos:0, novos:0 };
    return nomeArea(k)+" — "+[...d.fases.map((n,i)=> n ? "fase "+(i+1)+": "+n : ""), d.concluidos ? "passaram das fases: "+d.concluidos : "", d.novos ? "ainda não vistos: "+d.novos : ""].filter(Boolean).join(", "); }).join("; ");
  const partes = partesDaRevisaoEspacada(usuario.id);
  const fila = partes.erros.length + partes.decaimentos.length;
  const fracao = fracaoRevisaoFormado(usuario.id, fila);
  const aviso = fracao > CONFIG.revisaoSemCalendario ? " Como há "+fila+" revisões vencidas, a fatia subiu para "+pctFormado(fracao)+" até a fila baixar." : "";
  const t = trilhaDeFormado(usuario.id);
  const trilhaTxt = t ? "Quais assuntos: a sua trilha, com "+t.emEstudo.length+" "+plural(t.emEstudo.length,"assunto","assuntos")+" em estudo agora e "+t.consolidados+" de "+t.total+" consolidados — os que mais caem nas provas e os que servem de base para outros vêm primeiro, e um assunto só abre depois que o que ele exige foi consolidado (Ver minha trilha). " : "";
  const misturas = c.fases.map((m,i)=>"fase "+(i+1)+": "+m.map(pctFormado).join("/")).join(", ");
  return "Cronograma de formado(a): cada assunto que você estuda passa por "+c.fases.length+" fases, com cada vez mais questão difícil ("+misturas+" de fácil/média/difícil). "+
    "O assunto sobe de fase pela sua taxa de acerto nas questões novas dele: acertar as "+c.amostraRapida+" primeiras já sobe; senão, com "+c.amostraMinima+" respostas, sobe quem acerta "+reguaDoFormado(usuario).map(pctFormado).join(", ")+" (fase 1, 2, 3) das últimas "+c.janela+" — ritmo "+c.reguas[ritmoDoFormado(usuario)].nome+" ("+c.reguas[ritmoDoFormado(usuario)].como+"), que você muda em Ritmo das fases. "+
    "Acerto no chute conta como erro e a revisão não muda a fase. Passar da última fase consolida o assunto na trilha: ele sai das questões novas e libera os que dependem dele (volta se esfriar). "+
    "Para sobrar tempo para o banco inteiro, a revisão traz de volta só o que você errou, chutou ou acertou na dúvida: acerto com certeza não volta, e no assunto consolidado nenhum acerto volta. "+trilhaTxt+
    "Hoje: "+explorados+" de "+ids.length+" assuntos explorados · "+porFase.map((n,i)=>"fase "+(i+1)+": "+n).join(" · ")+" · passaram das fases: "+concluidos+(esgotados ? " · sem questão nova: "+esgotados : "")+". Por área: "+textoDasAreas+". "+
    "A fatia de revisão cresce com o que você já respondeu ("+pctFormado(fracao)+" agora)."+aviso;
}
/* RITMO DAS FASES. A janela explica, para o aluno, o que é uma fase, o que
   vale em qualquer ritmo e, para cada ritmo, como funciona, quando escolher e
   o cuidado — e quantas subidas de fase a troca causaria agora (a fase é
   refeita do histórico, então trocar o ritmo vale também para o passado). */
function abrirRitmoDoFormado(){
  const u = usuarioAtual(), c = CONFIG.cronogramaFormado, atual = ritmoDoFormado(u);
  const contar = ritmo => { const antes = u.reguaFormado; u.reguaFormado = ritmo;
    const m = fasesDosAssuntosFormado(u.id), n = Object.values(m).filter(e=>e.total).reduce((s,e)=>s + e.fase, 0);
    if(antes === undefined) delete u.reguaFormado; else u.reguaFormado = antes; return n; };
  const agora = contar(atual);
  const nomes = ["fácil", "média", "difícil"];
  const fases = c.fases.map((m,i)=>`<li><strong>Fase ${i+1}</strong>: ${m.map((x,l)=>pctFormado(x)+" "+nomes[l]).join(", ")}</li>`).join("");
  abrirModalTitulado("Ritmo das fases", `
    <p class="text-sm">Cada assunto passa por ${c.fases.length} fases, e cada uma traz mais questão difícil que a anterior:</p>
    <ul class="text-sm">${fases}</ul>
    <p class="text-sm">O <strong>ritmo</strong> decide quanto você precisa acertar nas questões novas de um assunto para ele mudar de fase. Passar da última consolida o assunto na sua trilha: ele sai das questões novas e libera os assuntos que dependem dele.</p>
    <p class="text-xs muted">Em qualquer ritmo: acertar as ${c.amostraRapida} primeiras da fase já sobe; fora isso, vale a taxa das últimas ${c.janela}, a partir de ${c.amostraMinima} respostas na fase; acerto no chute conta como erro; a revisão não muda a fase; um assunto não mexe nos outros; e a fase ${c.fases.length}, por ter mais difícil, pede 5 pontos a menos.</p>
    ${Object.entries(c.reguas).map(([id, r])=>{ const regua = c.ajusteDaReguaPorFase.map(a=>pctFormado(r.acerto+a)).join(", ");
      const dif = contar(id) - agora;
      return `<label class="card-flat mt-1 flex gap-1" style="align-items:flex-start"><input type="radio" name="ritmoFormado" value="${id}" ${id===atual?"checked":""} style="margin-top:.3em">
        <span class="text-sm"><strong>${escapeHtml(r.nome)}</strong> — ${regua} (fase 1, 2, 3)${id===atual ? ` <span class="badge badge-accent">seu ritmo</span>` : ""}<br>
        <span><strong>Como funciona:</strong> ${escapeHtml(r.como)}.</span><br>
        <span><strong>Quando escolher:</strong> ${escapeHtml(r.quando)}.</span><br>
        <span class="muted"><strong>Cuidado:</strong> ${escapeHtml(r.cuidado)}.</span>
        ${dif ? `<br><span class="text-xs muted">Com o que você já respondeu, ${Math.abs(dif)} ${flexionar(Math.abs(dif), dif>0?"subida(s)":"descida(s)")} de fase na hora.</span>` : ""}</span></label>`; }).join("")}
    <p class="text-xs muted mt-2">Trocar recalcula as fases com o que você já respondeu, sem perder nada. A escolha fica guardada e vale nos outros aparelhos em que você entrar.</p>
    <div class="flex gap-1 mt-3 quebra"><button class="btn btn-primary" onclick="salvarRitmoDoFormado()">Salvar</button><button class="btn btn-secondary" onclick="fecharModal()">Cancelar</button></div>`);
}
function salvarRitmoDoFormado(){
  const marcado = document.querySelector('input[name="ritmoFormado"]:checked');
  if(!marcado) return;
  const u = usuarioAtual();
  // o padrão não se grava: acompanha o padrão se ele mudar
  if(marcado.value === "padrao") delete u.reguaFormado; else u.reguaFormado = marcado.value;
  saveState(); fecharModal();
  toast("Ritmo das fases: "+CONFIG.cronogramaFormado.reguas[ritmoDoFormado(u)].nome+".");
  render();
}
function montarSessaoSemCalendario(usuario, tamanho){
  if(cronogramaDeFormado(usuario)) return montarSessaoDeFormado(usuario, tamanho);
  const usuarioId = usuario.id;
  const rotulo = q => rotuloProgressao(q, usuario);
  const pesos = pesosDeIncidencia(usuarioId);
  const partes = partesDaRevisaoEspacada(usuarioId);
  const nRevisao = Math.round(tamanho * CONFIG.revisaoSemCalendario);
  const itens = [...partes.erros, ...partes.decaimentos].slice(0, nRevisao).map(v=>({questaoId:v.questao.id,
    origem: v.motivo==="erro" ? "revisao_erro" : "revisao_decaimento",
    motivo: v.motivo==="erro" ? "Revisão espaçada — erro/chute anterior" : "Revisão espaçada — já faz tempo desde o último acerto"}));
  const usados = new Set(itens.map(it=>it.questaoId));
  const naoVistas = questoesDaSessaoRecomendada(usuarioId).filter(q=>!usados.has(q.id) && !respondidaNoAnoLetivo(usuarioId, q.id));
  selecionarComProgressao(naoVistas, tamanho - itens.length, usuario, (p,k)=>selecionarComInterleaving(p, k, pesos))
    .forEach(q=>{ itens.push({questaoId:q.id, origem:"nao_vista", motivo:"Questão que você ainda não viu"+rotulo(q)}); usados.add(q.id); });
  completarComConjuntosDosResumos(usuario, itens, tamanho, usados, () => true, "nao_vista", "Questão que você ainda não viu", (p,k)=>selecionarComInterleaving(p, k, pesos));
  if(itens.length < tamanho){
    // banco quase todo respondido: completa com o que já venceu e, por fim, com qualquer questão
    const sobra = questoesParaEstudo(usuarioId).filter(q=>!usados.has(q.id));
    embaralharSemRepetir(usuarioId, sobra).slice(0, tamanho - itens.length).forEach(q=>itens.push({questaoId:q.id, origem:"complemento", motivo:"Complemento — você já respondeu quase tudo do banco"}));
  }
  return embaralhar(itens);
}

/* CRONOGRAMA DO 6º ANO (CONFIG.cronogramaDoSextoAno). Só vale para quem está
   no ano listado lá; sem ele, a sessão do dia é a recomendada de sempre. */
function cronogramaDoUsuario(usuario){
  const c = CONFIG.cronogramaDoSextoAno;
  const ano = (usuario && usuario.anoFaculdade) || CONFIG.anoFaculdadePadrao;
  return c && c.anos.includes(ano) ? c : null;
}
/* A sessão do dia: as primeiras questões do cronograma pelo sistema atual e,
   passada a cota, as extras de prova de residência. `feitasHoje` é o que a
   pessoa já respondeu hoje; a cota que falta cabe numa sessão só em parte
   (a sessão que cruza a 30ª questão sai metade de cada). */
/* O tema da semana (05i) vem primeiro, até metade da sessão; o resto é a
   sessão de sempre, sem repetir o que o tema já trouxe. */
function montarSessaoDoDia(usuarioId, tamanho, feitasHoje){
  return sessaoComTemaDaSemana(usuarioId, tamanho, n => _montarSessaoDoDiaSemTema(usuarioId, n, feitasHoje));
}
function _montarSessaoDoDiaSemTema(usuarioId, tamanho, feitasHoje){
  const crono = cronogramaDoUsuario(getUsuario(usuarioId));
  if(!crono) return montarSessaoRecomendada(usuarioId, tamanho);
  const noSistema = Math.min(tamanho, Math.max(0, crono.questoesNoSistema - feitasHoje));
  const doSistema = noSistema ? montarSessaoRecomendada(usuarioId, noSistema) : [];
  const usadas = new Set(doSistema.map(it=>it.questaoId));
  // o sistema atual vem primeiro e as extras depois: a ordem é a do cronograma
  const extras = montarSessaoDeProvaReal(usuarioId, tamanho - doSistema.length, usadas);
  return [...doSistema, ...extras];
}
/* Sorteio ponderado sem repetição: cada questão recebe a chave sorteio^(1/peso)
   e vão as de maior chave (peso 11 quase sempre passa na frente de peso 1).
   Diferente do interleaving, que dá uma questão por assunto e dilui a
   prioridade: aqui o assunto que mais cai e em que a pessoa mais erra pode
   trazer várias questões da mesma sessão. */
function sortearComPeso(pool, n, pesoDe){
  return pool.map(q=>({q, chave: Math.pow(Math.random(), 1/Math.max(pesoDe(q), 1e-6))}))
    .sort((a,b)=>b.chave-a.chave).slice(0, n).map(x=>x.q);
}
/* As extras: só questão real de residência, dos assuntos que mais caem nas
   provas do banco e em que a pessoa mais erra (a nota de prioridade de
   prioridadesDeEstudo, que já cruza as duas coisas), sem repetir o que ela
   respondeu há pouco. Se faltar questão desses assuntos, completa com
   qualquer outra de prova real; faltando ainda, com o resto do banco. */
function montarSessaoDeProvaReal(usuarioId, n, excluidas){
  if(n <= 0) return [];
  const crono = cronogramaDoUsuario(getUsuario(usuarioId)) || CONFIG.cronogramaDoSextoAno;
  const prior = {}, pesos = {};
  prioridadesDeEstudo(usuarioId, TODAS_AS_PROVAS).forEach(p=>{ prior[p.assuntoId] = p; pesos[p.assuntoId] = 1 + crono.pesoExtras*p.prioridadeRelativa; });
  const livres = questoesDaSessaoRecomendada(usuarioId).filter(q=>!excluidas.has(q.id));
  const reais = livres.filter(q=>!ehConsolidacao(q));
  const motivo = q => {
    const p = prior[q.assuntoId];
    return "Extra do cronograma — prova de residência" + (p ? ": "+nomeAssunto(q.assuntoId)+" tem "+p.questoesNaProva+" "+plural(p.questoesNaProva,"questão","questões")+" nas provas do banco"+(p.taxa!==null ? " e você acerta "+p.taxa+"%" : " e você ainda não o respondeu") : "");
  };
  const itens = sortearComPeso(semRepeticaoPrematura(usuarioId, reais), n, q=>pesos[q.assuntoId] || 1)
    .map(q=>({questaoId:q.id, origem:"extra_prova", motivo:motivo(q)}));
  if(itens.length < n){
    const ja = new Set([...excluidas, ...itens.map(it=>it.questaoId)]);
    sortearComPeso(questoesReservadasDaSessao(usuarioId).filter(q=>!ja.has(q.id) && !ehConsolidacao(q)), n - itens.length, q=>pesos[q.assuntoId] || 1)
      .forEach(q=>itens.push({questaoId:q.id, origem:"extra_prova", motivo:motivo(q)+MOTIVO_DO_CONJUNTO_DO_RESUMO}));
  }
  if(itens.length < n){
    const ja = new Set(itens.map(it=>it.questaoId));
    const resto = livres.filter(q=>!ja.has(q.id));
    [...embaralharSemRepetir(usuarioId, resto.filter(q=>!ehConsolidacao(q))), ...embaralharSemRepetir(usuarioId, resto.filter(ehConsolidacao))]
      .slice(0, n - itens.length)
      .forEach(q=>itens.push({questaoId:q.id, origem:"extra_prova", motivo:"Extra do cronograma — as provas de residência do banco já foram quase todas respondidas"}));
  }
  return itens;
}
/* O que a tela diz sobre o cronograma e em que ponto do dia a pessoa está. */
function explicacaoCronograma(usuario, feitasHoje){
  const crono = cronogramaDoUsuario(usuario);
  if(!crono) return "";
  const cota = crono.questoesNoSistema;
  return "Cronograma do 6º ano: as primeiras "+cota+" questões do dia seguem o sistema (bloco, revisão e prévia); da "+(cota+1)+"ª em diante só entram questões de prova real de residência, nos assuntos que mais caem no banco e em que você mais erra. "+
    (feitasHoje >= cota ? "Hoje você já passou das "+cota+": o que vier agora é de prova." : "Hoje: "+feitasHoje+" de "+cota+" no sistema.");
}

function montarSessaoRecomendada(usuarioId, tamanho){
  const usuario = getUsuario(usuarioId);
  const grupo = getGrupoDoUsuario(usuario);
  const ferias = periodoDeFerias(usuario);
  if(ferias) return montarSessaoDeFerias(usuario, tamanho, ferias);
  const blocoAtual = getBlocoAtual(usuario);
  if(!blocoAtual) return montarSessaoSemCalendario(usuario, tamanho);
  // com o usuário: sem ele, o ano (calendário oficial) e a ordem dos estágios
  // eram os de quem está logado, e o "próximo bloco" saía de outra sequência
  const blocosGrupo = blocosDoGrupo(grupo, usuario);
  const proximo = getProximoBloco(blocoAtual, blocosGrupo);
  const mistura = misturaEfetiva(usuario);

  const assuntosAtual = assuntoIdsDoBloco(blocoAtual);
  // a revisão considera os blocos já vencidos DESTE ano e também o que o aluno
  // estudou em anos anteriores (essencial no começo do ano letivo)
  const assuntosPassados = assuntosParaRevisao(usuario);
  const assuntosFuturos = proximo ? assuntoIdsDoBloco(proximo) : [];

  const nAtual = Math.round(tamanho*mistura.atual);
  const nRevisao = Math.round(tamanho*mistura.revisaoPassados);
  const nPrevia = Math.max(0, tamanho - nAtual - nRevisao);

  /* A lista de estudo e os assuntos viram Set/variável uma vez só: os filtros
     abaixo passam pelo banco inteiro, e .includes num array dentro deles
     multiplicava o custo pelo número de assuntos do bloco. */
  const paraEstudo = questoesDaSessaoRecomendada(usuarioId);
  const doAtual = new Set(assuntosAtual), doFuturo = new Set(assuntosFuturos);
  const poolAtual = semRepeticaoPrematura(usuarioId, paraEstudo.filter(q=>doAtual.has(q.assuntoId)));
  const pesos = pesosDeIncidencia(usuarioId);
  const destaque = assuntosQueMaisCaem(usuarioId);
  /* A proporção consolidação/residência do ano do aluno (CONFIG.progressaoConsolidacao)
     vale para o que é matéria NOVA da sessão: bloco atual, assunto de bloco
     anterior ainda não visto, prévia e complemento. A revisão espaçada
     vencida não entra na conta — é questão que a pessoa já fez, e o prazo
     dela não muda porque o ano mudou. */
  const rotulo = q => rotuloProgressao(q, usuario);
  const itensAtual = selecionarComProgressao(poolAtual, nAtual, usuario, (p,k)=>selecionarComInterleaving(p, k, pesos)).map(q=>({questaoId:q.id, origem:"bloco_atual",
    motivo:"Bloco atual — "+blocoAtual.nome + (destaque.has(q.assuntoId) ? " · prioridade: cai muito na "+bancaDeReferencia() : "") + rotulo(q)}));

  const usadosAtual = new Set(itensAtual.map(it=>it.questaoId));
  completarComConjuntosDosResumos(usuario, itensAtual, nAtual, usadosAtual, q=>assuntosAtual.includes(q.assuntoId), "bloco_atual", "Bloco atual — "+blocoAtual.nome, (p,k)=>selecionarComInterleaving(p, k, pesos));

  /* Ordem da revisão: primeiro o que a pessoa ERROU (ou acertou no chute),
     depois o que acertou e já passou o prazo e, só se sobrar vaga, o que ela
     ainda não viu dos assuntos anteriores — ver partesDaRevisaoEspacada. */
  const partesRevisao = partesDaRevisaoEspacada(usuarioId, assuntosPassados);
  const atrasoDe = v => diasEntre(proximaRevisaoEfetiva(v.entry), hojeISO());
  const itensRevisao = [];
  const porErroSet = new Set(partesRevisao.erros);
  [...partesRevisao.erros, ...partesRevisao.decaimentos].slice(0, nRevisao).forEach(v=>{
    const atraso = atrasoDe(v);
    const porErro = porErroSet.has(v);
    itensRevisao.push({questaoId:v.questao.id, origem: porErro ? "revisao_erro" : "revisao_decaimento", motivo: (porErro ? "Revisão espaçada — erro/chute anterior" : "Revisão espaçada — já faz tempo desde o último acerto") + (atraso>0 ? ", vencida há "+atraso+" "+plural(atraso,"dia","dias")+"" : ", no prazo")});
  });
  const reservadas = questoesReservadasAoPosResumo(usuario);
  selecionarComProgressao(partesRevisao.novas.filter(q => !reservadas.has(q.id)), Math.max(0, nRevisao - itensRevisao.length), usuario, (p,k)=>selecionarComInterleaving(p, k, pesos))
    .forEach(q=>itensRevisao.push({questaoId:q.id, origem:"revisao_nova", motivo:"Revisão — assunto de bloco anterior que você ainda não viu"+rotulo(q)}));
  const passadosSet = new Set(assuntosPassados);
  completarComConjuntosDosResumos(usuario, itensRevisao, nRevisao, new Set([...usadosAtual, ...itensRevisao.map(it=>it.questaoId)]), q=>passadosSet.has(q.assuntoId), "revisao_nova", "Revisão — assunto de bloco anterior que você ainda não viu", (p,k)=>selecionarComInterleaving(p, k, pesos));

  const poolPrevia = semRepeticaoPrematura(usuarioId, paraEstudo.filter(q=>doFuturo.has(q.assuntoId) && q.dificuldadeManual==="fundamental"));
  const itensPrevia = selecionarComProgressao(poolPrevia, nPrevia, usuario, (p,k)=>embaralhar(p).slice(0,k)).map(q=>({questaoId:q.id, origem:"previa", motivo: (proximo ? "Prévia do próximo bloco — "+proximo.nome : "Prévia")+rotulo(q)}));

  let todos = semQuestoesRepetidas([...itensAtual, ...itensRevisao, ...itensPrevia]);
  // se o banco de demonstração não tiver questões suficientes para preencher a
  // meta, completamos com quaisquer questões ativas ainda não usadas nesta sessão
  if(todos.length < tamanho){
    const usados = new Set(todos.map(t=>t.questaoId));
    const extras = selecionarComProgressao(questoesParaEstudo(usuarioId).filter(q=>!usados.has(q.id)), tamanho-todos.length, usuario, (p,k)=>embaralharSemRepetir(usuarioId, p).slice(0,k))
      .map(q=>({questaoId:q.id, origem:"complemento", motivo:"Complemento — banco de demonstração ainda é pequeno"+rotulo(q)}));
    todos = [...todos, ...extras];
  }
  return embaralhar(todos);
}

/* `filtros.incluirRecentes` recoloca na lista o que a pessoa respondeu há
   pouco e ainda não venceu na revisão espaçada: por padrão a lista que ela
   monta também não repete questão prematuramente (ver semRepeticaoPrematura),
   e a tela diz quantas ficaram de fora e deixa trazê-las de volta
   (contagemDaListaPersonalizada). */
function buscarQuestoesPorFiltro(usuarioId, filtros){
  // telas de equipe (PDF) pedem o banco inteiro; as de estudo, só o que a
  // pessoa não escondeu
  let pool = filtros.incluirInativas ? db.questoes.slice() : questoesParaEstudo(usuarioId, filtros.incluirGrupoId);
  if(filtros.areaIds && filtros.areaIds.length) pool = pool.filter(q=>filtros.areaIds.includes(q.areaId));
  if(filtros.especialidadeIds && filtros.especialidadeIds.length) pool = pool.filter(q=>filtros.especialidadeIds.includes(q.especialidadeId));
  if(filtros.assuntoIds && filtros.assuntoIds.length) pool = pool.filter(q=>filtros.assuntoIds.includes(q.assuntoId));
  if(filtros.bancas && filtros.bancas.length) pool = pool.filter(q=>filtros.bancas.includes(q.banca));
  if(filtros.tiposProva && filtros.tiposProva.length) pool = pool.filter(q=>filtros.tiposProva.includes(tipoProvaDe(q)));
  if(filtros.anos && filtros.anos.length) pool = pool.filter(q=>filtros.anos.includes(q.ano));
  if(filtros.apenasErros) pool = pool.filter(q=>{ const u=ultimaResposta(usuarioId,q.id); return u && (!u.correta || u.confianca==="chute"); });
  if(filtros.apenasFavoritas) pool = pool.filter(q=>isFavorita(usuarioId,q.id));
  if(filtros.apenasNaoRespondidas) pool = pool.filter(q=>!jaFoiRespondida(usuarioId,q.id));
  if(!filtros.incluirRecentes && !filtros.incluirInativas) pool = semRepeticaoPrematura(usuarioId, pool);
  return pool;
}
/* Quantas questões os filtros dão, quantas delas foram respondidas há pouco
   (`recentes`) e se estão dentro da conta (`incluidas`) — o que a tela mostra,
   em letra pequena, com o botão de tirá-las ou recolocá-las. */
function contagemDaListaPersonalizada(usuarioId, filtros){
  const todas = buscarQuestoesPorFiltro(usuarioId, Object.assign({}, filtros, {incluirRecentes:true}));
  const recentes = todas.length - semRepeticaoPrematura(usuarioId, todas).length;
  const incluidas = !!filtros.incluirRecentes;
  return { total: incluidas ? todas.length : todas.length - recentes, recentes, incluidas };
}

function questoesErroOrdenadasPorAntiguidade(usuarioId){
  const pool = questoesParaEstudo(usuarioId).filter(q=>{
    const u = ultimaResposta(usuarioId,q.id);
    return u && (!u.correta || u.confianca==="chute") && diasEntre(u.data, hojeISO()) >= CONFIG.intervaloMinimoRevisao;
  });
  return pool.map(q=>({questao:q, ultima:ultimaResposta(usuarioId,q.id)}))
    .sort((a,b)=>a.ultima.data.localeCompare(b.ultima.data)); // mais antigas primeiro
}
/* Erro ou chute de menos de uma semana ainda não entra na fila acima (rever no dia
   seguinte mede memória de curto prazo, não aprendizado). Sem dizer isso, quem
   acabou de errar dez questões lia "nenhum erro para revisar" e achava que a
   plataforma não tinha registrado: a tela conta quantos esperam e quando o
   primeiro volta. */
function errosEChutesEmEspera(usuarioId){
  const hoje = hojeISO();
  let quantos = 0, primeiraVolta = null;
  questoesParaEstudo(usuarioId).forEach(q=>{
    const u = ultimaResposta(usuarioId, q.id);
    if(!u || (u.correta && u.confianca!=="chute") || diasEntre(u.data, hoje) >= CONFIG.intervaloMinimoRevisao) return;
    quantos++;
    const volta = somarDias(u.data, CONFIG.intervaloMinimoRevisao);
    if(!primeiraVolta || volta < primeiraVolta) primeiraVolta = volta;
  });
  return { quantos, primeiraVolta };
}
function fraseErrosEChutesEmEspera(usuarioId){
  const e = errosEChutesEmEspera(usuarioId);
  if(!e.quantos) return "";
  return `${e.quantos} ${plural(e.quantos,"erro ou chute recente espera","erros ou chutes recentes esperam")} o intervalo mínimo de ${CONFIG.intervaloMinimoRevisao} dias: ${plural(e.quantos,"volta","o primeiro volta")} em ${formatDataBR(e.primeiraVolta)}.`;
}

/* A revisão não pode se basear só em erro: mesmo quem acertou com certeza
   esquece com o tempo. Esta função junta as questões já respondidas cujo
   prazo de revisão espaçada já venceu — acertos e erros — e mostra, pra
   transparência, se cada uma volta por erro/chute recente ou por decaimento
   natural (fazia tempo que não via, mesmo tendo acertado). Questão dominada
   (mais de dois acertos firmes seguidos) já não vence — ver questaoDominada. */
function questoesRevisaoEspacadaVencidas(usuarioId){
  const revisoesDoUsuario = db.revisoes[usuarioId] || {};
  const pool = questoesParaEstudo(usuarioId).filter(q => revisaoVencida(usuarioId, q.id));
  return pool.map(q=>{
    const entry = revisoesDoUsuario[q.id];
    const motivo = (!entry.ultimaCorreta || entry.ultimaConfianca==="chute") ? "erro" : "decaimento";
    return {questao:q, entry, motivo};
  }).sort((a,b)=>{
    // mais atrasada em relação ao próprio prazo primeiro (ver urgenciaDeRevisao);
    // empate: a de vencimento mais antigo
    const ua = urgenciaDeRevisao(proximaRevisaoEfetiva(a.entry), a.entry.intervalo), ub = urgenciaDeRevisao(proximaRevisaoEfetiva(b.entry), b.entry.intervalo);
    return ub-ua || proximaRevisaoEfetiva(a.entry).localeCompare(proximaRevisaoEfetiva(b.entry));
  });
}
/* Os assuntos de que a revisão espaçada pode trazer questão que a pessoa
   nunca viu: os dos blocos já passados e os de anos anteriores. Sem bloco
   nenhum (quem não segue calendário, como o formado sem grupo), valem os
   assuntos em que ela já respondeu alguma coisa — não há "passado" no
   calendário para olhar. */
function assuntosParaRevisao(usuario){
  const blocoAtual = getBlocoAtual(usuario);
  const passados = blocoAtual ? getBlocosPassados(blocoAtual, blocosDoGrupo(getGrupoDoUsuario(usuario), usuario)) : [];
  const conjunto = new Set([...passados.flatMap(assuntoIdsDoBloco), ...assuntosDeAnosAnteriores(usuario.id)]);
  if(!blocoAtual) db.respostas.forEach(r=>{ if(r.usuarioId===usuario.id && r.assuntoId) conjunto.add(r.assuntoId); });
  return [...conjunto];
}

/* QUESTÕES DO CONJUNTO DO RESUMO POR ÚLTIMO. A sessão recomendada tira as
   questões novas primeiro do que está FORA dos conjuntos planejados dos
   resumos (05g); só quando elas acabam naquele trecho (bloco atual, revisão de
   assunto anterior, sem calendário, extras de prova, Formado) entram as do
   conjunto — e o motivo diz isso. Assim o conjunto chega quase intacto ao
   pós-resumo sem a sessão ficar curta. */
const MOTIVO_DO_CONJUNTO_DO_RESUMO = " · do conjunto do resumo (as questões fora dos resumos deste trecho acabaram)";
function completarComConjuntosDosResumos(usuario, itens, alvo, usados, filtro, origem, motivo, escolher){
  if(itens.length >= alvo) return;
  const pool = semRepeticaoPrematura(usuario.id, questoesReservadasDaSessao(usuario.id).filter(q => !usados.has(q.id) && filtro(q)));
  selecionarComProgressao(pool, alvo - itens.length, usuario, escolher).forEach(q => {
    usados.add(q.id);
    itens.push({questaoId:q.id, origem, motivo: motivo + MOTIVO_DO_CONJUNTO_DO_RESUMO + rotuloProgressao(q, usuario)});
  });
}
