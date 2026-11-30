/* codigo/06-entrada-e-estrutura.js — autenticação local, roteador (render, desenharTela), gesto de arrastar, menu lateral e topo (seções 5–7).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   5. AUTENTICAÇÃO (versão de demonstração local)
   ==========================================================================
   Login/senha e aprovação de cadastro funcionam de verdade dentro deste
   navegador. Numa versão publicada num site de verdade, a autenticação
   real (com senha criptografada, recuperação de senha etc.) deve ficar por
   conta de um back-end — ver observações no resumo enviado no chat. */
function fazerLogin(identificador, senha){
  const id = (identificador||"").trim().toLowerCase();
  const usuario = db.usuarios.find(u => (u.email.toLowerCase()===id || u.matricula.toLowerCase()===id) && senhaLocalConfere(u, senha));
  if(!usuario){ toast("Login ou senha incorretos.", "err"); return; }
  if(contaDemoDaEquipeBloqueada(usuario)){
    toast("As contas de demonstração da equipe ficam desligadas quando a plataforma está na nuvem — a senha delas é pública. Entre com a sua conta da nuvem.", "err");
    return;
  }
  if(usuario.status==="pendente"){ toast("Seu cadastro ainda está aguardando aprovação de um administrador.", "err"); return; }
  if(usuario.status==="rejeitado"){ toast("Seu cadastro foi recusado. Fale com a coordenação.", "err"); return; }
  if(usuario.status==="inativo"){ toast("Sua conta está inativa. Fale com a coordenação.", "err"); return; }
  converterSenhaLocalSeAntiga(usuario, senha);
  state.usuarioAtualId = usuario.id;
  // Com a nuvem ligada, esta é uma conta só deste navegador — e é preciso
  // dizer isso na hora. Sem o aviso, a pessoa estuda o dia inteiro achando
  // que está sincronizando e só descobre depois que nada subiu.
  toast(nuvemLigada()
    ? ("Você entrou em \"" + usuario.nome + "\", uma conta só deste navegador: nada daqui sobe para a nuvem. Para sincronizar, saia e entre com o e-mail e a senha da sua conta da nuvem.")
    : ("Bem-vindo(a), " + usuario.nome.split(" ")[0] + "!"));
  navigate("inicio");
}
/* Uma conta de demonstração de professor, residente ou administrador, com a
   nuvem ligada? Fica de fora (ver CONFIG.contasDemoDaEquipeComNuvem). É
   demonstração quem veio do arquivo dados/demonstracao.js — a conta local
   que alguém criou neste navegador não é tocada. */
function contaDemoDaEquipeBloqueada(usuario){
  if(!usuario || usuario.papel === "aluno") return false;
  if(!nuvemLigada() || CONFIG.contasDemoDaEquipeComNuvem) return false;
  return SEED_USUARIOS.some(x => x.id === usuario.id) || /@esc\.demo$/i.test(usuario.email || "");
}
/* Acesso rápido sem senha. Hoje a tela só oferece o de ALUNO — os outros
   papéis mexem em conteúdo e em cadastros de gente de verdade, e não podem
   ficar abertos a quem abrir o endereço. O mapa continua com os quatro
   porque as contas existem (entram por e-mail e senha); o que saiu foi o
   botão.
   Sem a conta u-aluno1 em dados/demonstracao.js (o site no ar vem vazio), o
   acesso é a CONTA DE TESTE: um aluno que só existe na memória da página. */
function fazerLoginDemo(papel){
  const mapa = {admin:"u-admin", professor:"u-prof", residente:"u-res", aluno:"u-aluno1"};
  if(papel !== "aluno"){ toast("Este papel entra por e-mail e senha — o acesso rápido é só o de aluno.", "err"); return; }
  if(!SEED_USUARIOS.some(x => x.id === mapa.aluno)){ entrarComoAlunoTeste(); return; }
  const alvo = getUsuario(mapa[papel]);
  if(!alvo){ toast("A conta de teste de aluno não está mais neste banco.", "err"); return; }
  state.usuarioAtualId = alvo.id;
  navigate("inicio");
  // com a nuvem ligada, é fácil entrar por aqui sem perceber e depois
  // estranhar que nada sincroniza — estes acessos são só deste navegador
  if(nuvemLigada()) toast("Acesso de demonstração: o que você fizer aqui fica só neste navegador e não sobe para a nuvem.");
}
/* CONTA DE TESTE DE ALUNO — para ver as funções da plataforma sem conta.
   Sem memória: o aluno é criado só no `db` da página e saveState() não grava
   nada enquanto `state.contaTeste` estiver ligado (nem no navegador, nem na
   nuvem); sair, ou recarregar, devolve o banco do jeito que estava. Sem
   simulados: simulado e prova cronometrada guardam notas e alimentam a
   comparação da turma, e uma conta que não deixa rastro não pode entrar nisso
   (ver ROTAS_DE_SIMULADO). */
const ID_ALUNO_TESTE = "u-aluno-teste";
const ROTAS_DE_SIMULADO = ["simulados", "simulado-ativo", "provas-antigas", "criar-simulado"];
function contaTesteAtiva(){ return !!state.contaTeste; }
function entrarComoAlunoTeste(){
  // o que já esperava para ser gravado é do banco de verdade: sai antes de o
  // aluno de teste entrar no `db`
  gravarEstadoSePendente();
  state.contaTeste = true;
  if(!getUsuario(ID_ALUNO_TESTE)){
    db.usuarios.push({ id:ID_ALUNO_TESTE, nome:"Aluno de teste", email:"teste@esc.demo", matricula:"TESTE", papel:"aluno", status:"aprovado", anoFaculdade:CONFIG.anoFaculdadePadrao, boasVindasEm:hojeISO(), criadoEm:hojeISO() });
  }
  state.usuarioAtualId = ID_ALUNO_TESTE;
  navigate("inicio");
  toast("Conta de teste: nada do que você fizer aqui é guardado, e os simulados ficam fechados. Ao sair ou recarregar, tudo volta ao começo.");
}
/* Tela no lugar de simulado e provas cronometradas na conta de teste. */
function renderBloqueadoNaContaTeste(){
  return `<div class="empty-state">
    <h3>Indisponível na conta de teste</h3>
    <p class="mt-2">Simulados e provas cronometradas guardam notas e entram na comparação com a turma. A conta de teste não guarda nada, então fica sem eles. Todo o resto da plataforma funciona.</p>
    <button class="btn btn-primary mt-3" onclick="navigate('inicio')">Voltar ao início</button>
  </div>`;
}
/* Sair limpa também o estado temporário das telas (filtros, páginas, texto
   colado ainda não importado). Sem isso, o rascunho de uma prova que uma
   pessoa colou e não publicou continuaria na tela do próximo que entrasse
   neste mesmo navegador. Vale para os dois caminhos de saída — o local e o
   da nuvem —, por isso virou função à parte. */
function limparEstadoDasTelas(){
  state.filtroRota = {}; state.sessaoAtual = null; state.sessaoFlash = null; state.modoAluno = false;
}
function fazerLogout(){
  // a conta de teste não deixa rastro: recarregar descarta o `db` da página e
  // lê de novo o que estava gravado antes dela
  if(state.contaTeste){
    state.contaTeste = false; state.usuarioAtualId = null;
    location.hash = "#/landing"; location.reload();
    return;
  }
  // com a nuvem ligada, sair é sair da conta (e a fila pendente é avisada)
  if(nuvemConectado()){ nuvemSairDaConta(); return; }
  limparEstadoDasTelas();
  state.usuarioAtualId = null;
  navigate("landing");
}
function alternarModoAluno(){
  state.modoAluno = !state.modoAluno;
  toast(state.modoAluno ? "Modo aluno ativado — suas respostas aqui contam pro seu próprio progresso." : "Voltando ao seu papel normal.");
  navigate("inicio");
}

function atualizarCamposTipoAcesso(){
  const tipo = document.getElementById("cadTipoAcesso").value;
  document.getElementById("camposAluno").style.display = tipo==="aluno" ? "block" : "none";
  document.getElementById("camposEquipe").style.display = tipo==="aluno" ? "none" : "block";
}
function solicitarCadastro(){
  const nome = document.getElementById("cadNome").value.trim();
  const email = document.getElementById("cadEmail").value.trim();
  const matricula = document.getElementById("cadMatricula").value.trim();
  const senha = document.getElementById("cadSenha").value;
  const tipoAcesso = document.getElementById("cadTipoAcesso").value;
  if(!nome || !email || !matricula || !senha){ toast("Preencha todos os campos.", "err"); return; }
  if(senha.length<4){ toast("Use uma senha com pelo menos 4 caracteres.", "err"); return; }
  // Com a nuvem ligada, a conta nasce no servidor (senha com hash, e-mail
  // único garantido lá) e fica pendente até a coordenação aprovar.
  if(nuvemLigada()){
    if(senha.length < 6){ toast("Com conta na nuvem, a senha precisa ter pelo menos 6 caracteres.", "err"); return; }
    const anoCampo = document.getElementById("cadAno");
    nuvemCadastrarPelaTela({
      email, senha, nome, matricula,
      anoFaculdade: (tipoAcesso === "aluno" && anoCampo) ? anoCampo.value : "",
      faculdade: (tipoAcesso === "aluno" && document.getElementById("cadFaculdade")) ? document.getElementById("cadFaculdade").value : "",
    });
    return;
  }
  if(db.usuarios.some(u=>u.email.toLowerCase()===email.toLowerCase())){ toast("Já existe um cadastro com este e-mail.", "err"); return; }
  if(db.usuarios.some(u=>u.matricula===matricula)){ toast("Já existe um cadastro com esta matrícula.", "err"); return; }
  const novoUsuarioId = uid("u");
  const novo = {id:novoUsuarioId, nome, email, matricula, papel:tipoAcesso, status:"pendente", criadoEm:hojeISO()};
  definirSenhaLocal(novo, senha);
  if(tipoAcesso==="aluno"){
    // O cadastro pergunta só o ano. A turma é escolhida depois, em Meu Grupo
    // (ver "UMA TURMA POR PESSOA"): quem acabou de chegar não tem como saber
    // qual grupo é o dele antes de ver a lista, e cada tentativa no cadastro
    // criava uma turma solta que ninguém mais usava.
    novo.anoFaculdade = document.getElementById("cadAno").value;
    novo.faculdade = document.getElementById("cadFaculdade").value || CONFIG.faculdadePadrao;
    novo.grupoId = db.grupoOficialId;
  } else {
    const areasAtuacao = [...document.querySelectorAll(".cadAreaAtuacao:checked")].map(el=>el.value);
    const regraAreas = validarAreasAtuacao(areasAtuacao);
    if(!regraAreas.ok){ toast(regraAreas.msg, "err"); return; }
    novo.areasAtuacao = areasAtuacao;
    // a lista só mostra as especialidades das áreas marcadas, mas quem desmarca
    // uma área depois de escolher especialidades dela não pode sair com o resíduo
    novo.assuntosAjuda = assuntosAjudaDentroDasAreas([...document.querySelectorAll(".cadAssuntoAjuda:checked")].map(el=>el.value), areasAtuacao);
  }
  db.usuarios.push(novo);
  if(!saveState({ imediato:true })){
    // não gravou: desfaz na memória para a tela não mostrar um cadastro que
    // não existe, e deixa a pessoa na mesma tela com o que digitou
    db.usuarios = db.usuarios.filter(x => x.id !== novoUsuarioId);
    return;
  }
  toast("Cadastro enviado! Assim que um administrador aprovar, você poderá entrar.");
  navigate("login");
}
function aprovarUsuario(id){ const u = getUsuario(id); u.status="aprovado"; u.aprovadoEm = hojeISO(); saveState(); toast("Cadastro aprovado — a pessoa sai dos pedidos e passa a aparecer na lista de usuários."); render(); }
function rejeitarUsuario(id){ getUsuario(id).status="rejeitado"; saveState(); toast("Cadastro recusado."); render(); }
function desativarUsuario(id){ getUsuario(id).status="inativo"; saveState(); toast("Conta inativada: a pessoa deixa de conseguir entrar, mas o estudo dela fica guardado."); render(); }
function reativarUsuario(id){ getUsuario(id).status="aprovado"; saveState(); toast("Usuário reativado."); render(); }
function alterarPapelUsuario(id, papel){
  if(!podeAdmin("usuarios")){ toast("Só um administrador máster pode alterar papéis.", "err"); return; }
  const alvo = getUsuario(id);
  alvo.papel = papel;
  if(papel==="admin" && !alvo.nivelAdmin) alvo.nivelAdmin = "moderador";
  saveState(); toast("Papel atualizado."); render();
}

/* ==========================================================================
   6. ROTEADOR
   ========================================================================== */
const ROUTE_TITLES = { inicio:"Início", estudar:"Estudar", resumos:"Resumos (Beta)", sessao:"Sessão de estudo", revisao:"Revisão", flashcards:"Flashcards", historico:"Histórico de Atividade",
  simulados:"Provas e Simulados", "simulado-ativo":"Simulado", "provas-antigas":"Provas e Simulados",
  favoritos:"Favoritos", "livro-ouro":"Livro de Ouro", desempenho:"Meu Desempenho", metas:"Estudar", perfil:"Perfil e configurações", "meu-grupo":"Meu Grupo",
  "criar-simulado":"Criar Simulado", "material-pdf":"Material em PDF", "revisao-dificeis":"Questões Difíceis", "fila-duvidas":"Fila de Dúvidas", "revisao-formatacao":"Revisar Formatação", 
  taxonomia:"Especialidades e Assuntos", "banco-questoes":"Banco de Questões", "importar-questoes":"Enviar Questões",
  "central-provas":"Central de Provas", "atualizar-questoes":"Questões para Atualizar", "pendencias-conteudo":"Pendências de Conteúdo",
  blocos:"Blocos de Estudo", "config-geral":"Configurações", "feedback-usuarios":"Feedback dos Usuários",
  "enviar-avisos":"Enviar Avisos", "painel-turma":"Turma" };
/* Na prova e no resultado, o título é o NOME do simulado/prova (não só "Simulado"). */
function tituloDaRota(r){
  if(r==="simulado-ativo" && state.sessaoAtual && state.sessaoAtual.tipo==="simulado" && state.sessaoAtual.titulo) return state.sessaoAtual.titulo;
  return ROUTE_TITLES[r] || CONFIG.nomePlataforma;
}

function navigate(route, params){
  if(route !== state.route && !confirmarSairDaTela()) return;   // texto escrito e não salvo (ver fecharModalComConfirmacao)
  state.route = route; state.routeParams = params || {};
  if(location.hash !== "#/"+route) location.hash = "#/"+route;
  render();
  window.scrollTo(0,0);
  fecharMenuMobile();
}
window.addEventListener("hashchange", function(){
  const r = (location.hash||"").replace("#/","") || "landing";
  if(r !== state.route){
    // botão voltar com texto por salvar: desfaz a troca do endereço e fica
    if(!confirmarSairDaTela()){ history.replaceState(null, "", "#/" + state.route); return; }
    state.route = r; render();
  }
});

/* Atalhos de teclado: A/D para navegar entre questões. Só funcionam fora de
   campos de texto (pra não atrapalhar quem está digitando um comentário) e
   só quando faz sentido no contexto (simulado em andamento, ou depois de já
   ter respondido uma questão na sessão de prática). */
window.addEventListener("keydown", function(e){
  const alvo = document.activeElement;
  if(alvo && (alvo.tagName==="INPUT" || alvo.tagName==="TEXTAREA" || alvo.isContentEditable)) return;
  const tecla = e.key.toLowerCase();
  // questão aberta pelo mapa de acertos do simulado: A/D e setas passam de questão dentro da janela
  if(document.getElementById("navResultadoSimulado") && !e.ctrlKey && !e.metaKey && !e.altKey){
    if(tecla==="a" || tecla==="arrowleft"){ irQuestaoDoResultado(-1); return; }
    if(tecla==="d" || tecla==="arrowright"){ irQuestaoDoResultado(1); return; }
  }
  // as setas do teclado passam questão e flashcard do mesmo jeito que arrastar o dedo
  if(tecla==="arrowright" || tecla==="arrowleft"){
    if((document.getElementById("modalOverlayAtivo") && !document.getElementById("modalMinimizado")) || e.ctrlKey || e.metaKey || e.altKey) return;
    if(tecla==="arrowright") avancarPorGesto(); else voltarPorGesto();
    return;
  }
  // Barra de espaço confirma a resposta marcada; 1/2/3 escolhem a confiança na prática
  if(tecla===" " || tecla==="1" || tecla==="2" || tecla==="3"){
    if((document.getElementById("modalOverlayAtivo") && !document.getElementById("modalMinimizado")) || e.ctrlKey || e.metaKey || e.altKey) return;
    // botão em foco: o espaço já o aciona sozinho, e confirmar junto seria duplo
    if(alvo && (alvo.tagName==="BUTTON" || alvo.tagName==="A" || alvo.tagName==="SELECT")) return;
    atalhoConfirmarResposta(tecla, e);
    return;
  }
  if(tecla!=="a" && tecla!=="d") return;
  if(state.route==="flashcards" && state.sessaoFlash && !state.sessaoFlash.finalizada){
    if(tecla==="a") voltarPorGesto(); else avancarPorGesto();
    return;
  }
  if(state.route==="simulado-ativo" && state.sessaoAtual && !state.sessaoAtual.finalizado){
    if(tecla==="a") irQuestaoSimulado(-1);
    if(tecla==="d") irQuestaoSimulado(1);
  } else if(state.route==="sessao" && state.sessaoAtual && !state.sessaoAtual.finalizada){
    const s = state.sessaoAtual;
    if(tecla==="a" && s.indiceAtual>0) voltarQuestaoSessao();
    // passar sem responder é permitido: a questão fica em branco e volta depois
    if(tecla==="d" && s.indiceAtual < s.itens.length-1) proximaQuestaoSessao();
  }
});

/* Qual tela está desenhada agora. Serve para o render() saber se precisa
   montar a estrutura inteira ou só trocar o miolo (ver o fim da função). */
let _telaDesenhada = null;

/* Antes de o conteúdo chegar não há `db`: desenha a moldura (landing leve, ou o
   "carregando" nas outras rotas). Ações que precisam do banco entram na fila e
   rodam em iniciarBanco (14). */
const ESC_FILA_APOS_BANCO = [];
function aposBancoPronto(fn){ if(db) fn(); else ESC_FILA_APOS_BANCO.push(fn); }
function desenharMoldura(){
  // quem já tem sessão guardada, ou abriu um endereço interno, não vê a landing piscar antes da tela dele
  let logado = false; try{ logado = !!localStorage.getItem(CHAVE_SESSAO_NUVEM); }catch(e){}
  const hash = (location.hash || "").replace("#/", "");
  const publica = state.route === "landing" && !logado && (!hash || hash === "landing");
  desenharTelaPublica(publica ? renderLanding(numerosDaLandingEmCache() || false) : renderCarregando());
}
/* O texto das questões (corpo, 02b) chega por arquivo de prova. Três caminhos, do mais certo ao mais geral:
   1. a sessão e o simulado em andamento sabem a lista antes de desenhar: esperam o texto dela;
   2. as telas da equipe que listam e filtram o banco inteiro baixam tudo uma vez;
   3. as demais montam o HTML e, se alguma leitura ficou sem texto (coletarTextoDaTela), baixam
      só os arquivos que faltaram e montam de novo.
   Enquanto baixa a tela mostra uma barra; render() volta a rodar quando o texto chega. */
const ROTAS_QUE_LEEM_O_BANCO_INTEIRO = ["banco-questoes", "central-provas", "atualizar-questoes", "pendencias-conteudo"];
function baixarTextoEDepois(rota, nomes, todas){
  const barra = (feitos, total) => {
    const el = document.getElementById("baixandoTextoBarra"), tx = document.getElementById("baixandoTextoNumero");
    if(el) el.style.width = (total ? Math.round(100 * feitos / total) : 0) + "%";
    if(tx) tx.textContent = feitos + " de " + total;
  };
  desenharTela(`<div class="card mt-3" style="max-width:520px"><div class="card-title">Baixando as questões…</div>
    <div class="text-sm muted mt-1">${todas ? "Esta tela lê o banco inteiro: o texto das questões é baixado uma vez e fica guardado neste aparelho." : "O texto das questões desta tela está chegando."}</div>
    <div class="progress-track mt-2" role="progressbar" aria-label="Progresso do download"><div class="progress-fill" id="baixandoTextoBarra" style="width:0%"></div></div>
    <div class="text-xs muted mt-1" id="baixandoTextoNumero"></div></div>`);
  (todas ? garantirTodosOsCorpos(barra) : garantirArquivosDeProva(nomes, barra)).then(() => { if(state.route === rota) renderEmSegundoPlano(); });
}
function esperarTextoDasQuestoesDaTela(){
  const rota = state.route;
  if(ROTAS_QUE_LEEM_O_BANCO_INTEIRO.includes(rota)){
    if(!faltaCorpoDeAlgumaQuestao()) return false;
    baixarTextoEDepois(rota, [], true); return true;
  }
  if(rota === "sessao" || rota === "simulado-ativo"){
    if(rota === "sessao" && !state.sessaoAtual) carregarSessaoEmAndamento();
    const faltam = arquivosQueFaltamParaAsQuestoes(((state.sessaoAtual && state.sessaoAtual.itens) || []).map(it => it.questaoId));
    if(!faltam.length){ if(rota === "sessao") adiantarTextoDaProximaSessao(); return false; }
    baixarTextoEDepois(rota, faltam, false); return true;
  }
  return false;
}
function render(){
  if(!db){ desenharMoldura(); return; }
  const app = document.getElementById("app");
  // o modo foco só existe dentro da sessão: qualquer outra tela o desliga
  if(state.modoFoco && state.route!=="sessao" && state.route!=="simulado-ativo") state.modoFoco = false;
  if(!state.modoFoco) document.body.classList.remove("modo-foco");
  const rotasPublicas = ["landing","login","cadastro","retorno-email"];
  if(!usuarioAtual() && !rotasPublicas.includes(state.route)) state.route = "landing";
  if(usuarioAtual() && rotasPublicas.includes(state.route)) state.route = "inicio";

  if(state.route==="landing"){ desenharTelaPublica(renderLanding()); return; }
  if(state.route==="login"){ desenharTelaPublica(renderLogin()); return; }
  if(state.route==="cadastro"){ desenharTelaPublica(renderCadastro()); return; }
  if(state.route==="retorno-email"){ desenharTelaPublica(renderRetornoEmail()); return; }
  // primeiro acesso: quem acabou de entrar pela primeira vez vê as boas-vindas
  // antes do painel — só no caminho para o início, para nunca prender ninguém
  if(state.route==="boas-vindas" || (state.route==="inicio" && precisaDasBoasVindas(usuarioAtual()))){
    state.route = "boas-vindas"; desenharTelaPublica(renderBoasVindas()); return;
  }

  if(contaTesteAtiva() && ROTAS_DE_SIMULADO.includes(state.route)){
    desenharTela(renderBloqueadoNaContaTeste());
    return;
  }

  // um administrador só entra nas rotas permitidas pelo seu nível
  const permissaoNecessaria = PERMISSAO_DA_ROTA[state.route];
  if(permissaoNecessaria && usuarioAtual().papel==="admin" && !podeAdmin(permissaoNecessaria)){
    desenharTela(renderSemPermissao(permissaoNecessaria));
    return;
  }

  if(esperarTextoDasQuestoesDaTela()) return;
  const coleta = coletarTextoDaTela(() => {
  let conteudo = "";
  switch(state.route){
    case "inicio": conteudo = renderInicio(); break;
    case "estudar": conteudo = renderEstudar(); break;
    case "resumos": conteudo = renderResumos(); break;
    case "historico": conteudo = renderHistorico(); break;
    case "livro-ouro": conteudo = renderLivroOuro(); break;
    // abrir /sessao sem sessão na memória (link salvo, F5, voltar do celular)
    // retoma a fila guardada em vez de mostrar tela vazia
    case "sessao":
      if(!state.sessaoAtual) carregarSessaoEmAndamento();
      conteudo = renderSessao();
      break;
    case "revisao": conteudo = renderRevisao(); break;
    case "flashcards": conteudo = renderFlashcards(); break;
    case "material-pdf": conteudo = renderMaterialPDF(); break;
    case "simulados": conteudo = renderSimulados(); break;
    case "simulado-ativo": conteudo = renderSimuladoAtivo(); break;
    case "provas-antigas": conteudo = renderProvasAntigas(); break;
    case "favoritos": conteudo = renderFavoritos(); break;
    case "desempenho": conteudo = renderDesempenho(); break;
    // a tela de metas virou um cartão dentro de Estudar; a rota antiga
    // continua respondendo para não quebrar link salvo por ninguém
    case "metas": state.route = "estudar"; conteudo = renderEstudar(); break;
    case "meu-grupo": conteudo = renderMeuGrupo(); break;
    case "perfil": conteudo = renderPerfil(); break;
    case "criar-simulado": conteudo = renderCriarSimulado(); break;
    case "revisao-dificeis": conteudo = renderRevisaoDificeis(); break;
    case "fila-duvidas": conteudo = renderFilaDuvidas(); break;
    case "revisao-formatacao": conteudo = renderRevisaoFormatacao(); break;
    // Aprovar Cadastros e Usuários viraram a aba "Cadastros e usuários" da
    // tela Turma; as rotas antigas continuam respondendo (link salvo não quebra)
    case "aprovar-cadastros": case "usuarios":
      filtrosPainelTurma().aba = "pessoas";
      state.route = "painel-turma";
      try{ history.replaceState(null, "", "#/painel-turma"); }catch(e){ /* abrir por arquivo pode recusar: o endereço fica como estava */ }
      conteudo = renderPainelTurma();
      break;
    case "taxonomia": conteudo = renderTaxonomia(); break;
    case "banco-questoes": conteudo = renderBancoQuestoes(); break;
    case "importar-questoes": conteudo = renderImportarQuestoes(); break;
    case "central-provas": conteudo = renderCentralProvas(); break;
    case "atualizar-questoes": conteudo = renderAtualizarQuestoes(); break;
    case "pendencias-conteudo": conteudo = renderPendenciasDeConteudo(); break;
    case "blocos": conteudo = renderBlocosConfig(); break;
    case "config-geral": conteudo = renderConfigGeral(); break;
    case "feedback-usuarios": conteudo = renderFeedbackUsuarios(); break;
    case "enviar-avisos": conteudo = renderEnviarAvisos(); break;
    case "painel-turma": conteudo = renderPainelTurma(); break;
    default: conteudo = renderInicio();
  }
  return conteudo;
  });
  if(coleta.faltam.length){ baixarTextoEDepois(state.route, coleta.faltam, false); return; }
  const conteudo = coleta.html;
  desenharTela(htmlAbasDaFamilia(usuarioAtual()) + conteudo);
  // quem acabou de entrar e chegou ao Início vê o tutorial rápido (uma vez
  // por sessão, até pedir para não ver mais — codigo/13-tutorial.js)
  if(state.route === "inicio") agendarTutorialAoEntrar();
}

// telas sem menu nem topo (entrada, cadastro, boas-vindas): recriam a página
// inteira e passam pela ligação rótulo-campo, como as demais
function desenharTelaPublica(html){
  _telaDesenhada = null;
  document.getElementById("app").innerHTML = html;
  rotularCamposParaLeitorDeTela();
}

/* ---------- por que isto não é um `app.innerHTML = ...` e pronto ----------
   Recriar a página inteira a cada clique fazia a tela PISCAR dentro de um
   conjunto de questões: marcar uma alternativa, riscar outra ou responder
   jogava fora todo o HTML e montava outro do zero, com a animação de entrada
   tocando de novo a cada vez — como se a pessoa tivesse trocado de tela.

   Agora a estrutura (menu e topo) só é montada quando não existe ainda. Na
   mesma tela, o que muda é o miolo, e o menu e o topo são reescritos no
   lugar (são pequenos e precisam acompanhar: o selo de cadastros pendentes,
   o estado da nuvem, o nome do tema). A animação de entrada só toca quando
   a tela realmente troca — que é o que ela existe para sinalizar. */
/* Redesenho que ninguém pediu (a sincronização da nuvem terminou, o texto das
   questões chegou): refaz o miolo, mas devolve o que a pessoa já tinha marcado
   ou digitado nos campos — filtros da montagem de lista, caixas de seleção das
   filas de dúvidas e de sinalizadas. Sem isso, o redesenho apagava tudo isso
   sem aviso. Só vale para esses redesenhos: num clique, a tela é quem manda. */
let _renderEmSegundoPlano = false;
function renderEmSegundoPlano(){
  _renderEmSegundoPlano = true;
  try{ render(); }finally{ _renderEmSegundoPlano = false; }
}
function _chaveDoCampo(el){
  if(el.id) return "#" + el.id;
  if(!el.name && !el.className) return null;
  return (el.tagName + "|" + (el.name||"") + "|" + el.className + "|" + (el.type==="checkbox"||el.type==="radio" ? el.value : ""));
}
function guardarCamposDaPagina(raiz){
  const campos = new Map();
  raiz.querySelectorAll("input, select, textarea").forEach(el => {
    if(el.type==="hidden" || el.type==="file" || el.type==="button") return;
    const k = _chaveDoCampo(el); if(!k || campos.has(k)) return;
    const ehMarca = el.type==="checkbox" || el.type==="radio";
    // só o que a pessoa mexeu: o que está igual ao desenhado vem certo do HTML novo
    const mexido = ehMarca ? el.checked !== el.defaultChecked : el.value !== el.defaultValue;
    if(mexido) campos.set(k, ehMarca ? el.checked : el.value);
  });
  // <details> sem id também voltam abertos: a chave é a posição + o título (summary), que
  // não muda no redesenho; sem isto "detalhes", dicas e comentários fechavam a cada sincronização
  const abertos = new Set();
  raiz.querySelectorAll("details").forEach((d, i) => { if(d.open) abertos.add(_chaveDoDetails(d, i)); });
  return { campos, abertos };
}
function devolverCamposDaPagina(raiz, guardado){
  const feitos = new Set();
  raiz.querySelectorAll("input, select, textarea").forEach(el => {
    const k = _chaveDoCampo(el); if(!k || feitos.has(k) || !guardado.campos.has(k)) return;
    feitos.add(k);
    if(el.type==="checkbox" || el.type==="radio") el.checked = guardado.campos.get(k);
    else el.value = guardado.campos.get(k);
  });
  raiz.querySelectorAll("details").forEach((d, i) => { if(guardado.abertos.has(_chaveDoDetails(d, i))) d.open = true; });
}
function _chaveDoDetails(d, i){
  if(d.id) return "#" + d.id;
  const s = d.querySelector(":scope > summary");
  return "i" + i + "|" + (s ? s.textContent.trim().slice(0, 60) : "");
}
function desenharTela(conteudoHtml){
  const app = document.getElementById("app");
  const pagina = document.getElementById("conteudoPagina");
  const menu = document.getElementById("sidebarMenu");
  const topo = document.getElementById("topoBarra");
  const u = usuarioAtual();
  const chave = (u ? u.id : "") + "|" + (state.modoAluno ? "aluno" : "papel");
  /* Redesenho na MESMA tela (a nuvem chegou, o estado mudou): trocar o HTML
     encolhe a página por um instante e o navegador joga a rolagem para o topo.
     Guarda a posição e devolve depois; só tela nova começa do alto. */
  const mesmaTela = !!(_telaDesenhada && _telaDesenhada.rota === state.route && _telaDesenhada.chave === chave);
  const rolagem = window.scrollY;
  if(pagina && menu && topo && _telaDesenhada && _telaDesenhada.chave === chave){
    const trocouDeTela = _telaDesenhada.rota !== state.route;
    menu.innerHTML = htmlMenuLateral(u);
    topo.innerHTML = htmlTopo(u);
    const faixa = document.getElementById("faixaSemEnvio");
    if(faixa) faixa.innerHTML = htmlFaixaSemEnvio();
    const campos = (_renderEmSegundoPlano && !trocouDeTela) ? guardarCamposDaPagina(pagina) : null;
    pagina.innerHTML = conteudoHtml;
    if(campos) devolverCamposDaPagina(pagina, campos);
    if(trocouDeTela) animarEntradaDaPagina(pagina);
  }else{
    app.innerHTML = renderShell(conteudoHtml);
  }
  _telaDesenhada = { rota: state.route, chave };
  if(mesmaTela && rolagem > 0 && Math.abs(window.scrollY - rolagem) > 1) window.scrollTo(0, rolagem);
  rotularCamposParaLeitorDeTela();
  document.body.classList.toggle("modo-foco", !!state.modoFoco && (state.route==="sessao" || state.route==="simulado-ativo"));
  ativarGestoDeArrastar();
  // a barra fina de questões (sessão e simulado) mostra a questão atual no meio
  centralizarBarraDeQuestoes();
  requestAnimationFrame(verificarRolagemInfinita);
}
/* Reinicia a animação de entrada: sem tirar e repor a classe (com um toque no
   layout no meio), o navegador entende que nada mudou e não toca nada. */
function animarEntradaDaPagina(el){
  el.classList.remove("entrando");
  void el.offsetWidth;
  el.classList.add("entrando");
}

/* --------------------------------------------------------------------------
   GESTO DE ARRASTAR PARA O LADO (celular)
   --------------------------------------------------------------------------
   No celular, tocar num botão "Próxima" pequeno no fim de uma questão longa
   é trabalhoso: o polegar já está no meio da tela. Aqui a própria questão
   (ou o flashcard) responde ao arrasto lateral, como as fotos do telefone.

   Regras que o gesto respeita, para não virar armadilha:
   - o movimento precisa ser claramente horizontal (o dobro do vertical),
     senão é rolagem de página e a gente não interfere;
   - só vale a partir de 70px de deslocamento, para não trocar de questão
     quando o dedo escorrega ao tocar numa alternativa;
   - as mesmas travas dos botões valem aqui: não dá para passar do fim do
     baralho, nem passar de um flashcard antes de virá-lo (na prática, pular
     uma questão sem responder é permitido — ela fica em branco);
   - o cartão acompanha o dedo e volta sozinho se o arrasto não for suficiente,
     para que fique claro que houve ou não houve troca. */
function ativarGestoDeArrastar(){
  const area = document.getElementById("areaGestoQuestao");
  if(!area) return;
  let x0 = 0, y0 = 0, dx = 0, arrastando = false, decidido = false;

  area.addEventListener("touchstart", function(e){
    if(e.touches.length !== 1 || haTextoSelecionado()) return;   // selecionando para destacar: não é arrasto
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    dx = 0; arrastando = true; decidido = false;
    area.classList.remove("soltando");
  }, {passive:true});

  area.addEventListener("touchmove", function(e){
    if(!arrastando || e.touches.length !== 1) return;
    const cx = e.touches[0].clientX - x0;
    const cy = e.touches[0].clientY - y0;
    if(!decidido){
      // ainda não sabemos se é rolagem vertical ou arrasto lateral
      if(Math.abs(cx) < 12 && Math.abs(cy) < 12) return;
      decidido = true;
      if(Math.abs(cx) < Math.abs(cy)*2){ arrastando = false; return; } // é rolagem: solta o gesto
      area.classList.add("arrastando");
    }
    dx = cx;
    // resistência nas bordas: o cartão anda menos que o dedo, sinalizando limite
    area.style.transform = "translateX("+(dx*0.55)+"px)";
  }, {passive:true});

  const soltar = function(){
    if(!arrastando){ area.style.transform = ""; return; }
    arrastando = false;
    area.classList.remove("arrastando");
    area.classList.add("soltando");
    area.style.transform = "";
    // o flashcard vira ao ser tocado; se houve arrasto, o toque não conta,
    // senão o cartão viraria junto com a troca e o aluno veria a resposta
    // do cartão seguinte sem ter tentado lembrar
    if(Math.abs(dx) > 12){
      const bloquear = function(ev){ ev.stopPropagation(); ev.preventDefault(); };
      area.addEventListener("click", bloquear, true);
      setTimeout(()=>area.removeEventListener("click", bloquear, true), 350);
    }
    if(Math.abs(dx) < 70) return;             // movimento curto: nada acontece
    if(dx < 0) avancarPorGesto(); else voltarPorGesto();
  };
  area.addEventListener("touchend", soltar, {passive:true});
  area.addEventListener("touchcancel", soltar, {passive:true});
}
/* Arrastar para a ESQUERDA = avançar (o conteúdo novo vem da direita). */
function avancarPorGesto(){
  if(state.route==="flashcards" && state.sessaoFlash && !state.sessaoFlash.finalizada){
    const s = state.sessaoFlash;
    // cartão já avaliado nesta sessão (a pessoa voltou a ele): segue sem nova
    // nota, a avaliação anterior continua valendo
    const jaAvaliado = s.notas.some(n=>n.cartaoId===s.cartoes[s.indice].id);
    if(!s.virado && !jaAvaliado){ toast("Vire o cartão e diga se lembrava antes de passar."); return; }
    pularFlashcard(1); return;
  }
  const s = state.sessaoAtual; if(!s) return;
  if(state.route==="simulado-ativo" && !s.finalizado){ irQuestaoSimulado(1); return; }
  if(state.route==="sessao" && !s.finalizada){
    // sem trava: arrastar para o lado numa questão não respondida a deixa em
    // branco, igual ao botão "Deixar para depois"
    if(s.indiceAtual < s.itens.length-1) proximaQuestaoSessao();
  }
}
/* Arrastar para a DIREITA = voltar. */
function voltarPorGesto(){
  if(state.route==="flashcards" && state.sessaoFlash && !state.sessaoFlash.finalizada){ pularFlashcard(-1); return; }
  const s = state.sessaoAtual; if(!s) return;
  if(state.route==="simulado-ativo" && !s.finalizado){ irQuestaoSimulado(-1); return; }
  if(state.route==="sessao" && !s.finalizada && s.indiceAtual>0) voltarQuestaoSessao();
}

/* ==========================================================================
   7. ESTRUTURA VISUAL (menu lateral + topo) PARA QUEM ESTÁ LOGADO
   ========================================================================== */
/* A ordem dos itens abaixo NÃO é alfabética nem temática: é a ordem de
   probabilidade de uso. Os quatro primeiros do aluno (Início, Estudar, Meu
   Desempenho e Meu Grupo) são os que ele abre quase todo dia, e no celular
   são os únicos que aparecem sem rolar o menu. O que se usa uma vez por
   semana (simulados, histórico, favoritos) desce; o que se usa uma vez por
   semestre (enviar questões) fica no fim.

   O Livro de Ouro saiu do menu de propósito: ele é uma página de leitura,
   não uma ferramenta de estudo. Agora fica no rodapé da tela inicial, que é
   onde ele é de fato lido, e em Configurações, para quem o mantém. */
function navItemsParaPapel(papel){
  const itens = itensDoMenuDoPapel(papel);
  return contaTesteAtiva() ? itens.filter(i => !ROTAS_DE_SIMULADO.includes(i.id)) : itens;
}
function itensDoMenuDoPapel(papel){
  const aluno = [
    {id:"inicio", label:"Início", icon:"home"},
    {id:"estudar", label:"Estudar", icon:"book"},
    {id:"desempenho", label:"Meu Desempenho", icon:"chart"},
    {id:"meu-grupo", label:"Meu Grupo", icon:"users"},
    {id:"revisao", label:"Revisão", icon:"target"},
    {id:"flashcards", label:"Flashcards", icon:"cards"},
    {id:"resumos", label:"Resumos (Beta)", icon:"book-open"},
    {id:"simulados", label:"Provas e Simulados", icon:"clipboard"},
    {id:"historico", label:"Histórico de Atividade", icon:"clock"},
    {id:"favoritos", label:"Favoritos", icon:"star"},
    {id:"importar-questoes", label:"Enviar Questões", icon:"upload"},
  ];
  if(state.modoAluno && papel!=="aluno") return aluno;
  if(papel==="residente") return [
    {id:"inicio", label:"Início", icon:"home"},
    {id:"fila-duvidas", label:"Fila de Dúvidas", icon:"message"},
    {id:"revisao-dificeis", label:"Questões Difíceis", icon:"flag"},
    {id:"importar-questoes", label:"Enviar Questões", icon:"upload"},
    {id:"central-provas", label:"Central de Provas", icon:"archive"},
    {id:"atualizar-questoes", label:"Questões para Atualizar", icon:"refresh"},
    {id:"pendencias-conteudo", label:"Pendências de Conteúdo", icon:"alert"},
    {id:"revisao-formatacao", label:"Revisar Formatação", icon:"edit"},
    {id:"simulados", label:"Provas e Simulados", icon:"clipboard"},
  ];
  const conteudo = [
    {id:"inicio", label:"Início", icon:"home"},
    {id:"banco-questoes", label:"Banco de Questões", icon:"database"},
    {id:"importar-questoes", label:"Enviar Questões", icon:"upload"},
    {id:"central-provas", label:"Central de Provas", icon:"archive"},
    {id:"atualizar-questoes", label:"Questões para Atualizar", icon:"refresh"},
    {id:"pendencias-conteudo", label:"Pendências de Conteúdo", icon:"alert"},
    {id:"fila-duvidas", label:"Fila de Dúvidas", icon:"message"},
    {id:"revisao-dificeis", label:"Questões Difíceis", icon:"flag"},
    {id:"criar-simulado", label:"Criar Simulado", icon:"plus"},
    {id:"material-pdf", label:"Material em PDF", icon:"printer"},
    {id:"flashcards", label:"Flashcards", icon:"cards"},
    {id:"simulados", label:"Provas e Simulados", icon:"clipboard"},
    {id:"revisao-formatacao", label:"Revisar Formatação", icon:"edit"},
    {id:"taxonomia", label:"Especialidades e Assuntos", icon:"filter"},
  ];
  const painel = {id:"painel-turma", label:"Turma", icon:"users"};
  if(papel==="professor") return [conteudo[0], painel, ...conteudo.slice(1)];
  if(papel==="admin"){
    const u = usuarioAtual();
    const itens = [conteudo[0], Object.assign({permissao:"turma"}, painel), ...conteudo.slice(1),
      {id:"blocos", label:"Blocos de Estudo", icon:"calendar", permissao:"blocos"},
      {id:"feedback-usuarios", label:"Feedback dos Usuários", icon:"inbox", permissao:"cadastros"},
      {id:"enviar-avisos", label:"Enviar Avisos", icon:"bell", permissao:"avisos"},
      {id:"config-geral", label:"Configurações", icon:"settings", permissao:"config"},
    ];
    return itens.filter(item=>!item.permissao || podeAdmin(item.permissao, u));
  }
  return aluno;
}
function rotuloPapel(papel){
  if(papel==="admin"){ const u = usuarioAtual(); return u ? rotuloNivelAdmin(nivelAdminDe(u)) : "Administração"; }
  return {professor:"Área do Professor", residente:"Área do Residente", aluno:"Menu do Aluno"}[papel] || "";
}
function badgePapel(papel, usuario){
  const cores = {admin:"badge-accent", professor:"badge-muted", residente:"badge-muted", aluno:"badge-muted"};
  const nomes = {admin:"Administrador", professor:"Professor", residente:"Residente", aluno:"Aluno"};
  let nome = nomes[papel] || papel;
  if(papel==="admin" && usuario) nome = rotuloNivelAdmin(nivelAdminDe(usuario));
  return '<span class="badge '+(cores[papel]||"badge-muted")+'">'+escapeHtml(nome)+'</span>';
}

function renderSemPermissao(permissao){
  const u = usuarioAtual();
  return `<div class="empty-state">
    <h3>Acesso restrito</h3>
    <p class="mt-2">Seu nível de acesso (${escapeHtml(rotuloNivelAdmin(nivelAdminDe(u)))}) não inclui esta área${permissao?" (permissão: "+escapeHtml(permissao)+")":""}.</p>
    <p class="text-sm mt-1">Peça a um administrador máster que altere seu nível em Turma › Cadastros e usuários, se precisar desse acesso.</p>
    <button class="btn btn-primary mt-3" onclick="navigate('inicio')">Voltar ao início</button>
  </div>`;
}
/* O menu lateral e o topo são montados à parte do conteúdo de propósito:
   assim o render() consegue trocar SÓ o miolo da página quando a tela é a
   mesma (ver render()), sem recriar a estrutura inteira a cada clique. */
/* Agrupamento do menu: só organiza, nenhum item sai do menu nem muda de rota.
   Duas tabelas porque o mesmo item cai em grupos diferentes conforme quem olha
   (Enviar Questões é "Contribuir" para o aluno e "Conteúdo" para a equipe). */
const GRUPOS_MENU_ALUNO = ["Estudar","Acompanhar","Contribuir"];
const GRUPO_DO_ITEM_ALUNO = {estudar:"Estudar", revisao:"Estudar", flashcards:"Estudar", resumos:"Estudar", simulados:"Estudar",
  desempenho:"Acompanhar", "meu-grupo":"Acompanhar", historico:"Acompanhar", favoritos:"Acompanhar",
  "importar-questoes":"Contribuir"};
const GRUPOS_MENU_EQUIPE = ["Conteúdo","Provas","Dúvidas e revisão","Gestão"];
const GRUPO_DO_ITEM_EQUIPE = {"banco-questoes":"Conteúdo", "importar-questoes":"Conteúdo", "central-provas":"Conteúdo",
  "atualizar-questoes":"Conteúdo", "pendencias-conteudo":"Conteúdo", taxonomia:"Conteúdo", flashcards:"Conteúdo", "revisao-formatacao":"Conteúdo",
  "criar-simulado":"Provas", "material-pdf":"Provas", simulados:"Provas",
  "fila-duvidas":"Dúvidas e revisão", "revisao-dificeis":"Dúvidas e revisão",
  "painel-turma":"Gestão", blocos:"Gestão", "feedback-usuarios":"Gestão", "enviar-avisos":"Gestão", "config-geral":"Gestão"};
/* Telas irmãs viram UMA entrada no menu da equipe, com abas no topo de cada uma.
   Só a apresentação muda: cada rota continua existindo (link salvo, teste de
   fumaça, notificação que aponta para ela). Item só se funde quando a pessoa
   tem pelo menos duas irmãs no menu; sozinho, continua como era. */
const FAMILIAS_DO_MENU = [
  {label:"Provas e importação", icon:"archive", abas:{"importar-questoes":"Importar", "central-provas":"Central de Provas", "atualizar-questoes":"Para atualizar", "pendencias-conteudo":"Pendências"}},
  {label:"Dúvidas e qualidade", icon:"message", abas:{"fila-duvidas":"Fila de Dúvidas", "revisao-dificeis":"Questões Difíceis"}},
];
function familiaDaRota(rota, nav){
  const fam = FAMILIAS_DO_MENU.find(f=>f.abas[rota]);
  if(!fam) return null;
  const ids = (nav||[]).map(i=>i.id).filter(id=>fam.abas[id]);
  return ids.length>=2 ? {fam, ids} : null;
}
function agruparItensDaFamilia(nav){
  const jaFundida = new Set();
  const saida = [];
  for(const item of nav){
    const f = familiaDaRota(item.id, nav);
    if(!f){ saida.push(item); continue; }
    if(jaFundida.has(f.fam)) continue;
    jaFundida.add(f.fam);
    saida.push({id:f.ids[0], label:f.fam.label, icon:f.fam.icon, familia:f.ids});
  }
  return saida;
}
// as abas no alto de cada tela da família: trocar de irmã é um clique, sem voltar ao menu
function htmlAbasDaFamilia(u){
  if(!u || u.papel==="aluno" || state.modoAluno) return "";
  const f = familiaDaRota(state.route, navItemsParaPapel(u.papel));
  if(!f) return "";
  return `<div class="tabs tabs-irmas" role="tablist">${f.ids.map(id=>`<button class="tab ${id===state.route?"active":""}" role="tab" aria-selected="${id===state.route}" onclick="navigate('${id}')">${escapeHtml(f.fam.abas[id])}</button>`).join("")}</div>`;
}
// o número do selo de cada item (pedidos de acesso, de grupo, feedback não lido)
function pendenciaDoItemMenu(item, u, pendCadastros){
  if(item.id==="painel-turma") return pendCadastros;
  if(item.id==="meu-grupo") return quantosPedidosDeEntradaNoGrupo(u);
  if(item.id==="feedback-usuarios") return feedbacksNaoLidos();
  // a sinalização de aluno mora numa aba de Controle de Qualidade, que o menu da equipe funde com a Fila de Dúvidas
  // (item.familia): sem o selo ninguém sabia que havia sinalização esperando
  if(u && u.papel!=="aluno" && (item.id==="revisao-dificeis" || (item.familia && item.familia.includes("revisao-dificeis")))) return questoesSinalizadas().length;
  return 0;
}
function htmlItemMenu(item, n){
  const dica = item.id==="meu-grupo" && n>0 ? ' title="Pedidos para entrar no seu grupo"'
    : (item.id==="revisao-dificeis" || (item.familia && item.familia.includes("revisao-dificeis"))) && n>0 ? ' title="Questões sinalizadas por alunos esperando revisão"' : "";
  const badge = n>0 ? ' <span class="badge badge-amber"'+dica+'>'+n+'</span>' : "";
  const ativo = state.route===item.id || (item.familia && item.familia.includes(state.route));
  return `<li class="nav-item ${ativo?"active":""}" onclick="navigate('${item.id}')">${iconeSvg(item.icon)}<span>${item.label}</span>${badge}</li>`;
}
// O menu da equipe tem até 16 itens, então começa enxuto: só Gestão e o grupo da
// tela atual abertos. Depois disso a escolha é da pessoa. O grupo recolhido mostra
// a soma dos selos que escondeu, para um pedido pendente nunca passar despercebido.
function alternarGrupoMenu(nome){
  state.menuGruposFechados = state.menuGruposFechados || {};
  const estavaAberto = !document.querySelector('#sidebarMenu .nav-grupo.fechado[data-grupo="'+nome+'"]');
  state.menuGruposFechados[nome] = estavaAberto;
  atualizarMenuLateral();
}
function htmlGrupoMenu(nome, itens, u, pendCadastros, recolhivel){
  const lista = itens.map(item=>({item, n:pendenciaDoItemMenu(item, u, pendCadastros)}));
  if(!recolhivel) return `<div class="nav-subtitulo">${escapeHtml(nome)}</div><ul class="nav-list">${lista.map(x=>htmlItemMenu(x.item, x.n)).join("")}</ul>`;
  const escolha = (state.menuGruposFechados||{})[nome];
  const fechado = (escolha===undefined ? nome!=="Gestão" : !!escolha) && !itens.some(i=>i.id===state.route || (i.familia && i.familia.includes(state.route)));
  const soma = lista.reduce((t,x)=>t+x.n, 0);
  const selo = fechado && soma>0 ? ' <span class="badge badge-amber">'+soma+'</span>' : "";
  return `<div class="nav-subtitulo nav-grupo ${fechado?"fechado":""}" data-grupo="${escapeHtml(nome)}" role="button" aria-expanded="${!fechado}" onclick="alternarGrupoMenu('${nome}')"><span>${escapeHtml(nome)}${selo}</span><span class="nav-seta">▾</span></div>
    ${fechado ? "" : `<ul class="nav-list">${lista.map(x=>htmlItemMenu(x.item, x.n)).join("")}</ul>`}`;
}
function htmlMenuLateral(u){
  const comoAlunoMenu = u.papel==="aluno" || state.modoAluno;
  const nav = comoAlunoMenu ? navItemsParaPapel(u.papel) : agruparItensDaFamilia(navItemsParaPapel(u.papel));
  // os pedidos da nuvem entram na conta (ver vigiarPedidosDeAcesso, seção 2-C)
  const pendCadastros = podeAprovarCadastros(u) ? quantosPedidosDeAcesso() : 0;
  const comoAluno = u.papel==="aluno" || state.modoAluno;
  const grupos = comoAluno ? GRUPOS_MENU_ALUNO : GRUPOS_MENU_EQUIPE;
  const tabela = comoAluno ? GRUPO_DO_ITEM_ALUNO : GRUPO_DO_ITEM_EQUIPE;
  // Início fica solto no topo; item sem grupo conhecido também (nunca some do menu)
  let soltos = nav.filter(i=>!tabela[i.id]);
  let porGrupo = grupos.map(g=>[g, nav.filter(i=>tabela[i.id]===g)]).filter(([,itens])=>itens.length);
  // modo resumido: quatro itens à vista e o resto atrás de "Mais" — nenhum sai do menu nem muda de rota
  const reduzido = comoAluno && modoResumido();
  if(reduzido){
    soltos = ITENS_DO_MENU_RESUMIDO.map(id=>nav.find(i=>i.id===id)).filter(Boolean);
    const resto = nav.filter(i=>!ITENS_DO_MENU_RESUMIDO.includes(i.id));
    porGrupo = resto.length ? [["Mais", resto]] : [];
  }
  return `
      <div class="sidebar-brand"><span class="mark">E</span>${CONFIG.nomePlataforma}</div>
      ${/* no Início o cabeçalho já diz o bloco, com as datas: o selo do menu repetiria a mesma linha lado a lado */""}${comoAluno && !reduzido && state.route!=="inicio" ? `<div class="bloco-chip"><div class="bloco-chip-label">BLOCO ATUAL</div><div class="bloco-chip-name">${escapeHtml((getBlocoAtual()||{}).nome||"—")}</div></div>` : ""}
      <div class="nav-section-label">${rotuloPapel(u.papel)}</div>
      <ul class="nav-list">${soltos.map(item=>htmlItemMenu(item, pendenciaDoItemMenu(item, u, pendCadastros))).join("")}</ul>
      ${porGrupo.map(([g, itens])=>htmlGrupoMenu(g, itens, u, pendCadastros, !comoAluno || reduzido)).join("")}
      <div class="sidebar-footer">
        ${u.papel!=="aluno" ? `<div class="nav-item" onclick="alternarModoAluno()">${iconeSvg("book")}<span>${state.modoAluno?"Sair do modo aluno":"Entrar no modo aluno"}</span></div>` : ""}
        <div class="nav-item" onclick="alternarTema()">${iconeSvg("theme")}<span>${document.documentElement.getAttribute("data-theme")==="dark"?"Tema claro":"Tema escuro"}</span></div>
        ${htmlItemMenuRetro()}
        <div class="nav-item ${state.route==="perfil"?"active":""}" onclick="navigate('perfil')">${iconeSvg("user")}<span>Perfil e configurações</span></div>
        <div class="nav-item" onclick="fazerLogout()">${iconeSvg("logout")}<span>Sair</span></div>
      </div>`;
}
function htmlTopo(u){
  return `
        <div class="flex items-center gap-2">
          <button class="icon-btn hamburger" aria-label="Abrir menu" onclick="abrirMenuMobile()">${iconeSvg("menu")}</button>
          <div class="topbar-title">${escapeHtml(tituloDaRota(state.route))}</div>
        </div>
        <div class="flex items-center gap-2">
          ${htmlBotaoBusca()}
          ${renderChipNuvem()}
          ${state.modoAluno && u.papel!=="aluno"
            ? `<button class="chip-modo-aluno" onclick="alternarModoAluno()" title="Você está vendo a plataforma como aluno; suas respostas contam para o seu progresso. Clique para voltar ao seu papel.">${iconeSvg("book")} Modo aluno · sair</button>`
            : badgePapel(u.papel, u)}
          ${contaTesteAtiva() ? `<span class="badge badge-amber" title="Nada do que você faz nesta conta é guardado; sair ou recarregar volta tudo ao começo.">conta de teste · sem memória</span>` : ""}
          <span class="text-sm muted nowrap nome-no-topo">${escapeHtml(u.nome)}</span>
        </div>`;
}
function renderShell(conteudoHtml){
  const u = usuarioAtual();
  return `
  <div class="backdrop" id="backdropMenu" onclick="fecharMenuMobile()"></div>
  <div class="shell">
    <aside class="sidebar" id="sidebarMenu">${htmlMenuLateral(u)}</aside>
    <div class="main">
      <div class="topbar" id="topoBarra">${htmlTopo(u)}</div>
      <div id="faixaSemEnvio">${htmlFaixaSemEnvio()}</div>
      <div class="page entrando" id="conteudoPagina">${conteudoHtml}</div>
    </div>
  </div>`;
}
// só o menu, no lugar: o número de pedidos de acesso muda sem a pessoa trocar de tela
function atualizarMenuLateral(){
  const menu = document.getElementById("sidebarMenu"); const u = usuarioAtual();
  if(menu && u) menu.innerHTML = htmlMenuLateral(u);
}
function abrirMenuMobile(){ document.getElementById("sidebarMenu").classList.add("open"); document.getElementById("backdropMenu").classList.add("open"); }
function fecharMenuMobile(){ const s=document.getElementById("sidebarMenu"), b=document.getElementById("backdropMenu"); if(s)s.classList.remove("open"); if(b)b.classList.remove("open"); }
