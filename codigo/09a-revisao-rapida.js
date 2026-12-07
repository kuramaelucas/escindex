/* codigo/09a-revisao-rapida.js — Flashcards: os flashcards (seção 12-B).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   12-B. REVISÃO RÁPIDA (FLASHCARDS)
   ==========================================================================
   Um cartão por vez: frente com a pergunta, verso com a resposta, e o aluno
   se autoavalia em três níveis. Não há alternativa para eliminar — é
   justamente esse o ponto. Serve para os assuntos em que a pessoa tem
   FALSA SEGURANÇA: marca "certeza" na questão e erra.

   O baralho se monta sozinho (ver montarBaralhoFlashcards, no motor de
   estudos), misturando cartões de conceito escritos pela equipe com cartões
   gerados a partir das questões que o aluno errou com certeza ou acertou no
   chute. Cada cartão tem seu próprio intervalo de revisão, independente do
   intervalo das questões. */
function renderFlashcards(){
  const u = usuarioAtual();
  const sessao = state.sessaoFlash;
  if(sessao && !sessao.finalizada) return renderFlashcardEmSessao(sessao);
  if(sessao && sessao.finalizada) return renderFlashcardsResumo(sessao);
  return renderFlashcardsInicio(u);
}
function renderFlashcardsInicio(u){
  const resumo = resumoFlashcards(u.id);
  const falsaSeguranca = assuntosComFalsaSeguranca(u.id);
  const filtro = state.filtroRota.flashcards || {};
  const podeEditar = podeGerirConteudo(u) && !state.modoAluno;
  const revs = db.revisoesFlashcards[u.id] || {};
  const vistosHoje = Object.values(revs).filter(r=>r.ultimaData===hojeISO()).length;
  const meus = meusFlashcards(u.id).slice().sort((a,b)=>(b.criadoEm||"").localeCompare(a.criadoEm||""));
  const vencidosMeus = meus.filter(c=>cartaoVencido(u.id, c.id)).length;
  const daEquipe = flashcardsDaEquipe();
  const metaCartoes = metaCartoesDoUsuario(u);
  const seqCartoes = sequenciaDiasCartoes(u.id);
  const faltamCartoes = Math.max(0, metaCartoes - vistosHoje);
  const pagMeus = paginar(meus, "flash-meus", {porPagina:20});
  const pagEquipe = paginar(daEquipe, "flash-equipe", {porPagina:20});
  return `
  <div class="page-header"><h2>Flashcards</h2><p>Cartões de conceito: você tenta lembrar, vira o cartão e diz honestamente se sabia. Serve para fixar o que a questão longa não fixa — e para atacar o assunto em que você jura que sabe e erra.</p></div>

  <div class="grid grid-2 mb-2">
  <div class="card" ${vistosHoje>=metaCartoes?'style="border-color:var(--accent)"':""}>
    <div class="flex justify-between items-center gap-2 quebra">
      <div class="cresce-220">
        <div class="card-title mb-02">Meta de cartões de hoje</div>
        <div class="text-sm muted">${vistosHoje>=metaCartoes
          ? "Meta de cartões batida. Se o dia não der para questão, o estudo de hoje já aconteceu."
          : `Faltam <strong>${faltamCartoes}</strong> ${plural(faltamCartoes,"cartão","cartões")} para fechar o dia.`}</div>
      </div>
      <div class="flex items-center gap-2 quebra">
        <div class="texto-dir">
          <div class="stat-value" style="font-size:var(--fs-xl)">${vistosHoje}/${metaCartoes}</div>
          <div class="stat-label">cartões hoje${seqCartoes?" · "+seqCartoes+" "+flexionar(seqCartoes,"dia(s) seguido(s)"):""}</div>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="abrirModalMetaCartoes()">${iconeSvg("target")} Ajustar meta</button>
      </div>
    </div>
    <div class="progress-track mt-2"><div class="progress-fill" style="width:${Math.min(100,pct(vistosHoje,metaCartoes))}%"></div></div>
    ${soNoEstatistico(`<p class="text-xs muted mt-1">Esta meta é separada da de questões, de propósito: cartão e questão treinam coisas diferentes, e num dia corrido dá para manter o ritmo só com cartões.</p>`)}
  </div>
  <div class="card">
    <div class="card-title mb-02">Baralho recomendado</div>
    <div class="text-sm muted">A plataforma escolhe a ordem: primeiro o que venceu, depois os assuntos em que sua confiança engana, depois os erros caros e só então o que você ainda não viu.</div>
    <button class="btn btn-primary mt-2" onclick="iniciarSessaoFlashcards({})">${iconeSvg("cards")} Começar</button>
  </div>
  </div>

  <div class="grid grid-4">
    <div class="stat-tile"><div class="stat-value">${resumo.vencidos}</div><div class="stat-label">${flexionar(resumo.vencidos,"cartão(ões) vencido(s)")} hoje</div></div>
    <div class="stat-tile"><div class="stat-value">${resumo.novos}</div><div class="stat-label">ainda não vistos</div></div>
    <div class="stat-tile"><div class="stat-value">${resumo.deFalsaSeguranca}</div><div class="stat-label">em assuntos de falsa segurança</div></div>
    <div class="stat-tile"><div class="stat-value">${resumo.meus}</div><div class="stat-label">cartões escritos por você</div></div>
  </div>

  <div class="card mt-2">
    <div class="card-title">${iconeSvg("search")} Pesquisar cartões</div>
    <div class="flex gap-1 quebra mt-1">
      <input class="input" id="buscaCartoesCampo" type="search" autocomplete="off" value="${escapeHtml(buscaFlashcards().texto)}" placeholder="Ex.: sepse, cetoacidose, Wells…" aria-label="Pesquisar cartões" oninput="digitarBuscaFlashcards(this.value)" style="flex:1;min-width:220px">
      <select class="select" id="buscaCartoesEscopo" aria-label="Onde pesquisar" onchange="mudarEscopoBuscaFlashcards(this.value)" style="max-width:260px">
        <option value="todos" ${buscaFlashcards().escopo==="todos"?"selected":""}>Todos da plataforma</option>
        <option value="meus" ${buscaFlashcards().escopo==="meus"?"selected":""}>Só os meus</option>
      </select>
    </div>
    <div class="text-xs muted mt-1">Procura na frente, no verso e no assunto, sem diferenciar maiúscula nem acento. "Todos da plataforma" inclui os da equipe e os do seu grupo, além dos seus.</div>
    <div id="buscaCartoesResultado" class="mt-2">${htmlResultadoBuscaFlashcards(u)}</div>
  </div>

  <div class="grid grid-3 grid-baralhos mt-2">
  <div class="card">
    <div class="card-title">Meu baralho recomendado</div>
    <div class="text-sm muted">${meus.length
      ? `Só os ${meus.length} ${plural(meus.length,"cartão","cartões")} que você escreveu, na mesma ordem do recomendado${vencidosMeus ? ` — ${vencidosMeus} ${flexionar(vencidosMeus, "vencido(s)")} hoje` : ""}. Fica de fora o que a equipe escreveu e o que a plataforma gera das suas questões.`
      : "Você ainda não escreveu cartões. Quando tiver os seus, este baralho segue a mesma ordem do recomendado, só com eles."}</div>
    <button class="btn btn-primary mt-2" ${meus.length ? "" : "disabled"} onclick="iniciarSessaoFlashcards({situacao:'meus'})">${iconeSvg("cards")} Começar</button>
  </div>
  ${falsaSeguranca.length ? `<div class="card borda-alerta">
    <div class="card-title">${iconeSvg("alert")} Só assuntos em que você erra com certeza</div>
    <p class="text-sm muted">${falsaSeguranca.slice(0,5).map(f=>escapeHtml(nomeAssunto(f.assuntoId))+" ("+f.taxa+"%)").join(" · ")}</p>
    <button class="btn btn-secondary mt-2" onclick="iniciarSessaoFlashcards({somenteFalsaSeguranca:true})">Revisar só esses</button>
  </div>` : ""}
  <div class="card">
    <div class="card-title">Monte o seu baralho</div>
    <div class="text-sm muted">Do tamanho e do assunto que você escolher: por área, especialidade ou assunto, só os vencidos, os que ainda não viu ou só os que você escreveu.</div>
    <button class="btn ${filtro.montagemAberta?"btn-secondary":"btn-primary"} mt-2" onclick="alternarMontagemBaralho()" aria-expanded="${!!filtro.montagemAberta}">${filtro.montagemAberta ? "Fechar a montagem" : iconeSvg("plus")+" Criar meu baralho"}</button>
  </div>
  </div>
  ${filtro.montagemAberta ? `<div class="card mt-2">
    <div class="card-title">Monte o seu baralho</div>
    <div class="grid grid-3">
      <div class="field"><label class="label">Grande área</label>
        <select class="select" id="flashArea" onchange="atualizarFiltroFlash()">
          <option value="">Todas</option>
          ${db.taxonomia.areas.map(a=>`<option value="${a.id}" ${filtro.areaId===a.id?"selected":""}>${escapeHtml(a.nome)}</option>`).join("")}
        </select></div>
      <div class="field"><label class="label">Especialidade</label>
        <select class="select" id="flashEsp" onchange="atualizarFiltroFlash()">
          <option value="">Todas</option>
          ${db.taxonomia.especialidades.filter(e=>!filtro.areaId || e.areaId===filtro.areaId).map(e=>`<option value="${e.id}" ${filtro.especialidadeId===e.id?"selected":""}>${escapeHtml(e.nome)}</option>`).join("")}
        </select></div>
      <div class="field"><label class="label">Assunto</label>
        <select class="select" id="flashAssunto" onchange="atualizarFiltroFlash()">
          <option value="">Todos</option>
          ${db.taxonomia.assuntos.filter(a=>!filtro.especialidadeId || a.especialidadeId===filtro.especialidadeId).map(a=>`<option value="${a.id}" ${filtro.assuntoId===a.id?"selected":""}>${escapeHtml(a.nome)}</option>`).join("")}
        </select></div>
    </div>
    <div class="grid grid-3">
      <div class="field"><label class="label">Quais cartões</label>
        <select class="select" id="flashSituacao" onchange="atualizarOpcoesBaralho()">
          ${[["","Todos (a plataforma ordena)"],["vencidos","Só os vencidos"],["novos","Só os que ainda não vi"],["meus","Só os que eu escrevi"],["livres","Só as minhas anotações (sem assunto)"]].map(([v,r])=>`<option value="${v}" ${(filtro.situacao||"")===v?"selected":""}>${r}</option>`).join("")}
        </select></div>
      ${conjuntosDoUsuario(u.id).length ? `<div class="field"><label class="label">Conjunto meu</label>
        <select class="select" id="flashConjunto" onchange="atualizarOpcoesBaralho()">
          <option value="">Qualquer</option>
          ${conjuntosDoUsuario(u.id).map(n=>`<option value="${escapeHtml(n)}" ${filtro.conjunto===n?"selected":""}>${escapeHtml(n)}</option>`).join("")}
        </select></div>` : ""}
      <div class="field"><label class="label">Nº de cartões</label>
        <input class="input" id="flashTamanho" type="number" min="1" max="100" value="${filtro.tamanho||20}" onchange="atualizarOpcoesBaralho()"></div>
    </div>
    <div class="text-sm muted mb-2" id="contagemBaralho">${textoContagemBaralho(u.id, filtro)}</div>
    <button class="btn btn-primary" onclick="iniciarSessaoFlashcards(state.filtroRota.flashcards||{})">${iconeSvg("cards")} Começar com este baralho</button>
    </div>` : ""}

  ${meus.length ? `<div class="card mt-2">
    <div class="flex justify-between items-center gap-2 quebra">
      <div class="cresce-220">
        <div class="card-title">Meus cartões (${meus.length})</div>
        <div class="text-sm muted">Os que você escreveu enquanto resolvia questões. São seus: ninguém mais vê, e entram no baralho junto com os da equipe.</div>
      </div>
      <div class="flex gap-1 quebra">
        <button class="btn btn-secondary btn-sm" onclick="abrirCartoesEmLista()">${iconeSvg("plus")} Novo cartão</button>
        <button class="btn btn-secondary btn-sm" onclick="baixarMeusCartoes()" title="Baixa seus cartões num arquivo, para levar a outra conta ou passar a um colega">Baixar meus cartões</button>
        <button class="btn btn-secondary btn-sm" onclick="abrirImportarCartoes()" title="Traz cartões de um arquivo baixado por você ou por um colega">Importar cartões</button>
        <button class="btn btn-primary btn-sm" onclick="abrirAdicionarBaralho()">${iconeSvg("cards")} Adicionar baralho</button>
      </div>
    </div>
    <div class="flex gap-1 items-center quebra mt-2" id="barraSelecaoCartoes">${htmlBarraSelecaoCartoes()}</div>
    <div class="table-wrap mt-2"><table class="tabela-fina"><thead><tr><th style="width:2rem"><input type="checkbox" aria-label="Marcar todos os cartões desta página" ${pagMeus.itens.length && pagMeus.itens.every(c=>cartaoSelecionado(c.id))?"checked":""} onchange="marcarCartoesDaPagina(this.checked, ${escapeHtml(JSON.stringify(pagMeus.itens.map(c=>c.id)))})"></th><th>Frente</th><th>Assunto</th><th>Conjunto</th><th>Criado em</th><th></th></tr></thead><tbody>
      ${pagMeus.itens.map(c=>`<tr>
        <td><input type="checkbox" data-cartao-sel="${c.id}" aria-label="Marcar o cartão" ${cartaoSelecionado(c.id)?"checked":""} onchange="marcarCartao('${c.id}', this.checked)"></td>
        <td class="text-sm celula-frente"><span class="enunciado-clicavel" title="${escapeHtml(c.frente.slice(0,300))}" onclick="abrirFormularioFlashcard('${c.id}')">${escapeHtml(c.frente.slice(0,110))}${c.frente.length>110?"…":""}</span>${badgeSugestaoFlashcard(c)}${ehGrupoDaFaculdade(c.grupoId) ? ' <span class="badge badge-muted" title="Todos da sua faculdade recebem este cartão no baralho deles">na faculdade</span>' : c.grupoId ? ' <span class="badge badge-muted" title="Os colegas do seu grupo recebem este cartão no baralho deles">no grupo</span>' : ""}</td>
        <td class="text-sm">${escapeHtml(nomeAssuntoDoCartao(c))}</td>
        <td class="text-sm">${c.conjunto ? `<span class="badge badge-muted">${escapeHtml(c.conjunto)}</span>` : '<span class="muted">—</span>'}</td>
        <td class="text-xs muted">${c.criadoEm?formatDataBR(c.criadoEm):"—"}</td>
        <td class="acoes-fina">
          ${c.questaoOrigemId?`<button class="icon-btn" title="Ver a questão que originou o cartão" onclick="abrirQuestaoCompleta('${c.questaoOrigemId}')">${iconeSvg("search")}</button>`:""}
          <button class="icon-btn" title="Editar" onclick="abrirFormularioFlashcard('${c.id}')">${iconeSvg("edit")}</button>
          ${idDaFaculdade(u) && (!c.grupoId || ehGrupoDaFaculdade(c.grupoId)) ? `<button class="icon-btn" title="${c.grupoId ? "Tirar da faculdade (volta a ser só seu)" : "Compartilhar com todos da minha faculdade"}" onclick="compartilharCartaoComFaculdade('${c.id}')">${iconeSvg("cards")}</button>` : ""}
          ${((c.grupoId && !ehGrupoDaFaculdade(c.grupoId)) || !grupoAtualDoCartao(u).oficial) ? `<button class="icon-btn" title="${c.grupoId ? "Tirar do grupo (volta a ser só seu)" : "Compartilhar com o meu grupo"}" onclick="compartilharCartaoComGrupo('${c.id}')">${iconeSvg("users")}</button>` : ""}
          ${!c.sugeridoParaEquipe || c.decisaoEm ? `<button class="icon-btn" title="Sugerir para o baralho da equipe" onclick="sugerirFlashcardParaEquipe('${c.id}')">${iconeSvg("upload")}</button>` : ""}
          <button class="icon-btn" title="Arquivar" onclick="arquivarFlashcard('${c.id}')">${iconeSvg("trash")}</button>
        </td></tr>`).join("")}
    </tbody></table></div>
    ${controlesPaginacao(pagMeus, "cartão(ões) seu(s)")}
  </div>` : `<div class="card-flat mt-2 text-sm">
    <div class="flex justify-between items-center gap-2 quebra">
      <div class="cresce-220"><strong>Escreva seus próprios cartões.</strong> Ao responder uma questão, o botão “${"Virar flashcard"}” monta um cartão já no assunto daquela questão — é o melhor momento para isso, porque o conceito que faltou ainda está fresco. Esses cartões são só seus.</div>
      <div class="flex gap-1 quebra">
        <button class="btn btn-secondary btn-sm" onclick="abrirCartoesEmLista()">${iconeSvg("plus")} Novo cartão</button>
        <button class="btn btn-primary btn-sm" onclick="abrirAdicionarBaralho()">${iconeSvg("cards")} Adicionar baralho</button>
      </div>
    </div>
  </div>`}

  ${renderCartoesDoGrupo(u)}
  ${renderCartoesDaFaculdade(u)}

  ${podeEditar ? `<div class="card mt-2">
    <div class="flex justify-between items-center gap-2 quebra">
      <div class="cresce-220"><div class="card-title">Cartões da equipe (${daEquipe.length})</div>
      <div class="text-sm muted">Material oficial, visível para todos os alunos. Os cartões pessoais que cada aluno escreve não aparecem aqui.</div></div>
      <div class="flex gap-1 quebra">
        <button class="btn btn-secondary btn-sm" onclick="navigate('material-pdf')">${iconeSvg("printer")} Imprimir baralho</button>
        <button class="btn btn-primary btn-sm" onclick="abrirFormularioFlashcard(null)">${iconeSvg("plus")} Novo cartão</button>
      </div>
    </div>
    <div class="table-wrap mt-2"><table><thead><tr><th>Frente</th><th>Assunto</th><th></th></tr></thead><tbody>
      ${pagEquipe.itens.map(c=>`<tr>
        <td class="text-sm"><span class="enunciado-clicavel" onclick="abrirFormularioFlashcard('${c.id}')">${escapeHtml(c.frente.slice(0,110))}${c.frente.length>110?"…":""}</span></td>
        <td class="text-sm">${escapeHtml(nomeAssuntoDoCartao(c))}</td>
        <td class="flex gap-1">
          <button class="icon-btn" title="Editar" onclick="abrirFormularioFlashcard('${c.id}')">${iconeSvg("edit")}</button>
          <button class="icon-btn" title="Arquivar" onclick="arquivarFlashcard('${c.id}')">${iconeSvg("trash")}</button>
        </td></tr>`).join("")}
    </tbody></table></div>
    ${controlesPaginacao(pagEquipe, "cartão(ões) da equipe")}
  </div>
  ${renderCartoesEmLote()}` : ""}

  ${modoResumido() ? explicacaoRecolhida("Como funciona o intervalo dos cartões", `<p>${COMO_FUNCIONA_CARTOES}</p>`) : `<div class="card-flat mt-2 text-sm">
    <strong>Como funciona:</strong> ${COMO_FUNCIONA_CARTOES}
  </div>`}`;
}
/* ---------- pesquisar cartões ----------
   Dois escopos: "todos" (tudo o que a pessoa enxerga: a equipe, o grupo e os
   dela — flashcardsAtivos) e "meus" (só os que ela escreveu). As palavras se
   combinam, sem acento nem maiúscula. Digitar redesenha só o resultado: a
   tela inteira tiraria o foco do campo. */
function buscaFlashcards(){
  const b = state.filtroRota.buscaFlashcards;
  return { texto: (b && b.texto) || "", escopo: (b && b.escopo) || "todos" };
}
function cartoesDaBusca(u){
  const b = buscaFlashcards();
  const termos = normalizarBusca(b.texto).split(/\s+/).filter(Boolean);
  if(!termos.length) return [];
  const base = b.escopo === "meus" ? meusFlashcards(u.id) : flashcardsAtivos(u.id);
  return base.filter(c=>{
    const texto = normalizarBusca([textoSemEnfase(c.frente), textoSemEnfase(c.verso), nomeAssuntoDoCartao(c)].join(" "));
    return termos.every(t=>texto.includes(t));
  });
}
function etiquetaDonoDoCartao(c, u){
  if(!c.usuarioId) return '<span class="badge badge-muted">equipe</span>';
  if(c.usuarioId === u.id) return '<span class="badge badge-accent">meu</span>';
  return '<span class="badge badge-muted">do meu grupo</span>';
}
function htmlResultadoBuscaFlashcards(u){
  const b = buscaFlashcards();
  if(!b.texto.trim()) return '<div class="text-sm muted">Digite uma palavra para achar cartões.</div>';
  const lista = cartoesDaBusca(u);
  if(!lista.length) return '<div class="empty-state">Nenhum cartão ' + (b.escopo==="meus" ? "seu " : "") + 'combina com "' + escapeHtml(b.texto) + '".' + (b.escopo==="meus" ? ' <button class="link-btn" onclick="mudarEscopoBuscaFlashcards(\'todos\')">Pesquisar em todos da plataforma</button>' : "") + '</div>';
  const pag = paginar(lista, "flash-busca", {porPagina:10, assinatura: b.escopo+"|"+b.texto});
  return '<div class="table-wrap"><table class="tabela-fina"><thead><tr><th>Frente</th><th>Assunto</th><th>De quem</th><th></th></tr></thead><tbody>' +
    pag.itens.map(c=>{
      const frente = textoSemEnfase(c.frente);
      return '<tr><td class="text-sm celula-frente"><span class="enunciado-clicavel" onclick="abrirCartaoDaBusca(\'' + c.id + '\')">' + escapeHtml(frente.slice(0,110)) + (frente.length>110?"…":"") + '</span></td>' +
        '<td class="text-sm">' + escapeHtml(nomeAssuntoDoCartao(c)) + '</td><td>' + etiquetaDonoDoCartao(c, u) + '</td>' +
        '<td class="acoes-fina"><button class="icon-btn" title="Estudar só este cartão" onclick="revisarSoEsteCartao(\'' + c.id + '\')">' + iconeSvg("play") + '</button></td></tr>';
    }).join("") + '</tbody></table></div>' + controlesPaginacao(pag, "cartão(ões) encontrado(s)");
}
function atualizarResultadoBuscaFlashcards(){
  const alvo = document.getElementById("buscaCartoesResultado");
  if(alvo) alvo.innerHTML = htmlResultadoBuscaFlashcards(usuarioAtual());
}
function digitarBuscaFlashcards(valor){
  state.filtroRota.buscaFlashcards = { ...buscaFlashcards(), texto: valor };
  atualizarResultadoBuscaFlashcards();
}
function mudarEscopoBuscaFlashcards(escopo){
  state.filtroRota.buscaFlashcards = { ...buscaFlashcards(), escopo: escopo === "meus" ? "meus" : "todos" };
  render();
}
function abrirCartaoDaBusca(id){
  const c = getFlashcard(id); if(!c) return;
  abrirModalTitulado(nomeAssuntoDoCartao(c), `
    <div class="card-flat"><div class="text-xs muted">Pergunta</div><div class="mt-1" style="white-space:pre-wrap">${escapeHtml(textoSemEnfase(c.frente))}</div></div>
    <div class="card-flat mt-1"><div class="text-xs muted">Resposta</div><div class="mt-1" style="white-space:pre-wrap">${escapeHtml(textoSemEnfase(c.verso))}</div></div>
    <div class="flex gap-1 mt-2"><button class="btn btn-primary" onclick="fecharModal();revisarSoEsteCartao('${c.id}')">${iconeSvg("cards")} Estudar só este</button><button class="btn btn-secondary" onclick="fecharModal()">Fechar</button></div>`);
}
const COMO_FUNCIONA_CARTOES = `cada cartão tem seu próprio intervalo. "Sabia" empurra o cartão para longe; nenhum cartão volta antes de 1 semana; "quase" fica sempre no prazo mínimo de 7 dias, porque lembrar com esforço é exatamente o sinal de que o conceito ainda não está firme; "não lembrei" devolve o cartão em 7 dias. Esse histórico é separado do das questões: dá para saber o conceito e ainda assim errar a questão, e a plataforma trata os dois como coisas diferentes.`;
/* Seleção de vários cartões seus para arquivar ou sugerir à equipe de uma vez.
   Vive em `state.filtroRota` (some ao sair da tela) e é só de cartões pessoais.
   Marcar não redesenha a tela, só a barra: a lista não pula de lugar. */
function idsDeCartoesSelecionados(){
  const sel = state.filtroRota.cartoesSelecionados || {};
  const meus = new Set(meusFlashcards(usuarioAtual().id).map(c=>c.id));   // cartão arquivado ou apagado sai da seleção
  return Object.keys(sel).filter(id => sel[id] && meus.has(id));
}
function cartaoSelecionado(id){ return !!(state.filtroRota.cartoesSelecionados || {})[id]; }
function htmlBarraSelecaoCartoes(){
  const n = idsDeCartoesSelecionados().length;
  return n
    ? `<span class="text-sm"><strong>${n}</strong> ${flexionar(n, "selecionado(s)")}</span>
       <button class="btn btn-secondary btn-sm" onclick="sugerirCartoesSelecionadosParaEquipe()">${iconeSvg("upload")} Sugerir à equipe</button>
       <button class="btn btn-danger btn-sm" onclick="arquivarCartoesSelecionados()">${iconeSvg("trash")} Arquivar selecionados</button>
       <button class="btn btn-ghost btn-sm" onclick="limparSelecaoDeCartoes()">Limpar seleção</button>`
    : `<span class="text-xs muted">Marque os cartões na primeira coluna para arquivar ou sugerir vários à equipe de uma vez.</span>`;
}
function atualizarBarraSelecaoCartoes(){
  const el = document.getElementById("barraSelecaoCartoes"); if(el) el.innerHTML = htmlBarraSelecaoCartoes();
}
function marcarCartao(id, marcado){
  const sel = state.filtroRota.cartoesSelecionados = state.filtroRota.cartoesSelecionados || {};
  if(marcado) sel[id] = true; else delete sel[id];
  atualizarBarraSelecaoCartoes();
}
function marcarCartoesDaPagina(marcado, ids){
  ids.forEach(id => marcarCartao(id, marcado));
  document.querySelectorAll("[data-cartao-sel]").forEach(c => { c.checked = cartaoSelecionado(c.dataset.cartaoSel); });
}
function limparSelecaoDeCartoes(){ state.filtroRota.cartoesSelecionados = {}; render(); }
function arquivarCartoesSelecionados(){
  const ids = idsDeCartoesSelecionados(); if(!ids.length) return;
  abrirModal(`${cabecalhoJanela("Arquivar " + ids.length+" "+plural(ids.length,"cartão","cartões")+"")}
    <p>Os ${ids.length} cartões selecionados saem do seu baralho. O histórico de revisão deles fica guardado, caso você queira retomá-los depois.</p>
    <div class="flex gap-1 mt-2"><button class="btn btn-danger" onclick="arquivarCartoesSelecionadosConfirmado()">Arquivar ${ids.length}</button><button class="btn btn-secondary" onclick="fecharModalComConfirmacao()">Cancelar</button></div>`);
}
function arquivarCartoesSelecionadosConfirmado(){
  const ids = idsDeCartoesSelecionados();
  ids.forEach(id => {
    const c = (db.flashcards||[]).find(x=>x.id===id);
    if(!podeMexerNoCartao(c)) return;
    c.status = "arquivado";
    nuvemRegistrar({cartaoPessoal:c});
  });
  state.filtroRota.cartoesSelecionados = {};
  saveState(); fecharModal(); toast(ids.length+" "+plural(ids.length,"cartão","cartões")+" "+flexionar(ids.length, "arquivado(s)")+"."); render();
}
function sugerirCartoesSelecionadosParaEquipe(){
  const u = usuarioAtual();
  const cartoes = idsDeCartoesSelecionados().map(id => (db.flashcards||[]).find(x=>x.id===id)).filter(c => c && c.usuarioId === u.id);
  const elegiveis = cartoes.filter(c => !c.sugeridoParaEquipe || c.decisaoEm);   // os que já esperam decisão ficam como estão
  if(!elegiveis.length){ toast("Os cartões marcados já estão esperando a decisão da equipe.", "err"); return; }
  elegiveis.forEach(marcarCartaoComoSugerido);
  state.filtroRota.cartoesSelecionados = {};
  saveState();
  const jaEsperavam = cartoes.length - elegiveis.length;
  toast(elegiveis.length+" "+plural(elegiveis.length,"cartão","cartões")+" "+flexionar(elegiveis.length, "enviado(s)")+" para aprovação da coordenação/professor" + (jaEsperavam ? " · " + jaEsperavam + " já estava(m) esperando decisão" : "") + ". Continuam no seu baralho enquanto isso.");
  render();
}
function atualizarFiltroFlash(){
  const f = state.filtroRota.flashcards = state.filtroRota.flashcards || {};
  const area = document.getElementById("flashArea").value;
  const esp = document.getElementById("flashEsp").value;
  const ass = document.getElementById("flashAssunto").value;
  // trocar de área/especialidade zera os níveis abaixo, pra não ficar filtro incoerente
  if(area !== (f.areaId||"")){ f.areaId = area||null; f.especialidadeId = null; f.assuntoId = null; }
  else if(esp !== (f.especialidadeId||"")){ f.especialidadeId = esp||null; f.assuntoId = null; }
  else f.assuntoId = ass||null;
  render();
}
/* O botão "Criar meu baralho" abre as opções de montagem; a escolha (área,
   situação, tamanho) fica em state.filtroRota.flashcards e sobrevive aos
   redesenhos da tela. */
function alternarMontagemBaralho(){
  const f = state.filtroRota.flashcards = state.filtroRota.flashcards || {};
  f.montagemAberta = !f.montagemAberta;
  render();
}
function atualizarOpcoesBaralho(){
  const f = state.filtroRota.flashcards = state.filtroRota.flashcards || {};
  f.situacao = document.getElementById("flashSituacao").value || null;
  f.tamanho = Math.max(1, Math.min(100, parseInt(document.getElementById("flashTamanho").value) || 20));
  const selConjunto = document.getElementById("flashConjunto");
  f.conjunto = selConjunto && selConjunto.value ? selConjunto.value : null;
  const c = document.getElementById("contagemBaralho");
  if(c) c.textContent = textoContagemBaralho(usuarioAtual().id, f);
}
// quantos cartões o recorte tem de verdade, antes de começar: evita a sessão vazia
function textoContagemBaralho(usuarioId, filtro){
  const n = montarBaralhoFlashcards(usuarioId, 1000, filtro || {}).length;
  const tam = Math.min(n, (filtro && filtro.tamanho) || 20);
  return n ? n+" "+plural(n,"cartão","cartões")+" neste recorte — o baralho terá " + tam + "." : "Nenhum cartão neste recorte. Tente um filtro mais amplo.";
}
function iniciarSessaoFlashcards(filtro){
  const u = usuarioAtual();
  const cartoes = montarBaralhoFlashcards(u.id, (filtro && filtro.tamanho) || 20, filtro||{});
  if(!cartoes.length){ toast("Não há cartões para este recorte ainda. Tente um filtro mais amplo, ou peça à equipe para cadastrar cartões desse assunto.", "err"); return; }
  // o recorte fica na sessão (cópia: o filtro da tela muda depois): "Mais uma rodada" repete o mesmo baralho, e não o recomendado
  state.sessaoFlash = { cartoes, indice:0, virado:false, notas:[], finalizada:false, filtro:copiaProfunda(filtro||{}) };
  navigate("flashcards");
}
function maisUmaRodadaFlashcards(){
  const s = state.sessaoFlash;
  iniciarSessaoFlashcards((s && s.filtro) || {});
}
function virarFlashcard(){
  if(haTextoSelecionado()) return;   // quem arrastou para destacar não quis virar o cartão
  const s = state.sessaoFlash; if(!s) return;
  s.virado = !s.virado;
  s.animarVirada = true;   // só o clique do usuário gira o cartão (ver renderFlashcardEmSessao)
  render();
}
function responderFlashcard(nota){
  const s = state.sessaoFlash; if(!s) return;
  const cartao = s.cartoes[s.indice];
  registrarRevisaoFlashcard(usuarioAtual().id, cartao.id, nota);
  // reavaliar um cartão revisitado troca a nota da sessão em vez de duplicá-la
  const anterior = s.notas.findIndex(n=>n.cartaoId===cartao.id);
  if(anterior>=0) s.notas[anterior] = {cartaoId:cartao.id, nota}; else s.notas.push({cartaoId:cartao.id, nota});
  if(s.indice < s.cartoes.length-1){ s.indice++; s.virado = false; }
  else s.finalizada = true;
  render(); window.scrollTo(0,0);
  retroAoAvaliarCartao(nota); retroTransicao();
}
function pularFlashcard(delta){
  const s = state.sessaoFlash; if(!s) return;
  s.indice = Math.max(0, Math.min(s.cartoes.length-1, s.indice+delta));
  s.virado = false; render(); retroTransicao();
}
function sairDaSessaoFlash(){ state.sessaoFlash = null; navigate("flashcards"); }
function renderFlashcardEmSessao(s){
  const cartao = s.cartoes[s.indice];
  const assunto = nomeAssuntoDoCartao(cartao);
  const rev = revisaoDoCartao(usuarioAtual().id, cartao.id);
  const favoritoAqui = isFavoritoCartao(usuarioAtual().id, cartao.id);
  /* O giro é resposta ao clique de virar, não ao desenho do cartão: sem esta
     trava, todo redesenho de um cartão virado (favoritar, destacar, editar,
     passar para o próximo) refazia a animação e o cartão "rodava" sozinho. */
  const girar = !!(s.animarVirada && s.virado);
  s.animarVirada = false;
  /* .flash-sessao: o cabeçalho, a barra e o porquê na mesma coluna do cartão.
     Soltos na largura da página, ficavam colados à esquerda enquanto o
     cartão ia para o meio, e a tela toda parecia torta para a esquerda. */
  return `<div class="flash-sessao">
  <div class="flex justify-between items-center mb-2">
    <div class="text-sm muted">Cartão ${s.indice+1} de ${s.cartoes.length}</div>
    <button class="btn btn-ghost btn-sm" onclick="sairDaSessaoFlash()">Sair</button>
  </div>
  <div class="progress-track mb-3"><div class="progress-fill" style="width:${pct(s.notas.length, s.cartoes.length)}%"></div></div>
  <div class="why-tag">${iconeSvg("target")}<span>${escapeHtml(assunto)}${cartao.origem==="questao"?" · gerado de uma questão que você errou com certeza ou acertou no chute":""}${rev&&rev.vistas?" · visto "+rev.vistas+"x":""}</span></div>
  <div class="flash-palco">
    <div class="flashcard ${s.virado?"virado":""}${girar?" girando":""} area-gesto" id="areaGestoQuestao" onclick="virarFlashcard()">
      ${podeMexerNoCartao(cartao) && cartao.id.indexOf("fc-q-")!==0 ? `<button class="icon-btn flash-editar" title="Editar este cartão" aria-label="Editar este cartão" onclick="event.stopPropagation();abrirFormularioFlashcard('${cartao.id}')">${iconeSvg("edit")}</button>` : ""}
      <button class="icon-btn flash-favorito" title="${favoritoAqui?"Tirar dos favoritos":"Salvar este cartão nos favoritos"}" aria-label="${favoritoAqui?"Tirar este cartão dos favoritos":"Salvar este cartão nos favoritos"}" onclick="event.stopPropagation();toggleFavoritoCartaoUI('${cartao.id}')" style="${favoritoAqui?"border-color:var(--amber);color:var(--amber)":""}">${iconeSvg("star")}</button>
      <div class="flash-etiqueta">${s.virado?"Resposta":"Pergunta"}</div>
      ${cartao.imagemUrl ? `<div class="qcard-img-wrap"><img class="qcard-img" src="${escapeHtml(cartao.imagemUrl)}" alt="${escapeHtml(cartao.imagemLegenda||"Imagem do cartão")}" loading="lazy">${cartao.imagemLegenda?`<div class="qcard-img-legenda">${escapeHtml(cartao.imagemLegenda)}</div>`:""}</div>` : ""}
      ${s.virado
        ? `<div class="flash-verso" ${atributoDestacavel(alvoDeCartao(cartao.id,"verso"))}>${htmlComDestaques(cartao.verso, alvoDeCartao(cartao.id,"verso"))}</div>${cartao.fonte ? `<div class="text-xs muted mt-1">Fonte: ${escapeHtml(cartao.fonte)}${cartao.revisao==="pendente" && podeGerirConteudo() ? ' · <span class="badge badge-amber">revisão pendente</span>' : ""}</div>` : ""}`
        : `<div class="flash-frente" ${atributoDestacavel(alvoDeCartao(cartao.id,"frente"))}>${htmlComDestaques(cartao.frente, alvoDeCartao(cartao.id,"frente"))}</div>`}
      <div class="flash-toque">${iconeSvg("refresh")} ${s.virado?"Clique no cartão para ver a pergunta de novo":"Clique no cartão para ver a resposta"}${htmlDicaDoControle("direita")}</div>
    </div>
  </div>
  ${s.virado ? `<div class="flash-notas">
    <button class="flash-nota ruim" onclick="responderFlashcard('naolembrei')">Não lembrei${htmlDicaDoControleNotaCartao("naolembrei")}<small>volta em 1 semana</small></button>
    <button class="flash-nota medio" onclick="responderFlashcard('quase')">Quase${htmlDicaDoControleNotaCartao("quase")}<small>volta em 1 semana</small></button>
    <button class="flash-nota bom" onclick="responderFlashcard('sabia')">Sabia${htmlDicaDoControleNotaCartao("sabia")}<small>vai para longe</small></button>
  </div>
  <p class="text-xs muted mt-1" style="text-align:center;max-width:640px;margin-left:auto;margin-right:auto">Responda com honestidade: o intervalo do cartão depende disso, e enganar o algoritmo aqui só faz você revisar na véspera da prova o que devia ter fixado agora.</p>`
  : `<p class="text-xs muted mt-2" style="text-align:center">Tente lembrar antes de virar — é a tentativa, e não a leitura, que fixa.</p>`}
  ${cartao.origem==="questao" ? `<div class="flex justify-center mt-2"><button class="btn btn-ghost btn-sm" onclick="abrirQuestaoCompleta('${cartao.questaoId}')">${iconeSvg("search")} Ver a questão inteira</button></div>` : ""}
  <div class="dica-arrastar">${iconeSvg("swipe")}<span>arraste para o lado para passar de cartão</span></div></div>`;
}
function renderFlashcardsResumo(s){
  const cont = {naolembrei:0, quase:0, sabia:0};
  s.notas.forEach(n=>cont[n.nota]++);
  const total = s.notas.length;
  const aRever = s.notas.filter(n=>n.nota!=="sabia");
  /* Cartão da miscelânea não tem assunto: sem assunto não há questão para
     treinar. Só oferece a ponte se algum pendente tem assunto — e, quando
     todos são soltos, a tela diz por que o botão não aparece. */
  const assuntosPendentes = assuntosPendentesDaSessaoFlash(s);
  const soMiscelanea = aRever.length > 0 && !assuntosPendentes.length;
  return `
  <div class="page-header"><h2>Fim da revisão rápida</h2><p>${total} ${plural(total,"cartão","cartões")} ${flexionar(total, "revisado(s)")}. Cada um já tem nova data de retorno.</p></div>
  <div class="grid grid-3">
    <div class="stat-tile"><div class="stat-value">${cont.sabia}</div><div class="stat-label">sabia</div></div>
    <div class="stat-tile"><div class="stat-value">${cont.quase}</div><div class="stat-label">quase — voltam em poucos dias</div></div>
    <div class="stat-tile"><div class="stat-value">${cont.naolembrei}</div><div class="stat-label">não lembrei — voltam em 1 semana</div></div>
  </div>
  ${aRever.length ? `<div class="card mt-2">
    <div class="card-title">O que ficou pendente</div>
    ${aRever.map(n=>{ const c = getFlashcard(n.cartaoId); if(!c) return ""; return `<div class="card-flat mb-1">
      <div class="text-sm peso-600">${escapeHtml(c.frente.slice(0,160))}${c.frente.length>160?"…":""}</div>
      <div class="text-xs muted mt-1">${escapeHtml(nomeAssuntoDoCartao(c))} · ${n.nota==="quase"?"lembrou com esforço":"não lembrou"}</div>
    </div>`; }).join("")}
  </div>` : `<div class="card mt-2"><p class="text-sm">Você acertou todos de primeira. Se isso se repetir, vale aumentar o recorte do baralho ou voltar para as questões — cartão fácil demais deixa de ensinar.</p></div>`}
  <div class="flex gap-1 mt-2 quebra">
    <button class="btn btn-primary" onclick="maisUmaRodadaFlashcards()">Mais uma rodada</button>
    ${assuntosPendentes.length ? `<button class="btn btn-secondary" onclick="praticarQuestoesDoBaralho()">Praticar questões desses assuntos</button>` : ""}
    <button class="btn btn-ghost" onclick="sairDaSessaoFlash()">Encerrar</button>
  </div>
  ${soMiscelanea ? `<p class="text-xs muted mt-1">Não há “praticar questões” aqui porque os cartões pendentes são da miscelânea (sem assunto) — não há assunto de onde puxar questões.</p>` : ""}`;
}
// assuntos dos cartões que ficaram pendentes na sessão (miscelânea não tem assunto e fica de fora)
function assuntosPendentesDaSessaoFlash(s){
  return [...new Set(s.notas.filter(n=>n.nota!=="sabia").map(n=>{ const c = getFlashcard(n.cartaoId); return c?c.assuntoId:null; }).filter(Boolean))];
}
/* Ponte entre os dois formatos: depois do cartão, treinar a questão do mesmo
   assunto é o que transforma o conceito decorado em raciocínio. */
function praticarQuestoesDoBaralho(){
  const s = state.sessaoFlash; if(!s) return;
  const assuntos = assuntosPendentesDaSessaoFlash(s);
  const pool = questoesParaEstudo(usuarioAtual().id).filter(q=>assuntos.includes(q.assuntoId));
  if(!pool.length){ toast("Ainda não há questões cadastradas nesses assuntos.", "err"); return; }
  const itens = embaralhar(pool).slice(0,15).map(q=>({questaoId:q.id, motivo:"Assunto que ficou pendente na revisão rápida"}));
  state.sessaoFlash = null;
  iniciarSessaoComLista(itens, "pratica");
}
/* Formulário de cartão, usado por três caminhos diferentes:
     - equipe criando material oficial (Flashcards > Novo cartão)
     - aluno editando um cartão que ele mesmo escreveu
     - QUALQUER usuário transformando a questão que acabou de responder num
       cartão (opts.questaoId) — nesse caso o assunto já vem escolhido

   Quem não gere conteúdo só cria cartão PESSOAL: entra no baralho dele e não
   aparece para mais ninguém. É caderno de estudo, não material publicado. */
/* <option>s de todos os assuntos, agrupados por grande área, para os <select>
   de cartão (um só e baralho inteiro): "Especialidade › Assunto". */
/* Cartão sem assunto é a "miscelânea": anotação solta da pessoa, que não
   precisa caber num assunto do banco para entrar no baralho dela. */
/* Conjunto = nome que a pessoa dá a um grupo de cartões SEUS ("Cardio R1",
   "Erros do simulado"): uma subdivisão do baralho próprio, escolhida na hora de
   montar o baralho para revisar. Texto livre, sem cadastro à parte: o conjunto
   existe enquanto algum cartão o usa. */
function conjuntosDoUsuario(usuarioId){
  return [...new Set(meusFlashcards(usuarioId).map(c=>c.conjunto).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
}
function lerConjuntoDoCampo(idCampo){
  const el = document.getElementById(idCampo);
  return el ? el.value.trim().replace(/\s+/g," ").slice(0,60) : "";
}
function htmlCampoConjunto(usuarioId, atual, idCampo){
  return `<div class="field"><label class="label">Conjunto (opcional)</label>
    <input class="input" id="${idCampo}" list="${idCampo}Opcoes" maxlength="60" value="${escapeHtml(atual||"")}" placeholder="Ex.: Cardio R1 — deixe vazio para não agrupar">
    <datalist id="${idCampo}Opcoes">${conjuntosDoUsuario(usuarioId).map(n=>`<option value="${escapeHtml(n)}">`).join("")}</datalist>
    <div class="hint mt-1">Dê um nome para agrupar estes cartões numa subdivisão só sua. Depois, em "Criar meu baralho", dá para revisar só esse conjunto.</div>
  </div>`;
}
function nomeAssuntoDoCartao(c){ return c && c.assuntoId ? nomeAssunto(c.assuntoId) : "Miscelânea (sem assunto)"; }
function opcoesDeAssuntoAgrupadas(selecionado){
  return db.taxonomia.areas.map(area=>`<optgroup label="${escapeHtml(area.nome)}">${
    db.taxonomia.especialidades.filter(e=>e.areaId===area.id).map(e=>
      db.taxonomia.assuntos.filter(a=>a.especialidadeId===e.id).map(a=>
        `<option value="${a.id}" ${selecionado===a.id?"selected":""}>${escapeHtml(e.nome)} › ${escapeHtml(a.nome)}</option>`).join("")).join("")
  }</optgroup>`).join("");
}
function abrirFormularioFlashcard(id, opts){
  opts = opts || {};
  const u = usuarioAtual();
  /* Criar cartão pessoal é uma tela só: a lista, que abre com UMA linha e
     cresce (um cartão ou vários). O formulário abaixo fica para editar, para
     virar flashcard uma questão (assunto e gabarito vêm dela) e para a equipe. */
  // opts.verso/opts.frente: cartão que já nasce de um trecho (resumo) vai direto ao formulário preenchido
  if(!id && !opts.questaoId && !opts.verso && !opts.frente && !(podeGerirConteudo() && !state.modoAluno)){ abrirCartoesEmLista(); return; }
  const c = id ? (db.flashcards||[]).find(x=>x.id===id) : null;
  if(c && c.usuarioId && c.usuarioId!==u.id){ toast("Este cartão é de outro usuário.", "err"); return; }
  if(c && !c.usuarioId && !podeGerirConteudo()){ toast("Cartões da equipe só podem ser editados por professores e administradores de conteúdo.", "err"); return; }

  const daEquipe = podeGerirConteudo() && !state.modoAluno && !(c && c.usuarioId);
  const questao = opts.questaoId ? getQuestao(opts.questaoId) : null;
  // assunto pré-selecionado: o do cartão em edição, ou o da questão de origem
  const assuntoEscolhido = c ? c.assuntoId : (questao ? questao.assuntoId : (opts.assuntoId || null));
  // "sem assunto" vai no topo (e já marcado) ao editar uma anotação; nos outros
  // caminhos fica no fim, para o primeiro assunto continuar sendo o padrão
  const semAssuntoNoTopo = !!(c && !c.assuntoId);
  const opcaoSemAssunto = `<option value="" ${semAssuntoNoTopo?"selected":""}>Sem assunto — miscelânea (minhas anotações)</option>`;
  const titulo = c ? "Editar cartão" : (questao ? "Virar flashcard" : "Novo cartão");
  state.filtroRota.imagemFlashcard = c ? (c.imagemUrl || "") : "";

  abrirModal(`
    ${cabecalhoJanela(titulo, questao ? {minimizavel: "Cartão em montagem"} : null)}
    ${questao ? `<div class="card-flat mb-2">
      <div class="text-xs muted" style="font-weight:700;letter-spacing:.06em;text-transform:uppercase">Questão de origem</div>
      <div class="text-sm mt-1">${escapeHtml(questao.enunciado.slice(0,220))}${questao.enunciado.length>220?"…":""}</div>
      <div class="text-xs muted mt-1">${escapeHtml(questao.banca)} · ${anoDaProva(questao)} · ${ehDissertativa(questao) ? "dissertativa" : "gabarito "+escapeHtml(questao.gabarito)}</div>
    </div>` : ""}
    <p class="text-sm muted">Cartão bom é curto e cobra UMA coisa. Se a frente precisa de dois parágrafos, provavelmente são dois cartões — ou é caso de questão, não de flashcard.</p>
    ${!daEquipe ? `<div class="card-flat mt-2 text-xs">${iconeSvg("user")} Este cartão fica <strong>só no seu baralho</strong>. Ninguém mais vê, e ele entra nas suas revisões junto com os cartões da equipe.</div>` : ""}
    <div class="field mt-2"><label class="label">Assunto</label>
      <select class="select" id="fcAssunto">
        ${semAssuntoNoTopo ? opcaoSemAssunto : ""}
        ${opcoesDeAssuntoAgrupadas(assuntoEscolhido)}
        ${semAssuntoNoTopo ? "" : opcaoSemAssunto}
      </select>
      ${questao ? `<div class="hint mt-1">Já veio marcado com o assunto da questão (${escapeHtml(nomeAssunto(questao.assuntoId))}). Troque se o seu cartão for sobre outra coisa.</div>` : ""}
    </div>
    ${!daEquipe ? htmlCampoConjunto(u.id, c ? c.conjunto : "", "fcConjunto") : ""}
    <div class="field"><label class="label">Frente (a pergunta)</label><textarea class="textarea" id="fcFrente" style="min-height:80px" placeholder="${questao?"Ex.: o conceito que faltou para você acertar esta questão, virado em pergunta curta.":"Ex.: Qual é o tempo-alvo para angioplastia primária no IAM com supra?"}">${escapeHtml(c?c.frente:(opts.frente||""))}</textarea></div>
    <div class="field"><label class="label">Verso (a resposta)</label><textarea class="textarea" id="fcVerso" style="min-height:120px" placeholder="Resposta direta, em uma ou duas frases, com a justificativa essencial.">${escapeHtml(c?c.verso:(opts.verso||""))}</textarea></div>
    ${questao && !c ? `<button class="link-btn mb-2" onclick="preencherCartaoComGabarito('${questao.id}')">Preencher o verso com o gabarito comentado</button>` : ""}
    <div class="field">
      <label class="label">Imagem (opcional — ECG, fundo de olho, lesão de pele...)</label>
      <div id="fcImagemPreview" class="mb-1">${state.filtroRota.imagemFlashcard ? `<img src="${escapeHtml(state.filtroRota.imagemFlashcard)}" style="max-height:180px;max-width:100%;border:1px solid var(--border);border-radius:var(--radius-sm)" alt="">` : '<span class="text-xs muted">Nenhuma imagem anexada.</span>'}</div>
      <div class="flex gap-1 quebra">
        <label class="btn btn-secondary btn-sm clicavel">${iconeSvg("upload")} Enviar arquivo<input type="file" accept="image/*" style="display:none" onchange="carregarImagemFlashcard(this)"></label>
        <button class="btn btn-ghost btn-sm" onclick="definirImagemFlashcardPorUrl()">Usar link (URL)</button>
        ${state.filtroRota.imagemFlashcard ? `<button class="btn btn-ghost btn-sm" onclick="removerImagemFlashcard()">Remover imagem</button>` : ""}
      </div>
      <input class="input mt-1" id="fcImagemLegenda" placeholder="Legenda (ex.: ECG de 12 derivações, ritmo de base)" value="${escapeHtml(c?(c.imagemLegenda||""):"")}">
      <div class="hint mt-1">A imagem aparece na frente do cartão, antes de virar — ideal para cartões de reconhecimento (identifique o achado antes de ver a resposta).</div>
    </div>
    <p class="text-xs muted">${daEquipe
      ? "Mesma regra de conteúdo das questões: escrita autoral, baseada em diretrizes, consensos e protocolos oficiais. Nada copiado de cursinho, apostila ou banco comercial."
      : "Escreva com suas palavras. Cartão copiado do enunciado inteiro não ensina nada — o esforço de resumir é metade do aprendizado."}</p>
    <div class="flex gap-1 mt-2"><button class="btn btn-primary" onclick="salvarFlashcard('${id||""}','${opts.questaoId||""}')">Salvar cartão</button><button class="btn btn-secondary" onclick="fecharModalComConfirmacao()">Cancelar</button></div>`);
}
/* Atalho: joga o gabarito comentado no verso, para o aluno editar em cima
   em vez de começar da folha em branco. */
function preencherCartaoComGabarito(qid){
  const q = getQuestao(qid); if(!q) return;
  const alt = (q.alternativas||[]).find(a=>a.id===q.gabarito);
  const texto = (ehDissertativa(q) ? "Resposta esperada: "+q.respostaEsperada : alt ? q.gabarito+") "+alt.texto : "Gabarito: "+q.gabarito) + (q.explicacaoGeral ? "\n\n"+textoSemEnfase(q.explicacaoGeral) : "");
  const campo = document.getElementById("fcVerso");
  if(campo){ campo.value = texto; campo.focus(); }
}
function salvarFlashcard(id, questaoOrigemId){
  const frente = (document.getElementById("fcFrente").value||"").trim();
  const verso = (document.getElementById("fcVerso").value||"").trim();
  const assuntoId = document.getElementById("fcAssunto").value;
  const imagemUrl = state.filtroRota.imagemFlashcard || "";
  const imagemLegenda = (document.getElementById("fcImagemLegenda").value||"").trim();
  if(!frente || !verso){ toast("Preencha frente e verso.", "err"); return; }
  // sem assunto só vale para anotação pessoal: o baralho da equipe é organizado por assunto
  const ehDaEquipe = id ? !!(db.flashcards||[]).find(x=>x.id===id && !x.usuarioId) : (podeGerirConteudo() && !state.modoAluno);
  if(!assuntoId && ehDaEquipe){ toast("Cartão da equipe precisa de um assunto. Sem assunto é só para anotações pessoais.", "err"); return; }
  const u = usuarioAtual();
  if(!db.flashcards) db.flashcards = [];
  if(id){
    const c = db.flashcards.find(x=>x.id===id);
    if(!c) { toast("Cartão não encontrado.", "err"); return; }
    if(c.usuarioId && c.usuarioId!==u.id){ toast("Este cartão é de outro usuário.", "err"); return; }
    if(!c.usuarioId && !podeGerirConteudo()){ toast("Cartões da equipe só podem ser editados por professores e administradores.", "err"); return; }
    Object.assign(c, {frente, verso, assuntoId, imagemUrl, imagemLegenda});
    if(c.usuarioId) c.conjunto = lerConjuntoDoCampo("fcConjunto");
    if(c.usuarioId) nuvemRegistrar({cartaoPessoal:c});
  } else {
    // sem permissão de conteúdo (ou em modo aluno) o cartão nasce pessoal
    const pessoal = !(podeGerirConteudo() && !state.modoAluno);
    db.flashcards.push({
      id: uid("fc"), frente, verso, assuntoId, imagemUrl, imagemLegenda,
      origem: pessoal ? "aluno" : "autoral",
      usuarioId: pessoal ? u.id : null,
      conjunto: pessoal ? lerConjuntoDoCampo("fcConjunto") : "",
      questaoOrigemId: questaoOrigemId || null,
      status: "ativo", criadoPor: u.id, criadoEm: hojeISO(),
    });
    const novoCartao = db.flashcards[db.flashcards.length-1];
    if(novoCartao.usuarioId) nuvemRegistrar({cartaoPessoal:novoCartao});
  }
  state.filtroRota.imagemFlashcard = "";
  saveState(); fecharModal();
  toast(id ? "Cartão atualizado." : "Cartão criado. Ele entra na sua próxima revisão rápida.");
  render();
}
/* ---------- promoção de cartão pessoal para o baralho da equipe -----------
   Hoje os dois mundos (cartão pessoal do aluno e baralho oficial da equipe)
   não se comunicam. Isto abre uma ponte com aprovação no meio: o aluno
   sugere, mas o cartão só vira material da equipe (visível a todos) depois
   que um professor ou administrador de conteúdo aprova — mesma lógica já
   usada para questões sugeridas (ver aprovarQuestaoSugerida). Até lá, o
   cartão continua sendo só do aluno, então nada muda para ele enquanto
   espera. */
function badgeSugestaoFlashcard(c){
  if(!c.sugeridoParaEquipe) return "";
  if(c.decisaoEm) return c.aprovadoEm
    ? ` <span class="badge badge-accent">promovido</span>`
    : ` <span class="badge badge-danger" title="${escapeHtml(c.motivoRecusa||"")}">recusado</span>`;
  return ` <span class="badge badge-amber">aguardando aprovação</span>`;
}
/* COMPARTILHAR COM O GRUPO. O cartão continua sendo de quem o escreveu (só
   essa pessoa edita e arquiva), mas os colegas do grupo o recebem no
   baralho. Compartilhar e sugerir à equipe são caminhos separados — o
   cartão só segue um deles por vez, porque na nuvem cada um é uma linha
   com um destino (03e). */
function grupoAtualDoCartao(u){ return grupoPrincipalDeQuestoes(u); }
function compartilharCartaoComGrupo(id){
  const u = usuarioAtual();
  const c = (db.flashcards||[]).find(x=>x.id===id);
  if(!c || c.usuarioId!==u.id){ toast("Cartão não encontrado.", "err"); return; }
  if(c.grupoId){
    c.grupoAntigoId = c.grupoId;      // a nuvem precisa saber de qual grupo retirar
    delete c.grupoId;
    toast("O cartão voltou a ser só seu.");
  }else{
    const g = grupoAtualDoCartao(u);
    if(g.oficial){ toast("Entre num grupo em Meu Grupo para compartilhar cartões com os colegas.", "err"); return; }
    if(c.sugeridoParaEquipe && !c.decisaoEm){ toast("Este cartão está esperando a decisão da equipe. Depois dela, você pode compartilhá-lo.", "err"); return; }
    c.grupoId = g.id; delete c.grupoAntigoId;
    toast("Cartão compartilhado com o grupo "+g.nome+".");
  }
  if(c.usuarioId) nuvemRegistrar({cartaoPessoal:c});
  saveState(); render();
}
function ehGrupoDaFaculdade(grupoId){ return typeof grupoId === "string" && grupoId.indexOf("faculdade:") === 0; }
function compartilharCartaoComFaculdade(id){
  const u = usuarioAtual();
  const c = (db.flashcards||[]).find(x=>x.id===id);
  if(!c || c.usuarioId!==u.id){ toast("Cartão não encontrado.", "err"); return; }
  const alvo = idDaFaculdade(u);
  if(!alvo){ toast("Só dá para compartilhar por faculdade quem escolheu uma faculdade no cadastro (não vale “Outra”).", "err"); return; }
  if(ehGrupoDaFaculdade(c.grupoId)){
    c.grupoAntigoId = c.grupoId; delete c.grupoId;
    toast("O cartão voltou a ser só seu.");
  }else{
    if(c.grupoId){ toast("Este cartão está compartilhado com um grupo. Tire-o de lá antes (um destino por vez).", "err"); return; }
    if(c.sugeridoParaEquipe && !c.decisaoEm){ toast("Este cartão está esperando a decisão da equipe. Depois dela, você pode compartilhá-lo.", "err"); return; }
    c.grupoId = alvo; delete c.grupoAntigoId;
    toast("Cartão compartilhado com todos de " + faculdadeDoUsuario(u) + (nuvemLigada() ? "." : ". Sem conta na nuvem, ele só chega aos outros quando você entrar com ela."));
  }
  nuvemRegistrar({cartaoPessoal:c});
  saveState(); render();
}
/* Os cartões que colegas da mesma faculdade compartilharam: entram no baralho. */
function renderCartoesDaFaculdade(u){
  const alvo = idDaFaculdade(u); if(!alvo) return "";
  const lista = (db.flashcards||[]).filter(c=>c.grupoId===alvo && c.usuarioId && c.usuarioId!==u.id && c.status!=="arquivado");
  if(!lista.length) return "";
  const pag = paginar(lista, "flash-faculdade", {porPagina:10});
  return `<div class="card mt-2">
    <div class="card-title">${iconeSvg("cards")} Cartões de colegas de ${escapeHtml(faculdadeDoUsuario(u))} (${lista.length})</div>
    <div class="text-sm muted">Compartilhados com toda a faculdade. Entram no seu baralho; só quem escreveu edita.</div>
    <div class="table-wrap mt-2"><table><thead><tr><th>Frente</th><th>Assunto</th><th>Autor</th></tr></thead><tbody>
      ${pag.itens.map(c=>`<tr><td class="text-sm">${escapeHtml(c.frente.slice(0,110))}${c.frente.length>110?"…":""}</td><td class="text-sm">${escapeHtml(nomeAssuntoDoCartao(c))}</td><td class="text-sm">${escapeHtml(c.autorNome || (getUsuario(c.usuarioId)||{}).nome || "Colega")}</td></tr>`).join("")}
    </tbody></table></div>
    ${controlesPaginacao(pag, "cartão(ões) da faculdade")}
  </div>`;
}
/* Os cartões que os colegas do grupo compartilharam: entram no baralho de
   todos e ficam à vista aqui, para ninguém estranhar cartão que não escreveu. */
function renderCartoesDoGrupo(u){
  const g = grupoAtualDoCartao(u);
  if(g.oficial) return "";
  const dosColegas = (db.flashcards||[]).filter(c=>c.grupoId===g.id && c.usuarioId && c.usuarioId!==u.id && c.status!=="arquivado");
  if(!dosColegas.length) return `<div class="card-flat mt-2 text-sm">${iconeSvg("users")} Os cartões que os colegas do seu grupo compartilharem aparecem aqui e entram no seu baralho. Para compartilhar os seus, use o ícone de grupo em <strong>Meus cartões</strong> ou marque a opção em <strong>Adicionar baralho</strong>.</div>`;
  const pag = paginar(dosColegas, "flash-grupo", {porPagina:10});
  return `<div class="card mt-2">
    <div class="card-title">${iconeSvg("users")} Cartões do grupo (${dosColegas.length})</div>
    <div class="text-sm muted">Compartilhados pelos colegas de ${escapeHtml(g.nome)}. Entram no seu baralho junto com os da equipe; só quem escreveu edita.</div>
    <div class="table-wrap mt-2"><table><thead><tr><th>Frente</th><th>Assunto</th><th>Colega</th></tr></thead><tbody>
      ${pag.itens.map(c=>`<tr><td class="text-sm">${escapeHtml(c.frente.slice(0,110))}${c.frente.length>110?"…":""}</td><td class="text-sm">${escapeHtml(nomeAssuntoDoCartao(c))}</td><td class="text-sm">${escapeHtml(nomeDoMembro(g, c.usuarioId))}</td></tr>`).join("")}
    </tbody></table></div>
    ${controlesPaginacao(pag, "cartão(ões) do grupo")}
  </div>`;
}
function marcarCartaoComoSugerido(c){
  if(c.grupoId){ c.grupoAntigoId = c.grupoId; delete c.grupoId; }   // um destino por vez
  c.sugeridoParaEquipe = true;
  c.sugeridoEm = hojeISO();
  delete c.decisaoEm; delete c.aprovadoEm; delete c.aprovadoPor; delete c.motivoRecusa;
}
function sugerirFlashcardParaEquipe(id){
  const u = usuarioAtual();
  const c = (db.flashcards||[]).find(x=>x.id===id);
  if(!c || c.usuarioId!==u.id){ toast("Cartão não encontrado.", "err"); return; }
  marcarCartaoComoSugerido(c);
  saveState();
  toast("Cartão enviado para aprovação da coordenação/professor. Ele continua no seu baralho normalmente enquanto isso.");
  render();
}
function flashcardsSugeridos(){
  return (db.flashcards||[]).filter(c=>c.usuarioId && c.sugeridoParaEquipe && !c.decisaoEm).sort((a,b)=>(a.sugeridoEm||"").localeCompare(b.sugeridoEm||""));
}
function aprovarFlashcardSugerido(id){
  const c = (db.flashcards||[]).find(x=>x.id===id); if(!c) return;
  c.autorOriginalId = c.usuarioId;
  c.usuarioId = null;
  c.origem = "promovido";
  c.decisaoEm = hojeISO();
  c.aprovadoEm = hojeISO();
  c.aprovadoPor = usuarioAtual().id;
  c.aprovadoPorNome = usuarioAtual().nome;
  saveState();
  toast("Cartão promovido: agora faz parte do baralho da equipe, visível para todos.");
  render();
}
function recusarFlashcardSugerido(id){
  const motivo = (window.prompt("Motivo da recusa (o aluno vai ver isto; pode deixar em branco):", "")||"").trim();
  const c = (db.flashcards||[]).find(x=>x.id===id); if(!c) return;
  c.decisaoEm = hojeISO();
  c.motivoRecusa = motivo;
  saveState();
  toast("Sugestão recusada. O cartão continua pessoal do aluno, que pode ajustar e enviar de novo.");
  render();
}
function podeMexerNoCartao(c){
  if(!c) return false;
  const u = usuarioAtual();
  if(c.usuarioId) return c.usuarioId === u.id;          // pessoal: só o dono
  return podeGerirConteudo();                            // da equipe: quem gere conteúdo
}
function arquivarFlashcard(id){
  const c = (db.flashcards||[]).find(x=>x.id===id); if(!c) return;
  if(!podeMexerNoCartao(c)){ toast("Você não pode arquivar este cartão.", "err"); return; }
  const pessoal = !!c.usuarioId;
  abrirModal(`${cabecalhoJanela("Arquivar cartão")}
    <p>${pessoal
      ? "O cartão sai do seu baralho. O histórico de revisão dele fica guardado, caso você queira retomá-lo depois."
      : "O cartão deixa de aparecer nos baralhos de todos os alunos, mas o histórico de quem já o revisou é preservado."}</p>
    <div class="flex gap-1 mt-2"><button class="btn btn-danger" onclick="arquivarFlashcardConfirmado('${id}')">Arquivar</button><button class="btn btn-secondary" onclick="fecharModalComConfirmacao()">Cancelar</button></div>`);
}
function arquivarFlashcardConfirmado(id){
  const c = (db.flashcards||[]).find(x=>x.id===id);
  if(!podeMexerNoCartao(c)){ toast("Você não pode arquivar este cartão.", "err"); return; }
  c.status = "arquivado";
  if(c.usuarioId) nuvemRegistrar({cartaoPessoal:c});
  saveState(); fecharModal(); toast("Cartão arquivado."); render();
}
