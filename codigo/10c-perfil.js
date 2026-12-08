/* codigo/10c-perfil.js — Perfil e configurações, com "Seus dados" (seção 19).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   19. PERFIL
   ==========================================================================
   O backup saiu daqui para todo mundo: exportar o arquivo significa levar
   junto as respostas, os cadastros e os dados de TODOS os usuários deste
   navegador, não só os de quem clicou. Por isso a caixa de backup agora só
   aparece para o administrador máster — em Perfil e em Configurações. */
function renderPerfil(){
  const u = usuarioAtual();
  const ehMaster = podeAdmin("backup", u);
  const aluno = u.papel === "aluno";
  const equipe = u.papel === "professor" || u.papel === "residente" || u.papel === "admin";
  /* Tudo o que não é "estudar sem internet" mora em quatro caixinhas que abrem
     e fecham (a escolha fica lembrada): quem abre o Perfil vê o essencial e só
     expande o que veio buscar. O download offline fica de fora e no começo,
     porque é o que se faz antes de ficar sem rede. */
  const caixa = (chave, titulo, dica, corpo) => `<details class="secao-expansivel" ${secaoRecolhivelAberta("perfil-"+chave, false) ? "open" : ""} ontoggle="lembrarSecaoRecolhivel('perfil-${chave}', this.open)">
    <summary><span class="card-title sem-m">${titulo}</span><span class="text-xs muted">${dica}</span></summary>
    <div class="secao-corpo cartoes-colunas">${corpo}</div>
  </details>`;
  const dadosPessoais = `
  <div class="card" style="max-width:460px">
    <div class="field"><label class="label">Nome</label><div>${escapeHtml(u.nome)}</div></div>
    <div class="field"><label class="label">E-mail</label><div>${escapeHtml(u.email)}</div></div>
    <div class="field"><label class="label">Matrícula</label><div>${escapeHtml(u.matricula)}</div></div>
    ${aluno ? `<div class="field"><label class="label">Faculdade</label><div>${escapeHtml(faculdadeDoUsuario(u))}</div><div class="hint mt-1">Escolhida no cadastro. Se estiver errada, peça à coordenação para corrigir.</div></div>` : ""}
    ${aluno ? (() => { const g = getGrupoDoUsuario(u); return `<div class="field"><label class="label">Turma / Grupo</label><div>${escapeHtml(g.nome)}${g.oficial ? ' <span class="badge badge-muted">calendário oficial</span>' : ' <span class="badge badge-accent">'+escapeHtml(rotuloDoGrupo(g, u))+'</span>'} <button class="link-btn" onclick="navigate('meu-grupo')">gerenciar</button></div>${g.oficial?`<div class="hint mt-1">${temCalendarioProprio(u.anoFaculdade) && !segueCalendarioDaFaculdade(u) ? "Sem grupo: o calendário oficial é o da "+escapeHtml(CONFIG.faculdadeDoCalendario)+" e não vale para a sua faculdade. Crie em Meu Grupo um grupo com o calendário da sua escola." : temCalendarioProprio(u.anoFaculdade) ? "Você ainda não escolheu a sua turma do rodízio — em Meu Grupo." : "Você não segue um grupo — em Meu Grupo dá para entrar num ou criar o seu."}</div>`:""}</div>`; })() : ""}
    ${aluno ? `<div class="field"><label class="label">Ano da faculdade</label>
      <select class="select" id="perfilAno" onchange="salvarAnoFaculdade()">
        ${CONFIG.anosFaculdade.map(a=>`<option value="${escapeHtml(a)}" ${u.anoFaculdade===a?"selected":""}>${escapeHtml(a)}</option>`).join("")}
      </select>
      <div class="hint mt-1">Atualize quando virar o ano letivo — ou volte um ano, se for repetir: a plataforma pergunta se o cronograma deve recomeçar. Quem está no internato marca o ano em que está — 5º ou 6º. Quem já se formou marca "Formado(a)": não há calendário de formado — o calendário vem de um grupo de que você participe, ou de um que você mesmo monta em Meu Grupo.</div>
    </div>` : ""}
    ${aluno ? renderCampoProvaAlvo(u) : ""}
    <div class="field"><label class="label">Papel</label><div>${badgePapel(u.papel, u)}</div></div>
    ${aluno ? `<div class="field"><label class="label">Bloco atual</label><div>${escapeHtml((getBlocoAtual()||{}).nome||"—")}</div></div>` : ""}
  </div>
  ${aluno ? renderCardCicloEHistorico(u) : ""}
  ${renderCardSenha()}
  ${renderCardNuvem()}
  ${ehMaster ? "" : `<div class="card mt-2" style="max-width:460px">
    <div class="card-title">Seus dados</div>
    <p class="text-sm muted">${nuvemConectado()
      ? "Seu estudo fica salvo neste navegador e também na sua conta, na nuvem — por isso você pode continuar de outro aparelho. A cópia de segurança de toda a plataforma continua sendo responsabilidade do administrador máster."
      : "Tudo o que você faz aqui fica salvo neste navegador. A cópia de segurança de toda a plataforma é responsabilidade do administrador máster — se precisar trocar de computador ou recuperar algo, fale com a coordenação antes de limpar os dados do navegador."}</p>
    <button class="btn btn-secondary btn-sm mt-1" onclick="baixarMeusDados()">${iconeSvg("download")} Baixar uma cópia do meu estudo</button>
    <p class="text-xs muted mt-1">Um arquivo com tudo o que é seu: respostas, revisões, favoritos e anotações, cartões pessoais, conjuntos e simulados. Nada de outras pessoas.</p>
    ${htmlEspacoNoAparelho()}
  </div>`}`;
  const personalizacao = `
  ${aluno ? `<div class="card" style="max-width:460px">
    <div class="card-title">Lembrete de meta diária</div>
    <p class="text-sm muted">Um aviso do navegador às ${escapeHtml(u.lembreteMetaHorario||"20:00")}, se a meta de questões ou de cartões do dia ainda não tiver sido batida. Funciona com o Esc aberto em alguma aba, em qualquer navegador. Com o Esc <strong>instalado como aplicativo</strong> no Chrome ou no Edge (Android e computador), avisa também com o app fechado, num horário aproximado — o navegador é quem escolhe quando acordar o app.</p>
    ${u.lembreteMetaAtivo ? `
      <div class="field mt-1" style="max-width:160px"><label class="label">Horário do lembrete</label><input class="input" type="time" value="${escapeHtml(u.lembreteMetaHorario||"20:00")}" onchange="salvarHorarioLembreteMeta(this.value)"></div>
      <button class="btn btn-secondary btn-sm mt-1" onclick="desativarLembreteMetaDiaria()">Desativar lembrete</button>
    ` : `<button class="btn btn-primary btn-sm mt-1" onclick="ativarLembreteMetaDiaria()">${iconeSvg("alert")} Ativar lembrete diário</button>`}
  </div>` : ""}
  ${renderCardModoPlataforma(u)}
  ${renderCardModoDeInicio(u)}
  ${renderCardControle()}
  ${renderCardRetro()}
  ${renderCardIaDuvidas(u)}`;
  const ajuda = `
  ${renderCardAjuda()}
  ${renderCardInstalarApp()}
  ${aluno ? `<div class="card mt-2" style="max-width:460px">
    <div class="card-title">Contribuir com questões</div>
    <p class="text-sm muted">Adicione questões uma a uma ou cole uma prova inteira (instituição e ano são informados uma vez só). Você escolhe se elas ficam apenas no seu grupo ou se vão como sugestão para o banco geral.</p>
    <div class="flex gap-1 mt-2 quebra">
      <button class="btn btn-primary btn-sm" onclick="navigate('importar-questoes')">${iconeSvg("upload")} Enviar prova ou questões</button>
      <button class="btn btn-secondary btn-sm" onclick="abrirFormularioQuestao(null)">${iconeSvg("plus")} Adicionar uma questão</button>
    </div>
  </div>` : ""}`;
  const moderacao = `
  <div class="card" style="max-width:460px">
    ${(u.papel==="professor"||u.papel==="residente") ? `<div class="field"><label class="label">Grandes áreas de atuação</label>
      <div>${u.areasAtuacao&&u.areasAtuacao.length ? u.areasAtuacao.map(a=>`<span class="badge badge-muted">${escapeHtml(nomeArea(a))}</span>`).join(" ") : '<span class="text-sm muted">Nenhuma definida — você enxerga o conteúdo de todas as áreas.</span>'}</div>
      <div class="hint mt-1">Cada professor ou residente cobre no máximo ${CONFIG.maxAreasAtuacao} grandes áreas: uma clínica e, opcionalmente, ${escapeHtml(nomeArea(CONFIG.areaTransversalId))}, que é transversal. É o que define quais dúvidas de aluno chegam até você. Para mudar, fale com a coordenação.</div>
    </div>` : ""}
    ${u.papel==="admin" ? `<div class="field"><label class="label">Nível de administrador</label><div>${escapeHtml(rotuloNivelAdmin(nivelAdminDe(u)))}<div class="hint mt-1">${escapeHtml((CONFIG.niveisAdmin.find(n=>n.id===nivelAdminDe(u))||{}).descricao||"")}</div></div></div>` : ""}
  </div>
  ${ehMaster ? renderCardBackup() : ""}`;
  return `
  <div class="page-header"><h2>Perfil e configurações</h2><p>Seus dados, a personalização, a ajuda e o tutorial, a senha, o aplicativo e a conta na nuvem.</p></div>
  ${renderCardEstudoOffline()}
  <div class="mt-2">
  ${caixa("dados", "Dados pessoais", "cadastro, ano, senha, nuvem e seus dados", dadosPessoais)}
  ${caixa("personalizacao", "Personalização", "modo da plataforma, controle, lembrete, IA", personalizacao)}
  ${caixa("ajuda", "Ajuda", "tutorial, instalar o aplicativo" + (aluno ? ", contribuir" : ""), ajuda)}
  ${equipe ? caixa("moderacao", "Moderação", ehMaster ? "áreas, nível e backup" : "áreas de atuação e nível", moderacao) : ""}
  </div>`;
}
/* Quanto o estudo ocupa no navegador. O limite (perto de 5.000 KB) só aparecia quando
   a gravação já tinha falhado; aqui a pessoa vê antes, e o aviso diz o que fazer. */
function htmlEspacoNoAparelho(){
  const kb = tamanhoBancoKb();
  if(!kb) return "";
  const perto = kb > 3500;
  return `<p class="text-xs ${perto ? "texto-alerta peso-600" : "muted"} mt-1">Espaço usado neste aparelho: ${kb.toLocaleString("pt-BR")} KB de cerca de 5.000.${perto ? (nuvemConectado() ? " Está perto do limite do navegador: seu estudo continua indo para a nuvem, mas avise a coordenação." : " Está perto do limite do navegador: baixe uma cópia do seu estudo e avise a coordenação.") : ""}</p>`;
}
/* "Baixar uma cópia do meu estudo": tudo o que é DA PESSOA, e só dela — o
   backup completo da plataforma é outra coisa (administrador máster, e o
   automático da nuvem, ver .github/workflows/backup-nuvem.yml). É o direito
   de cada um de ter o próprio estudo num arquivo, e o jeito de levá-lo
   quando a nuvem está desligada. */
function dadosDoUsuario(id){
  const u = getUsuario(id) || {};
  const perfil = semCamposDeSenha(u);
  const doUsuario = (colecao) => (colecao || []).filter(x => x.usuarioId === id);
  const porUsuario = (mapa) => (mapa && mapa[id]) || {};
  return {
    formato: "esc-meus-dados-1", geradoEm: new Date().toISOString(), plataforma: CONFIG.nomePlataforma,
    perfil,
    respostas: doUsuario(db.respostas),
    revisoesQuestoes: porUsuario(db.revisoes),
    revisoesCartoes: porUsuario(db.revisoesFlashcards),
    historicoDeCartoes: doUsuario(db.logCartoes),
    cartoesPorDia: porUsuario(db.cartoesPorDia),
    diasComCartao: (db.diasCartoes && db.diasCartoes[id]) || [],
    favoritos: doUsuario(db.favoritos),
    cartoesFavoritos: doUsuario(db.favoritosCartoes),
    questoesEscondidas: doUsuario(db.questoesOcultas),
    destaques: doUsuario(db.destaques),
    cartoesPessoais: (db.flashcards || []).filter(c => c.usuarioId === id),
    sessoes: doUsuario(db.sessoes),
    simulados: doUsuario(db.resultadosSimulados),
    comentarios: comentariosAtivos().filter(c => c.usuarioId === id),
  };
}
function baixarMeusDados(){
  const u = usuarioAtual(); if(!u) return;
  const primeiroNome = (u.nome || "esc").split(" ")[0].toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
  baixarArquivo("meu-estudo-" + primeiroNome + "-" + hojeISO() + ".json", JSON.stringify(dadosDoUsuario(u.id), null, 2), "application/json");
  toast("Cópia do seu estudo baixada.");
}
/* Trocar o ano para um MENOR e já ter estudado pode ser duas coisas: corrigir
   um ano marcado errado (nada muda) ou repetir o ano (o cronograma recomeça,
   como numa passagem de ano). Só a pessoa sabe, então a plataforma pergunta. */
function salvarAnoFaculdade(){
  const u = usuarioAtual();
  const anoAntes = u.anoFaculdade, anoDepois = document.getElementById("perfilAno").value;
  const anos = CONFIG.anosFaculdade, iA = anos.indexOf(anoAntes), iD = anos.indexOf(anoDepois);
  if(iA >= 0 && iD >= 0 && iD < iA && db.respostas.some(r => r.usuarioId === u.id)){
    abrirModalTitulado("Você vai voltar para o " + anoDepois, `<div class="modal-body">
      <p class="text-sm">Foi um engano no ano marcado, ou você vai <strong>repetir o ano</strong>?</p>
      <p class="text-sm muted mt-1">Repetindo o ano, o cronograma recomeça (questões do bloco, conjuntos dos temas, releitura dos resumos). Suas respostas, seus erros e a revisão espaçada continuam. Corrigindo um engano, nada muda além do ano.</p>
      <div class="flex gap-1 mt-2 quebra">
        <button class="btn btn-primary btn-sm" onclick="aplicarAnoFaculdade(${argJs(anoDepois)}, true)">Vou repetir o ano — recomeçar o cronograma</button>
        <button class="btn btn-secondary btn-sm" onclick="aplicarAnoFaculdade(${argJs(anoDepois)}, false)">Foi um engano — só corrigir o ano</button>
        <button class="btn btn-ghost btn-sm" onclick="fecharModal();render()">Cancelar</button>
      </div></div>`);
    return;
  }
  aplicarAnoFaculdade(anoDepois, false);
}
function aplicarAnoFaculdade(anoDepois, repetiu){
  const u = usuarioAtual(); if(!u) return;
  const anoAntes = u.anoFaculdade;
  fecharModal();
  let passou = registrarPassagemDeAno(u, anoAntes, anoDepois);
  if(repetiu && !passou){ reiniciarCicloDoAluno(u, anoAntes); passou = true; }
  u.anoFaculdade = anoDepois;
  // a prova-alvo só existe no 6º ano e para Formado(a); do 3º ao 5º a data exata não vale
  if(!temProvaAlvo(u)) delete u.provaAlvoData;
  saveState();
  toast(passou ? "Agora em "+anoDepois+": o cronograma recomeça (questões do bloco, conjuntos dos temas, releitura dos resumos). Suas respostas, seus erros e a revisão espaçada continuam." : "Ano da faculdade atualizado.");
  render();
}
/* Ciclo de estudo e histórico (Perfil › Dados pessoais). Dois botões que se
   parecem e NÃO são a mesma coisa: reiniciar o ciclo só recomeça o que a
   plataforma recomenda (nada se apaga); apagar o histórico apaga de verdade. */
function renderCardCicloEHistorico(u){
  return `<div class="card mt-2" style="max-width:460px">
    <div class="card-title">Ciclo de estudo e histórico</div>
    <p class="text-sm muted">O cronograma recomeça sozinho a cada ano letivo, sem precisar apagar nada. Se quiser recomeçar por conta própria:</p>
    <div class="field mt-1"><div class="peso-600 text-sm">Reiniciar o ciclo</div>
      <div class="hint">Volta a recomendar a leitura dos resumos de todos os temas e a trilha que vem depois deles, como se você ainda não tivesse visto nenhum. <strong>Não apaga</strong> respostas, erros nem revisões.</div>
      <button class="btn btn-secondary btn-sm mt-1" onclick="abrirReiniciarCiclo()">${iconeSvg("refresh")} Reiniciar o ciclo</button></div>
    <div class="field mt-2"><div class="peso-600 text-sm">Apagar o histórico de questões resolvidas</div>
      <div class="hint">Não é necessário, e só vale se você aceitar os riscos. Apaga as suas respostas, a revisão espaçada e as sessões de questões.</div>
      <button class="btn btn-danger btn-sm mt-1" onclick="abrirApagarHistorico()">${iconeSvg("trash")} Apagar meu histórico</button></div>
  </div>`;
}
function reiniciarCicloDoAluno(u, anoRotulo){
  const anterior = u.anoLetivo || {};
  const anteriores = (anterior.anteriores || []).slice();
  anteriores.push({ ano: anoRotulo || u.anoFaculdade || "", de: anterior.inicio || (u.criadoEm || "").slice(0, 10) || null, ate: hojeISO() });
  u.anoLetivo = { inicio: hojeISO(), anteriores };
}
function abrirReiniciarCiclo(){
  abrirModalTitulado("Reiniciar o ciclo de estudo", `<div class="modal-body">
    <p class="text-sm">A plataforma passa a recomendar de novo a leitura de <strong>todos os temas</strong> e a trilha que vem depois dos resumos, como se nada tivesse sido visto.</p>
    <p class="text-sm muted mt-1">Seu histórico fica: respostas, erros, revisão espaçada, favoritos e cartões continuam onde estavam. Os resumos que você já leu continuam marcados com a data em que foram lidos.</p>
    <div class="flex gap-1 mt-2 quebra"><button class="btn btn-primary btn-sm" onclick="confirmarReiniciarCiclo()">Reiniciar o ciclo</button><button class="btn btn-ghost btn-sm" onclick="fecharModal()">Cancelar</button></div></div>`);
}
function confirmarReiniciarCiclo(){
  const u = usuarioAtual(); if(!u) return;
  reiniciarCicloDoAluno(u);
  saveState(); fecharModal();
  toast("Ciclo reiniciado: os temas voltam a ser recomendados desde o começo. Seu histórico continua.");
  render();
}
function abrirApagarHistorico(){
  const u = usuarioAtual(); if(!u) return;
  const n = db.respostas.filter(r => r.usuarioId === u.id).length;
  abrirModalTitulado("Apagar o histórico de questões", `<div class="modal-body">
    <p class="text-sm"><strong>Você não precisa fazer isso.</strong> O cronograma já se atualiza a cada ano, independente de apagar, e "Reiniciar o ciclo" recomeça as recomendações sem perder nada.</p>
    <p class="text-sm mt-1">Serão apagadas ${n} ${flexionar(n, "resposta(s)")}, a revisão espaçada das questões e as sessões de questões${nuvemConectado() ? " — aqui e na sua conta, na nuvem" : ""}. Você perde o desempenho por assunto, os erros que a revisão usa e as sugestões que dependem deles. <strong>Não dá para desfazer.</strong> Cartões, favoritos, destaques e simulados ficam.</p>
    <label class="checkbox-row mt-2"><input type="checkbox" id="apagarAceito" onchange="document.getElementById('apagarBotao').disabled=!this.checked"> Entendo e aceito os riscos</label>
    <div class="flex gap-1 mt-2 quebra"><button class="btn btn-danger btn-sm" id="apagarBotao" disabled onclick="confirmarApagarHistorico()">Apagar meu histórico</button><button class="btn btn-secondary btn-sm" onclick="baixarMeusDados()">${iconeSvg("download")} Baixar uma cópia antes</button><button class="btn btn-ghost btn-sm" onclick="fecharModal()">Cancelar</button></div></div>`);
}
async function confirmarApagarHistorico(){
  const u = usuarioAtual(); if(!u) return;
  if(!(document.getElementById("apagarAceito") || {}).checked) return;
  // com a nuvem, ela é apagada primeiro: se só o aparelho fosse limpo, o histórico voltaria na próxima sincronização
  if(nuvemConectado()){
    try{
      await nuvemChamar("/rest/v1/rpc/apagar_meu_historico", { method: "POST", body: JSON.stringify({}) });
    }catch(e){
      toast("Não deu para apagar na nuvem (" + (e.message || "sem resposta") + "). Nada foi apagado. Se o erro persistir, a coordenação precisa rodar o esquema.sql de novo.", "err");
      return;
    }
  }
  const tabelas = ["respostas", "revisoes", "sessoes", "sessao_em_andamento"];
  db.respostas = db.respostas.filter(r => r.usuarioId !== u.id);
  if(db.revisoes) delete db.revisoes[u.id];
  if(db.sessoesEmAndamento) delete db.sessoesEmAndamento[u.id];
  db.sessoes = (db.sessoes || []).filter(s => s.usuarioId !== u.id);
  if(db.filaNuvem) db.filaNuvem = db.filaNuvem.filter(op => !tabelas.includes(op.tabela));
  saveState({ imediato:true }); fecharModal();
  toast("Histórico de questões apagado.");
  render();
}
/* O campo "Prova-alvo" do Perfil. No 6º ano e para Formado(a) a pessoa pode pôr
   a data exata da primeira prova importante (sem ela vale 1º de dezembro). Do
   3º ao 5º ano não há prova-alvo — só um aviso de quando ela passa a existir. */
function renderCampoProvaAlvo(u){
  if(!u.anoFaculdade) return "";
  if(!temProvaAlvo(u)){
    return `<div class="field"><label class="label">Prova-alvo</label>
      <div class="hint">Ela passa a existir quando você chegar ao 6º ano: o padrão é o 1º de dezembro, e você poderá marcar a data exata da sua primeira prova importante. Até lá, as revisões seguem o ritmo normal.</div>
    </div>`;
  }
  const alvo = provaAlvoDoUsuario(u);
  const ate = somarDias(hojeISO(), 400);
  return `<div class="field"><label class="label" for="perfilProvaAlvo">Data da primeira prova importante</label>
    <div class="flex gap-1 items-center quebra">
      <input class="input" type="date" id="perfilProvaAlvo" min="${hojeISO()}" max="${ate}" value="${alvo.exata ? alvo.data : ""}" style="max-width:11rem">
      <button class="btn btn-secondary btn-sm" onclick="salvarProvaAlvo()">Salvar a data</button>
      ${alvo.exata ? `<button class="btn btn-ghost btn-sm" onclick="limparProvaAlvo()">Voltar ao padrão</button>` : ""}
    </div>
    <div class="hint mt-1">Hoje a prova-alvo é <strong>${formatDataBR(alvo.data)}</strong> (${alvo.exata ? "a data que você marcou" : "o padrão: 1º de dezembro"}; ${escapeHtml(tempoParaProvaAlvo(alvo.dias))}). Com a prova se aproximando, as revisões espaçadas passam a voltar em no máximo ${Math.round(CONFIG.revisaoPelaProva.fracaoDoPrazo*100)}% do tempo que falta, para nada ficar para depois dela.</div>
  </div>`;
}
function salvarProvaAlvo(idCampo){
  const u = usuarioAtual(); if(!u || !temProvaAlvo(u)) return;
  const v = (document.getElementById(idCampo || "perfilProvaAlvo") || {}).value;
  if(!dataISOValida(v)){ toast("Escolha uma data válida.", "err"); return; }
  if(v < hojeISO()){ toast("A data já passou — escolha a da próxima prova.", "err"); return; }
  if(v > somarDias(hojeISO(), 400)){ toast("A prova importante tem de estar a menos de 400 dias — para provas mais distantes vale o padrão (início de dezembro).", "err"); return; }
  u.provaAlvoData = v;
  saveState();
  if(idCampo) fecharModal();
  toast("Data da prova-alvo salva: " + formatDataBR(v) + ".");
  render();
}
function limparProvaAlvo(){
  const u = usuarioAtual(); if(!u) return;
  delete u.provaAlvoData;
  saveState();
  if(document.getElementById("ajusteProvaAlvo")) fecharModal();
  toast("Voltou ao padrão: início de dezembro.");
  render();
}
/* Caixa de backup — usada no Perfil e em Configurações, sempre só para o
   administrador máster. Exportar/importar JSON é a única rede de segurança
   enquanto os dados vivem no navegador. */
function renderCardBackup(){
  const kb = tamanhoBancoKb();
  const backupAntigo = !(db.ultimoBackupEm && diasEntre(db.ultimoBackupEm, hojeISO()) < 7);
  return `<div class="card mt-2" style="max-width:560px${backupAntigo?";border-color:var(--amber)":""}">
    <div class="card-title">${iconeSvg("archive")} Backup dos dados da plataforma</div>
    <p class="text-sm muted">Todos os dados vivem no localStorage deste navegador. Limpar o histórico do navegador apaga tudo. Recomendação: exportar pelo menos uma vez por semana e guardar o arquivo fora deste computador.</p>
    ${nuvemLigada() ? `<div class="card-flat mt-1 text-sm">${iconeSvg("archive")} <strong>Com a nuvem ligada</strong>, este backup tem só o que está NESTE navegador — não o estudo da turma. A cópia da turma inteira é o <strong>backup automático da nuvem</strong>: uma vez por dia, criptografado, pelo GitHub (passo a passo em <code>nuvem/LEIA-ME.md</code>, "Backup automático").</div>` : ""}
    <p class="text-sm ${kb>3500?"":"muted"}" ${kb>3500?'style="color:var(--amber);font-weight:600"':""}>Espaço ocupado: ${kb} KB${kb>3500?" — perto do limite do navegador. Imagens embutidas são o que mais pesa; prefira recortá-las antes de enviar ou usar links.":""}</p>
    <p class="text-sm ${backupAntigo?"":"muted"}" ${backupAntigo?'style="color:var(--amber);font-weight:600"':""}>Último backup: ${db.ultimoBackupEm ? formatDataBR(db.ultimoBackupEm) : "nunca feito"}${nuvemLigada() ? " <span class=\"text-xs muted\">(registrado na sua conta: vale em qualquer aparelho)</span>" : ""}</p>
    <div class="flex gap-1 mt-2 quebra">
      <button class="btn btn-secondary btn-sm" onclick="exportarBackup()">${iconeSvg("archive")} Exportar backup</button>
      <button class="btn btn-secondary btn-sm" onclick="baixarMeusDados()">${iconeSvg("download")} Só o meu estudo</button>
      <label class="btn btn-secondary btn-sm clicavel">${iconeSvg("upload")} Importar backup<input type="file" accept=".json" style="display:none" onchange="importarBackupArquivo(this)"></label>
      <button class="btn btn-danger btn-sm" onclick="confirmarReiniciarDemo()">${iconeSvg("trash")} Reiniciar dados</button>
    </div>
    <p class="text-xs muted mt-2">Importar substitui os dados atuais pelos do arquivo — inclusive respostas e cadastros de todos os usuários. Reiniciar apaga tudo e volta ao ponto de partida.</p>
    ${bancoDeResgateDisponivel() ? (() => { const r = resumoDoResgate(); return `<div class="card-flat mt-2 borda-alerta">
      <div class="text-sm" style="font-weight:600;color:var(--amber)">${iconeSvg("archive")} Existe uma cópia de resgate neste navegador</div>
      <p class="text-sm muted mt-1">A plataforma encontrou um defeito nos dados salvos em algum momento e guardou o banco como ele estava antes de consertá-lo${r?`: <strong>${r.usuarios} ${flexionar(r.usuarios, "cadastro(s)")}</strong>, ${r.respostas} ${flexionar(r.respostas, "resposta(s)")}, ${r.questoes} ${plural(r.questoes,"questão","questões")}`:""}. Se algo tiver se perdido, é daqui que se recupera.</p>
      <button class="btn btn-secondary btn-sm mt-1" onclick="restaurarBancoDeResgate()">Ver e restaurar a cópia de resgate</button>
    </div>`; })() : ""}
  </div>`;
}
/* "Ajustar a data" do Início: a janela abre no próprio lugar, com o calendário
   do navegador já aberto (antes o botão levava ao Perfil e a pessoa não achava
   o campo). O `showPicker` pode ser recusado; aí vale clicar no campo. */
function abrirAjusteProvaAlvo(){
  const u = usuarioAtual(); if(!u || !temProvaAlvo(u)) return;
  const alvo = provaAlvoDoUsuario(u);
  abrirModalTitulado("Data da prova-alvo", `<div class="modal-body">
    <p class="text-sm muted">Escolha no calendário a data da sua primeira prova importante. Sem data marcada vale o 1º de dezembro.</p>
    <input class="input mt-1" type="date" id="ajusteProvaAlvo" min="${hojeISO()}" max="${somarDias(hojeISO(), 400)}" value="${alvo.exata ? alvo.data : ""}" onclick="try{this.showPicker()}catch(e){}">
    <div class="flex gap-1 mt-2 quebra">
      <button class="btn btn-primary btn-sm" onclick="salvarProvaAlvo('ajusteProvaAlvo')">Salvar a data</button>
      ${alvo.exata ? `<button class="btn btn-ghost btn-sm" onclick="limparProvaAlvo()">Voltar ao padrão</button>` : ""}
    </div>
  </div>`);
  const campo = document.getElementById("ajusteProvaAlvo");
  if(campo){ campo.focus(); try{ campo.showPicker(); }catch(e){} }
}

/* "Estudar sem internet" (fase 3 de docs/PROJETO-CARGA-INICIAL.md): o texto das questões chega por arquivo de
   prova e fica guardado pelo service worker; aqui a pessoa guarda todos de uma vez, vendo o tamanho e o progresso. */
function renderCardEstudoOffline(){
  setTimeout(atualizarCardEstudoOffline, 0);   // o estado vem do cache do navegador (assíncrono): preenche depois de desenhar
  return `<div class="card mt-2" style="max-width:460px" id="cardEstudoOffline">
    <div class="card-title">Estudar sem internet</div>
    <p class="text-sm muted">O que você já abriu continua disponível sem internet. Para ter <strong>todas</strong> as questões antes de ficar sem rede, guarde-as neste aparelho.</p>
    <div class="text-xs muted mt-1" id="offlineEstado" aria-live="polite">Conferindo o que já está guardado…</div>
    <div class="progress-track mt-1" id="offlineBarraWrap" hidden role="progressbar" aria-label="Progresso"><div class="progress-fill" id="offlineBarra" style="width:0%"></div></div>
    <button class="btn btn-secondary btn-sm mt-1" id="offlineBotao" onclick="guardarOfflineDoPerfil()" hidden>${iconeSvg("download")} Guardar para estudar sem internet</button>
  </div>`;
}
const megabytes = bytes => (bytes / 1048576).toFixed(1).replace(".", ",") + " MB";
async function atualizarCardEstudoOffline(){
  const estado = document.getElementById("offlineEstado"), botao = document.getElementById("offlineBotao");
  if(!estado || !botao) return;
  const e = await estadoDoEstudoOffline();
  if(!document.getElementById("offlineEstado")) return;
  if(!e.total){ estado.textContent = "Nada a guardar: o conteúdo ainda não terminou de chegar."; return; }
  const faltam = e.total - e.guardados;
  estado.textContent = faltam
    ? e.guardados + " de " + e.total + " provas guardadas (" + megabytes(e.bytesGuardados) + " de " + megabytes(e.bytesTotal) + "). Guardar o resto baixa cerca de " + megabytes(e.bytesTotal - e.bytesGuardados) + "."
    : "Tudo guardado neste aparelho (" + megabytes(e.bytesTotal) + "): as questões abrem sem internet.";
  if(!e.comServiceWorker) estado.textContent += " O modo sem internet só liga depois de recarregar a página uma vez (ou instalar o aplicativo).";
  botao.hidden = !faltam || !e.comServiceWorker;
}
async function guardarOfflineDoPerfil(){
  const botao = document.getElementById("offlineBotao"), barra = document.getElementById("offlineBarra"), wrap = document.getElementById("offlineBarraWrap"), estado = document.getElementById("offlineEstado");
  if(!botao || botao.disabled) return;
  botao.disabled = true; wrap.hidden = false;
  const r = await guardarTudoParaEstudarSemInternet((feitos, total) => {
    barra.style.width = Math.round(100 * feitos / total) + "%";
    estado.textContent = "Guardando… " + feitos + " de " + total + " provas";
  });
  botao.disabled = false; wrap.hidden = true;
  toast(r.falhas ? "Guardado, mas " + r.falhas+" "+flexionar(r.falhas, "prova(s)")+" não chegaram. Tente de novo com internet." : "Pronto: as questões abrem sem internet neste aparelho.", r.falhas ? "err" : undefined);
  atualizarCardEstudoOffline();
}
