/* codigo/05h-ferias-e-ano-letivo.js — Motor de estudos (seção 4-F): a sessão das férias (fora de qualquer bloco: revisão do que a pessoa fez no ano + uma prévia do bloco com que o ano seguinte começa) e a passagem de ano (o cronograma recomeça, o histórico fica).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ---------------------------- passagem de ano ----------------------------
   Ao trocar de ano da faculdade (Perfil), o CRONOGRAMA recomeça: a questão
   feita no ano anterior volta a poder entrar como questão do bloco, a
   prévia e o conjunto de 20 do tema recomeçam do zero, e o resumo já lido
   volta a ser recomendado (a tela continua dizendo quando foi lido). O que
   NÃO recomeça é o histórico: as respostas, os erros e a revisão espaçada
   continuam onde estavam — o erro de um ano é justamente o que a revisão do
   ano seguinte precisa saber. Nada é apagado; só a data de início muda.

   u.anoLetivo = { inicio: "AAAA-MM-DD", anteriores: [{ ano, de, ate }] }
   Sobe no perfil (perfis.ano_letivo). */
function inicioDoAnoLetivo(u){
  return (u && u.anoLetivo && u.anoLetivo.inicio) || "";
}
/* "Já fez esta questão" para o cronograma: só conta o que foi feito desde a
   passagem de ano. Sem passagem registrada, é o jaFoiRespondida de sempre. */
function respondidaNoAnoLetivo(usuarioId, questaoId){
  const inicio = inicioDoAnoLetivo(getUsuario(usuarioId));
  const rs = respostasDaQuestao(usuarioId, questaoId);
  if(!inicio) return rs.length > 0;
  return rs.some(r => (r.data || "") >= inicio);
}
/* Chamada quando a pessoa troca o ano da faculdade. Só registra passagem
   para a frente (do 3º ao 4º, do 6º a Formado) e só se já houve estudo:
   corrigir um ano escolhido errado no cadastro não pode zerar o cronograma. */
function registrarPassagemDeAno(u, anoAntes, anoDepois){
  const anos = CONFIG.anosFaculdade;
  const iA = anos.indexOf(anoAntes), iD = anos.indexOf(anoDepois);
  if(iA < 0 || iD <= iA) return false;
  if(!db.respostas.some(r => r.usuarioId === u.id)) return false;
  const anterior = u.anoLetivo || {};
  const anteriores = (anterior.anteriores || []).slice();
  anteriores.push({ ano: anoAntes, de: anterior.inicio || (u.criadoEm || "").slice(0, 10) || null, ate: hojeISO() });
  u.anoLetivo = { inicio: hojeISO(), anteriores };
  return true;
}
// o resumo lido antes da passagem de ano: a data, para a tela dizer "você leu em…"
function resumoLidoNoAnoAnterior(u, id){
  const lido = resumoLidoEm(u, id), inicio = inicioDoAnoLetivo(u);
  return lido && inicio && lido < inicio ? lido : null;
}

/* ---------------------------- férias ----------------------------
   Fora de qualquer bloco do calendário (o ano acabou e o calendário novo
   ainda não começou, ou o recesso no meio do ano) não há "matéria do
   momento". Antes, a sessão repetia o ÚLTIMO bloco (ou adiantava o
   primeiro inteiro) por semanas. Nas férias a sessão é:
   - 90%: o que a pessoa fez durante o ano — primeiro o que errou ou chutou,
     depois o que já venceu na revisão, depois questões ainda não vistas dos
     assuntos que ela estudou, com os de mais erro e mais incidência na frente;
   - 10% (CONFIG.ferias.fracaoProximoBloco): questões do bloco com que o
     calendário seguinte começa, as fundamentais primeiro — um aquecimento.
   Só vale para quem já estudou: o aluno novo antes do 1º bloco continua
   adiantando o 1º bloco, como sempre. */
function periodoDeFerias(usuario){
  usuario = usuario || usuarioAtual();
  if(!usuario) return null;
  const grupo = getGrupoDoUsuario(usuario);
  // calendário próprio que acabou já vira a sessão sem calendário; bloco fixado à mão manda
  if(grupoComCalendarioProprio(grupo) || (grupo && grupo.blocoAtualIdManual)) return null;
  const blocos = blocosDoGrupo(grupo, usuario).slice().sort((a,b)=>a.ordem-b.ordem);
  if(!blocos.length) return null;
  const hoje = hojeISO();
  if(blocos.some(b => hoje >= b.dataInicio && hoje <= b.dataFim)) return null;
  const antes = blocos.filter(b => b.dataFim < hoje), depois = blocos.filter(b => b.dataInicio > hoje);
  const ultimoFim = antes.length ? antes[antes.length-1].dataFim : null;
  const proximoInicio = depois.length ? depois[0].dataInicio : null;
  // o fim de semana entre dois blocos não é férias
  if(ultimoFim && proximoInicio && diasEntre(ultimoFim, proximoInicio) - 1 < CONFIG.ferias.minimoDeDias) return null;

  let proximo = depois[0] || null, proximoDoAnoSeguinte = false;
  if(!proximo){
    // o ano acabou e o calendário ainda não foi virado. Quem já passou de ano
    // no Perfil está com a sequência do ano novo (datas velhas, conteúdo
    // certo): o 1º bloco dela. Quem não passou: o 1º bloco do ano seguinte.
    const passouAgora = inicioDoAnoLetivo(usuario) && inicioDoAnoLetivo(usuario) >= somarDias(ultimoFim, -1);
    if(passouAgora) proximo = blocos[0];
    else {
      const anos = CONFIG.anosFaculdade, seguinte = anos[anos.indexOf(anoDoGrupo(grupo, usuario)) + 1];
      if(seguinte && temCalendarioProprio(seguinte)){
        const turma = { deslocamento: grupo && grupo.deslocamento, anoFaculdade: seguinte };
        proximo = blocosDoGrupo(turma, usuario)[0] || null;
        proximoDoAnoSeguinte = !!proximo;
      }
    }
  }

  // "o que foi feito durante o ano": blocos já cursados + o que a pessoa respondeu nos últimos 12 meses
  const assuntos = new Set();
  antes.forEach(b => assuntoIdsDoBloco(b).forEach(a => assuntos.add(a)));
  const desde = somarDias(hoje, -365);
  let respondidas = 0;
  db.respostas.forEach(r => { if(r.usuarioId === usuario.id && (r.data || "") >= desde){ respondidas++; if(r.assuntoId) assuntos.add(r.assuntoId); } });
  if(!respondidas) return null;
  return { proximo, proximoDoAnoSeguinte, assuntosDoAno: [...assuntos], volta: proximoInicio };
}
function explicacaoFerias(f){
  const pct = Math.round(CONFIG.ferias.fracaoProximoBloco * 100);
  return "Férias: você está fora de qualquer bloco do calendário"+(f.volta ? " (o próximo começa em "+formatDataBR(f.volta)+")" : "")+
    ". A sessão revisa o que você fez durante o ano — "+f.assuntosDoAno.length+" "+flexionar(f.assuntosDoAno.length, "assunto(s)")+
    ", primeiro o que você errou ou chutou, depois o que já venceu e as questões que você ainda não viu deles"+
    (f.proximo ? " — e "+pct+"% é aquecimento de "+f.proximo.nome+(f.proximoDoAnoSeguinte ? ", o bloco com que o ano seguinte começa" : ", o próximo bloco")+"." : ".");
}
function montarSessaoDeFerias(usuario, tamanho, f){
  const usuarioId = usuario.id;
  const pesos = pesosDeIncidencia(usuarioId);
  const rotulo = q => rotuloProgressao(q, usuario);
  const doProximo = new Set(f.proximo ? assuntoIdsDoBloco(f.proximo) : []);
  const nPrevia = doProximo.size ? Math.max(1, Math.round(tamanho * CONFIG.ferias.fracaoProximoBloco)) : 0;
  const nRevisao = tamanho - nPrevia;
  const nomeProximo = f.proximo ? f.proximo.nome : "";

  const partes = partesDaRevisaoEspacada(usuarioId, f.assuntosDoAno);
  const itens = [...partes.erros, ...partes.decaimentos].slice(0, nRevisao).map(v => ({ questaoId: v.questao.id,
    origem: v.motivo === "erro" ? "revisao_erro" : "revisao_decaimento",
    motivo: "Férias — revisão do ano: " + (v.motivo === "erro" ? "erro/chute anterior" : "já faz tempo desde o último acerto") }));
  const usados = new Set(itens.map(it => it.questaoId));
  const reservadas = questoesReservadasAoPosResumo(usuario);
  selecionarComProgressao(partes.novas.filter(q => !usados.has(q.id) && !reservadas.has(q.id) && !doProximo.has(q.assuntoId)), nRevisao - itens.length, usuario, (p,k)=>selecionarComInterleaving(p, k, pesos))
    .forEach(q => { itens.push({ questaoId: q.id, origem: "revisao_nova", motivo: "Férias — assunto que você estudou no ano e esta questão ainda não viu" + rotulo(q) }); usados.add(q.id); });
  // faltando questão fora dos conjuntos dos resumos, as do conjunto entram por último (como nas outras sessões)
  const doAno = new Set(f.assuntosDoAno);
  completarComConjuntosDosResumos(usuario, itens, nRevisao, usados, q => doAno.has(q.assuntoId) && !doProximo.has(q.assuntoId), "revisao_nova", "Férias — assunto que você estudou no ano", (p,k)=>selecionarComInterleaving(p, k, pesos));
  itens.forEach(it => usados.add(it.questaoId));

  if(nPrevia){
    const pool = semRepeticaoPrematura(usuarioId, questoesDaSessaoRecomendada(usuarioId).filter(q => doProximo.has(q.assuntoId) && !usados.has(q.id)));
    // as fundamentais primeiro: é aquecimento, não a matéria inteira
    const fundamentais = pool.filter(q => q.dificuldadeManual === "fundamental");
    const escolhidas = embaralhar(fundamentais).slice(0, nPrevia);
    if(escolhidas.length < nPrevia) embaralhar(pool.filter(q => !escolhidas.includes(q))).slice(0, nPrevia - escolhidas.length).forEach(q => escolhidas.push(q));
    escolhidas.forEach(q => { itens.push({ questaoId: q.id, origem: "previa", motivo: "Férias — aquecimento de " + nomeProximo + (f.proximoDoAnoSeguinte ? " (1º bloco do ano seguinte)" : " (próximo bloco)") + rotulo(q) }); usados.add(q.id); });
  }
  if(itens.length < tamanho){
    const sobra = questoesParaEstudo(usuarioId).filter(q => !usados.has(q.id));
    embaralharSemRepetir(usuarioId, sobra).slice(0, tamanho - itens.length)
      .forEach(q => itens.push({ questaoId: q.id, origem: "complemento", motivo: "Complemento — a revisão do ano não encheu a sessão" }));
  }
  return embaralhar(itens);
}

/* ---------------------------- o topo do Início fora de bloco ----------------------------
   Antes, fora de bloco, o Início dizia "Bloco atual: …" com o bloco já encerrado (férias) ou
   com um que só começa no ano seguinte (6º ano em outubro, diante do calendário da próxima
   turma). Devolve o texto do topo, ou null quando há bloco em curso (fica o "Bloco atual").
   Quem está no 6º ano antes do fim do 6º ano corrente (o último bloco do calendário menos um
   ano) está TERMINANDO o 6º: o calendário cadastrado é o da próxima turma, e o caminho dele é
   passar a Formado(a) — o 6º ano não recomeça. */
function terminandoOSextoAno(u, blocos){
  if(!u || u.anoFaculdade !== "6º ano" || !blocos.length) return false;
  const fim = blocos[blocos.length - 1].dataFim;
  const fimDoAnoCorrente = (Number(fim.slice(0, 4)) - 1) + fim.slice(4);
  return hojeISO() <= fimDoAnoCorrente;
}
function textoDoPeriodoNoInicio(u, bloco){
  if(!bloco) return null;
  const hoje = hojeISO();
  if(hoje >= bloco.dataInicio && hoje <= bloco.dataFim) return null;
  const blocos = blocosDoGrupo(getGrupoDoUsuario(u), u).slice().sort((a, b) => a.ordem - b.ordem);
  if(hoje < bloco.dataInicio && terminandoOSextoAno(u, blocos))
    return `Você está terminando o 6º ano: o calendário que começa em ${formatDataBR(blocos[0].dataInicio)} é o da próxima turma. Quando terminar, mude para Formado(a) em <button class="link-btn" onclick="navigate('perfil')">Perfil e configurações</button> — o histórico continua e o cronograma de Formados segue dali.`;
  const f = periodoDeFerias(u);
  if(f) return escapeHtml(explicacaoFerias(f));
  if(hoje < bloco.dataInicio) return `Seu calendário começa em ${formatDataBR(bloco.dataInicio)}, com ${escapeHtml(bloco.nome)}. Até lá, a sessão recomendada já adianta esse bloco.`;
  return `Fora de bloco: ${escapeHtml(bloco.nome)} terminou em ${formatDataBR(bloco.dataFim)}. A sessão recomendada segue com o que ainda é dele e com revisão até o próximo calendário.`;
}
