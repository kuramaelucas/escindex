/* codigo/05a-motor-de-estudos.js — Motor de estudos (seção 4), parte 1: bloco atual, dificuldade, respostas, questões escondidas, repetição espaçada, flashcards, montagem de sessões e registro da resposta (os cronogramas ficam em 05c).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   4. MOTOR DE ESTUDOS (o "cérebro" da plataforma)
   ==========================================================================
   Aqui ficam as regras de: dificuldade progressiva, repetição espaçada,
   montagem da sessão recomendada (mistura bloco atual + revisão + prévia),
   filtros personalizados e cálculo de desempenho/sugestões. Cada função tem
   um comentário explicando a regra em português simples — a ideia é que
   qualquer pessoa da equipe consiga entender e ajustar os números do CONFIG
   sem precisar entender o código todo. */

function embaralhar(array){
  const a = array.slice();
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}

/* QUESTÃO À ESPERA DA FIGURA. Uma questão que depende de uma imagem da prova
   (ECG, radiografia, tabela) que ainda não foi anexada traz `imagemPendente`
   — a descrição do que a prova mostrava. Sem a figura ela não se resolve
   direito, então fica FORA de tudo o que monta fila para o aluno (estudo,
   revisão, provas antigas, simulados, estatísticas): continua no banco,
   separada para a equipe (Banco de Questões > Status > "Aguardando imagem").
   Ela volta sozinha quando a figura chega: apagando `imagemPendente` no
   arquivo de dados/, ou pela própria tela de edição da questão (anexar a
   imagem ou marcar "a imagem já chegou"). */
function aguardaImagem(q){ return !!(q && q.imagemPendente); }

/* QUESTÃO DISSERTATIVA (`tipo: "dissertativa"`). Sem alternativas nem
   gabarito: a questão traz o enunciado, a `respostaEsperada` (a que a banca
   espera) e a justificativa em `explicacaoGeral`. Quem estuda escreve a sua
   resposta, diz a confiança, vê a esperada e AVALIA a si mesma (acertei ou
   errei) — a plataforma não tem como corrigir texto livre, então a nota é da
   pessoa, e o texto que ela escreveu fica guardado na resposta
   (`textoResposta`) para comparar com as tentativas seguintes. Fica de fora
   de simulado e de PDF, que precisam de gabarito objetivo. */
function ehDissertativa(q){ return !!(q && q.tipo === "dissertativa"); }

/* TIPO DE PROVA: residência ou graduação (CONFIG.tiposProva). A questão diz
   o seu em `tipoProva`; sem o campo, vale o padrão (residência) — exceto o
   Teste de Progresso, que é da graduação pelo próprio nome, para ninguém
   precisar lembrar de marcar. */
function tipoProvaValido(id){ return CONFIG.tiposProva.some(t=>t.id===id); }
function tipoProvaDe(q){
  if(q && tipoProvaValido(q.tipoProva)) return q.tipoProva;
  return q && /progresso/i.test(q.banca||"") ? "graduacao" : CONFIG.tipoProvaPadrao;
}
/* "2023" para uma prova de residência; "2023.1" e "2023.2" para o Teste de
   Progresso, que se aplica duas vezes por ano. A instituição é a mesma
   (`banca`), então o semestre é o que separa uma aplicação da outra. */
function anoDaProva(q){ return q.ano + (q.semestre ? "."+q.semestre : ""); }
function infoTipoProva(id){ return CONFIG.tiposProva.find(t=>t.id===id) || CONFIG.tiposProva.find(t=>t.id===CONFIG.tipoProvaPadrao); }
/* "Graduação", "graduacao", "Teste de Progresso" → "graduacao". Devolve null
   quando o texto não diz nada reconhecível (quem chamou decide o padrão). */
function normalizarTipoProva(texto){
  const t = String(texto||"").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  if(!t) return null;
  if(t.startsWith("grad") || t.includes("progresso") || t.includes("faculdade")) return "graduacao";
  if(t.startsWith("resid") || t.startsWith("r1")) return "residencia";
  return null;
}
/* PROGRESSÃO CONSOLIDAÇÃO → RESIDÊNCIA (CONFIG.progressaoConsolidacao).
   "Consolidação" é tudo o que não é prova real de residência: as questões
   autorais (banco didático, demonstração) e as provas da graduação. */
function ehConsolidacao(q){ return !q.real || tipoProvaDe(q)==="graduacao"; }
function fracaoConsolidacao(usuario){
  const mapa = (db.configGeral && db.configGeral.progressaoConsolidacao) || CONFIG.progressaoConsolidacao || {};
  const f = mapa[(usuario && usuario.anoFaculdade) || CONFIG.anoFaculdadePadrao];
  return typeof f==="number" ? Math.min(1, Math.max(0, f)) : 0;
}
/* "3º ano: 70% consolidação, 30% residência" — o texto que a tela mostra. */
function textoProgressao(usuario){
  const c = Math.round(fracaoConsolidacao(usuario)*100);
  return c+"% consolidação de conhecimento e "+(100-c)+"% provas reais de residência";
}
/* Na graduação (3º e 4º ano) a consolidação é maioria: Provas Antigas abre
   pela prova da graduação, que é a que consolida. */
function priorizaGraduacao(usuario){ return fracaoConsolidacao(usuario) >= 0.5; }
function tipoProvaPreferido(usuario){ return priorizaGraduacao(usuario) ? "graduacao" : null; }
/* Escolhe `n` questões do pool na proporção do ano do aluno. `selecionar
   (pool, k)` é o critério de cada trecho da sessão (interleaving, sorteio…).
   Se um dos lados não tem questão suficiente naquele trecho, o outro cobre a
   falta — a sessão não pode ficar curta —, e `faltou` conta quantas vieram
   do lado errado para a tela poder avisar. */
function selecionarComProgressao(pool, n, usuario, selecionar){
  const fc = fracaoConsolidacao(usuario);
  const cons = pool.filter(ehConsolidacao), res = pool.filter(q=>!ehConsolidacao(q));
  let nCons = Math.round(n*fc), nRes = n - nCons;
  if(cons.length < nCons){ nRes += nCons - cons.length; nCons = cons.length; }
  if(res.length < nRes){ nCons = Math.min(cons.length, nCons + nRes - res.length); nRes = res.length; }
  return selecionarIgualPorArea(cons, nCons, selecionar).concat(selecionar(res, nRes));
}
/* CONSOLIDAÇÃO SEM VIÉS DE ÁREA. O pool de consolidação (simulados autorais +
   Teste de Progresso) tem ~65% de Clínica Médica, contra ~34% nas provas
   reais; sorteado direto, o aluno de 3º/4º ano via CM demais. Aqui as vagas
   se dividem igualmente (1:1:1:1:1) entre as áreas que o pool tem; área sem
   questão suficiente devolve a vaga às outras (distribuirPorPeso, 05d). */
function selecionarIgualPorArea(pool, n, selecionar){
  if(n <= 0 || !pool.length) return [];
  const grupos = {};
  pool.forEach(q=>{ (grupos[q.areaId||"?"] = grupos[q.areaId||"?"] || []).push(q); });
  const ids = Object.keys(grupos);
  if(ids.length < 2) return selecionar(pool, n);
  const aloc = distribuirPorPeso(ids.map(id=>({id, peso:1, cap:grupos[id].length})), n);
  return ids.flatMap(id=>aloc[id] ? selecionar(grupos[id], aloc[id]) : []);
}
/* O que a tela diz sobre a proporção: a regra do ano, o que conta como
   consolidação e a exceção (falta de questão de um dos lados). */
function explicacaoProgressao(usuario){
  const ano = (usuario && usuario.anoFaculdade) || CONFIG.anoFaculdadePadrao;
  if(!CONFIG.anosFaculdade.includes(ano)) return "";
  if(!fracaoConsolidacao(usuario)) return "No "+ano+" a sessão recomendada é 100% de provas reais de residência: é a reta final, treino com a prova de verdade. As questões didáticas continuam disponíveis em Estudar.";
  const prog = CONFIG.progressaoConsolidacao;
  const roteiro = Object.keys(prog).map(a=>a+" "+Math.round(prog[a]*100)+"/"+(100-Math.round(prog[a]*100))).join(" · ");
  return "No "+ano+" a matéria nova da sessão recomendada é "+textoProgressao(usuario)+". Consolidação são as questões didáticas do Esc e as provas da graduação, que firmam a base; a proporção vai virando prova real de residência a cada ano ("+roteiro+", em consolidação/residência). Se faltar questão de um dos lados naquele assunto, o outro completa.";
}
// "· consolidação" / "· prova de residência" no motivo de cada questão da sessão
function rotuloProgressao(q, usuario){
  if(!usuario || !CONFIG.anosFaculdade.includes(usuario.anoFaculdade)) return "";
  return ehConsolidacao(q) ? " · consolidação" : " · prova de residência";
}

function questoesAtivas(incluirGrupoId){
  // "ativa" exclui questões anuladas ou desatualizadas de sessões e estatísticas,
  // conforme pedido: nunca usar questão anulada/desatualizada para calcular dificuldade.
  // Questões marcadas com um grupoId (upload de aluno pro próprio grupo) ficam
  // escondidas do banco geral por padrão — só entram se o chamador pedir
  // explicitamente esse grupo (incluirGrupoId = id do grupo, ou a lista dos
  // grupos da pessoa) ou tudo (true).
  // Telas que contam o banco (true) e filas sem grupo (undefined) chamam isto
  // várias vezes por desenho; refiltrar milhares de questões a cada vez pesa.
  // O cache vale por geração do db (saveState) e pelo tamanho da lista, e
  // devolve cópia para quem ordenar/embaralhar no lugar não corromper o cache.
  const chave = incluirGrupoId===true ? "tudo" : (incluirGrupoId===undefined ? "geral" : null);
  const visao = faculdadeDaVisao();
  if(chave && _cacheAtivas[chave] && _cacheAtivas.geracao===geracaoDoConteudo() && _cacheAtivas.total===db.questoes.length && _cacheAtivas.visao===visao) return _cacheAtivas[chave].slice();
  const lista = _filtrarQuestoesAtivas(incluirGrupoId);
  if(chave){
    if(_cacheAtivas.geracao!==geracaoDoConteudo() || _cacheAtivas.total!==db.questoes.length || _cacheAtivas.visao!==visao) _cacheAtivas = { geracao:geracaoDoConteudo(), total:db.questoes.length, visao };
    _cacheAtivas[chave] = lista;
    return lista.slice();
  }
  return lista;
}
let _cacheAtivas = {};
/* PROVA INATIVA. Tirar uma prova do banco não apaga nada: as questões ficam
   em db.questoes (e em dados/) e as respostas e estatísticas dos alunos
   continuam guardadas; a prova só deixa de existir para quem estuda — some do
   estudo, das provas antigas e dos simulados — e volta inteira ao reativar.
   É decisão do administrador e vale para todos (sobe pela nuvem, tabela
   provas_inativas). A chave é a que agrupa a prova na tela de Provas
   (banca + ano + semestre + tipo). Cada entrada de db.provasInativas é
   {chave, rotulo, inativa, data, por}; `inativa:false` é uma reativação, e
   fica registrada para a lista padrão do arquivo de dados (provas que já
   chegam inativas, EscDados.provasInativas) não voltar a valer. */
function chaveDaProvaDe(q){ return q.banca+" ||| "+q.ano+" ||| "+(q.semestre||"")+" ||| "+tipoProvaDe(q); }
function _estadoDaProva(chave){
  const e = (db.provasInativas || []).find(p => p.chave === chave);
  if(e) return e.inativa !== false;
  return (SEED_PROVAS_INATIVAS || []).some(p => p.chave === chave);
}
function provaInativa(q){
  if(!q.real) return false;
  const c = (_cacheProvasInativas && _cacheProvasInativas.geracao === geracaoDoConteudo()) ? _cacheProvasInativas : (_cacheProvasInativas = { geracao:geracaoDoConteudo(), porChave:{} });
  const k = chaveDaProvaDe(q);
  if(!(k in c.porChave)) c.porChave[k] = _estadoDaProva(k);
  return c.porChave[k];
}
let _cacheProvasInativas = null;
// as inativas de agora: as do banco mais as que já chegam inativas e ninguém reativou
function provasInativasLista(){
  const doBanco = (db.provasInativas || []).filter(p => p.inativa !== false);
  const comDecisao = new Set((db.provasInativas || []).map(e => e.chave));
  const padrao = (SEED_PROVAS_INATIVAS || []).filter(p => !comDecisao.has(p.chave));
  return doBanco.concat(padrao.map(p => ({ chave:p.chave, rotulo:p.rotulo, data:p.data || "", por:p.por || "" })));
}
function _registrarEstadoDaProva(chave, rotulo, inativa){
  if(!db.provasInativas) db.provasInativas = [];
  const por = (usuarioAtual() || {}).nome || "";
  const e = db.provasInativas.find(p => p.chave === chave);
  if(e) Object.assign(e, { rotulo: rotulo || e.rotulo, inativa, data:hojeISO(), por });
  else db.provasInativas.push({ chave, rotulo, inativa, data:hojeISO(), por });
  nuvemMarcarGlobalPendente("provas_inativas", chave);
  nuvemAgendarSync();
  saveState();
}
function inativarProva(chave, rotulo){ _registrarEstadoDaProva(chave, rotulo, true); }
function reativarProva(chave){
  const l = provasInativasLista().find(p => p.chave === chave);
  _registrarEstadoDaProva(chave, l ? l.rotulo : "", false);
}
function _filtrarQuestoesAtivas(incluirGrupoId){
  const faculdade = faculdadeDaVisao();
  return db.questoes.filter(q=>{
    // desatualizada continua no estudo, com selo (a diretriz pode ter mudado; a explicação avisa)
    if(q.status!=="ativa" && q.status!=="desatualizada") return false;
    if(aguardaImagem(q)) return false;
    if(provaInativa(q)) return false;
    if(faculdade && questaoRestritaDeOutraFaculdade(q, faculdade)) return false;
    if(q.grupoId && incluirGrupoId!==true && q.grupoId!==incluirGrupoId && !(Array.isArray(incluirGrupoId) && incluirGrupoId.includes(q.grupoId))) return false;
    return true;
  });
}

/* ---------- bloco atual / passados / futuros (por grupo/turma do usuário) ---------- */
function blocoAtualDoGrupo(grupo, usuario){
  const blocos = blocosDoGrupo(grupo, usuario);
  if(!blocos.length) return null;
  if(grupo.blocoAtualIdManual){ const fixado = blocos.find(b=>b.id===grupo.blocoAtualIdManual); if(fixado) return fixado; }
  const hoje = hojeISO();
  const ordenados = blocos.slice().sort((a,b)=>a.ordem-b.ordem);
  for(const b of ordenados){ if(hoje>=b.dataInicio && hoje<=b.dataFim) return b; }
  // calendário próprio que já terminou: ninguém o renova sozinho (o rodízio a
  // coordenação renova), e repetir o último bloco para sempre prendia o grupo
  // numa matéria só — sem bloco, a sessão passa a ser a sem calendário
  if(grupoComCalendarioProprio(grupo) && hoje > ordenados[ordenados.length-1].dataFim) return null;
  return hoje < ordenados[0].dataInicio ? ordenados[0] : ordenados[ordenados.length-1];
}
function getBlocoAtual(usuario){
  usuario = usuario || usuarioAtual();
  return blocoAtualDoGrupo(getGrupoDoUsuario(usuario), usuario);
}
// o parâmetro se chama "blocos" e não "blocosDoGrupo" para não esconder a
// função de mesmo nome definida acima
function getBlocosPassados(blocoAtual, blocos){ return blocos.filter(b=>b.ordem < blocoAtual.ordem).sort((a,b)=>a.ordem-b.ordem); }
function getProximoBloco(blocoAtual, blocos){ return blocos.find(b=>b.ordem === blocoAtual.ordem+1) || null; }
function assuntoIdsDeEspecialidades(espIds){ return db.taxonomia.assuntos.filter(a=>espIds.includes(a.especialidadeId)).map(a=>a.id); }
function assuntoIdsDoBloco(bloco){ return bloco ? assuntoIdsDeEspecialidades(bloco.especialidadeIds) : []; }

/* ---------- dificuldade progressiva ----------
   score de 0 (mais fácil) a 100 (mais difícil), combinando:
   - taxa de acerto geral da questão (peso configurável, o maior dos três)
   - especificidade do assunto (fundamental/intermediário/avançado)
   - prevalência do assunto no banco (assuntos mais cobrados contam como
     prioridade/mais "básicos" de dominar primeiro — logo, menos "difíceis"
     nesta lógica de progressão de estudo) */
function especificidadeNivel(dificuldadeManual){
  return {fundamental:0, intermediario:0.5, avancado:1}[dificuldadeManual] ?? 0.5;
}
/* Prevalência de todos os assuntos, calculada de uma vez só e reaproveitada
   enquanto o banco não mudar (controlado por _geracaoDb, que saveState()
   incrementa a cada gravação). Sem esse cache, calcularDificuldade() refazia
   essa varredura do banco inteiro a cada questão — ok com 135 questões, mas
   ficaria lento à medida que o banco crescer para milhares. */
let _cachePrevalencias = null;
function mapaPrevalenciasAssuntos(){
  if(_cachePrevalencias && _cachePrevalencias.geracao===geracaoDoConteudo()) return _cachePrevalencias;
  const mapa = {};
  questoesAtivas().forEach(q=>{ mapa[q.assuntoId] = (mapa[q.assuntoId]||0)+1; });
  let max = 1;
  db.taxonomia.assuntos.forEach(a=>{ if((mapa[a.id]||0)>max) max = mapa[a.id]; });
  _cachePrevalencias = { geracao:geracaoDoConteudo(), mapa, max };
  return _cachePrevalencias;
}
function partesDaDificuldade(q, semUsuarioId){
  const est = semUsuarioId ? estatisticasSemOUsuario(q, semUsuarioId) : q.estatisticas;
  const taxa = (est && est.respostas>0) ? (est.acertos/est.respostas) : 0.7;
  const espNivel = especificidadeNivel(q.dificuldadeManual);
  const pesos = (db.configGeral && db.configGeral.pesosDificuldade) || CONFIG.pesosDificuldade;
  // pouca resposta: a taxa de acerto vale menos e o peso que sobra vai para a dificuldade sugerida
  const respostas = (est && est.respostas) || 0;
  const confianca = Math.min(1, respostas / (CONFIG.respostasParaConfiarNaTaxa || 1));
  const pesoTaxa = pesos.taxaAcerto*confianca;
  const pesoEspecificidade = pesos.especificidade + pesos.taxaAcerto*(1-confianca);
  return { propria: pesoTaxa*(1-taxa) + pesoEspecificidade*espNivel, pesoProprio: pesoTaxa + pesoEspecificidade, pesoPrevalencia: pesos.prevalencia };
}
function calcularDificuldade(q){
  const p = partesDaDificuldade(q);
  const cache = mapaPrevalenciasAssuntos();
  const prevNorm = (cache.mapa[q.assuntoId]||0)/cache.max;
  return Math.round((p.propria + p.pesoPrevalencia*(1-prevNorm))*100);
}
/* Nível só da questão (acerto e nível sugerido), sem o termo de prevalência
   do assunto, que é o mesmo para todas as questões dele. O cronograma de
   Formados escolhe fácil/média/difícil DENTRO de um assunto; com a
   prevalência, todo intermediário de assunto pouco cobrado virava difícil e
   104 assuntos ficavam sem nenhuma questão média. */
/* Com `usuarioId`, o nível sai SEM as respostas dessa pessoa. Sem isso, a
   própria resposta mudava o nível da questão já feita: na contagem da fase
   (05c), a fácil que o aluno errou passava a "média" e a média que acertou a
   "fácil", e a mistura da fase 1 entregava 40% de fácil para alvo de 50%
   (simulador, acerto 50%). O nível que a pessoa recebeu é o de antes dela. */
function estatisticasSemOUsuario(q, usuarioId){
  const e = q.estatisticas; if(!e || !e.respostas) return e;
  const minhas = respostasDaQuestao(usuarioId, q.id); if(!minhas.length) return e;
  const acertos = minhas.filter(r => r.correta).length;
  return { respostas: Math.max(0, e.respostas - minhas.length), acertos: Math.max(0, e.acertos - acertos) };
}
function nivelProprioDaQuestao(q, semUsuarioId){ const p = partesDaDificuldade(q, semUsuarioId); const s = p.pesoProprio ? 100*p.propria/p.pesoProprio : 50; return s<35 ? 0 : s<60 ? 1 : 2; }
function rotuloDificuldade(score){ return score<35 ? "Fácil" : score<60 ? "Médio" : "Difícil"; }
function nivelDaQuestao(q){ const s = calcularDificuldade(q); return s<35 ? 0 : s<60 ? 1 : 2; }

/* ---------- respostas do usuário (consultas) ----------
   respostasDaQuestao() é chamada QUESTÃO A QUESTÃO por vários filtros (sessão
   recomendada, "só erros", desempenho...). Antes, cada chamada varria
   db.respostas inteiro (filter+sort) — imperceptível com poucas respostas,
   mas ao filtrar milhares de questões contra milhares de respostas isso vira
   uma varredura repetida (O(questões × respostas)), o mesmo tipo de gargalo
   já corrigido em calcularDificuldade(). Aqui o índice por usuário é montado
   uma vez (O(respostas)) e reaproveitado enquanto o banco não muda — mesma
   ideia de cache por _geracaoDb usada em mapaPrevalenciasAssuntos(). */
let _cacheRespostasPorUsuario = null;
function indiceRespostasDoUsuario(usuarioId){
  if(!_cacheRespostasPorUsuario || _cacheRespostasPorUsuario.geracao !== _geracaoDb){
    _cacheRespostasPorUsuario = { geracao:_geracaoDb, porUsuario:{} };
  }
  let idx = _cacheRespostasPorUsuario.porUsuario[usuarioId];
  if(!idx){
    idx = new Map();
    db.respostas.forEach(r=>{
      if(r.usuarioId!==usuarioId) return;
      if(!idx.has(r.questaoId)) idx.set(r.questaoId, []);
      idx.get(r.questaoId).push(r);
    });
    idx.forEach(arr=>arr.sort((a,b)=>a.data.localeCompare(b.data)));
    _cacheRespostasPorUsuario.porUsuario[usuarioId] = idx;
  }
  return idx;
}
function respostasDaQuestao(usuarioId, questaoId){
  return indiceRespostasDoUsuario(usuarioId).get(questaoId) || [];
}
function jaFoiRespondida(usuarioId, questaoId){ return respostasDaQuestao(usuarioId,questaoId).length>0; }
function ultimaResposta(usuarioId, questaoId){ const rs=respostasDaQuestao(usuarioId,questaoId); return rs.length?rs[rs.length-1]:null; }
function isFavorita(usuarioId, questaoId){ return db.favoritos.some(f=>f.usuarioId===usuarioId && f.questaoId===questaoId); }
function favoritoDe(usuarioId, questaoId){ return db.favoritos.find(f=>f.usuarioId===usuarioId && f.questaoId===questaoId) || null; }
function toggleFavorito(usuarioId, questaoId){
  const idx = db.favoritos.findIndex(f=>f.usuarioId===usuarioId && f.questaoId===questaoId);
  const nota = idx>=0 ? (db.favoritos[idx].nota||"") : "";
  if(idx>=0) db.favoritos.splice(idx,1); else db.favoritos.push({usuarioId,questaoId,data:hojeISO(),nota:""});
  // desfavoritar também sobe: o outro aparelho precisa saber que saiu
  nuvemRegistrar({favorito:{usuarioId, questaoId, data:hojeISO(), nota, removido: idx>=0}});
  saveState();
  return idx<0; // retorna true se acabou de favoritar
}

/* ---------- o mesmo para os flashcards ------------------------------------
   Cartão salvo é outra coisa de questão salva: um é "quero rever este
   conceito", o outro é "quero rever esta questão". Por isso são duas listas
   e duas abas em Favoritos, e não uma lista misturada em que o aluno procura
   a questão e tropeça em cartão. A estrutura é a mesma (dono + item + data),
   e o desfavoritar também sobe para a nuvem, para sumir nos outros
   aparelhos. */
function isFavoritoCartao(usuarioId, cartaoId){
  return (db.favoritosCartoes||[]).some(f=>f.usuarioId===usuarioId && f.cartaoId===cartaoId);
}
function toggleFavoritoCartao(usuarioId, cartaoId){
  if(!Array.isArray(db.favoritosCartoes)) db.favoritosCartoes = [];
  const idx = db.favoritosCartoes.findIndex(f=>f.usuarioId===usuarioId && f.cartaoId===cartaoId);
  if(idx>=0) db.favoritosCartoes.splice(idx,1);
  else db.favoritosCartoes.push({usuarioId, cartaoId, data:hojeISO()});
  nuvemRegistrar({favoritoCartao:{usuarioId, cartaoId, data:hojeISO(), removido: idx>=0}});
  saveState();
  return idx<0;
}
/* ---------- questões escondidas e quantas vezes cada uma foi errada -------
   Errar a mesma questão três vezes diz mais do que "última: errou" — por
   isso o número de erros aparece no cartão da questão, no feedback e na
   lista de Revisão. E há questão que a pessoa não quer mais ver: já
   entendeu o erro, ou a questão é de uma área que não vai prestar. Ela pode
   escondê-la. Escondida, a questão sai do estudo DAQUELA pessoa — a sessão
   do dia, a revisão espaçada, as filas de erro, as listas por filtro e as
   práticas por assunto — e só dela: não some do banco, das provas antigas
   (a prova inteira continua inteira), dos favoritos nem das estatísticas.
   Voltar a mostrar é um clique, em Favoritos > Retiradas da revisão. */
let _cacheOcultas = null;
function idsOcultosDo(usuarioId){
  if(!_cacheOcultas || _cacheOcultas.geracao !== _geracaoDb) _cacheOcultas = { geracao:_geracaoDb, porUsuario:{} };
  let conj = _cacheOcultas.porUsuario[usuarioId];
  if(!conj){
    conj = new Set((db.questoesOcultas||[]).filter(o=>o.usuarioId===usuarioId).map(o=>o.questaoId));
    _cacheOcultas.porUsuario[usuarioId] = conj;
  }
  return conj;
}
function questaoOculta(usuarioId, questaoId){ return idsOcultosDo(usuarioId).has(questaoId); }
/* As questões ativas que ainda entram no estudo desta pessoa. É o
   questoesAtivas() de toda tela que MONTA fila de estudo; telas que contam
   o banco ou montam prova inteira continuam no questoesAtivas(). */
function questoesParaEstudo(usuarioId, incluirGrupoId){
  const ocultas = idsOcultosDo(usuarioId);
  const reservadas = idsReservadosParaSimulado(usuarioId);
  const ativas = questoesAtivas(incluirGrupoId);
  return (ocultas.size || reservadas.size) ? ativas.filter(q=>!ocultas.has(q.id) && !reservadas.has(q.id)) : ativas;
}
/* QUESTÕES DE SIMULADO FICAM FORA DO ESTUDO. As questões dos simulados da
   equipe (tipo "simulado_professor") não entram nas trilhas, na revisão nem
   nos filtros do Estudar: quem as vê antes perde a prova cronometrada. A
   pessoa decide: "Trazer para o estudo geral" no cartão do simulado
   (alternarSimuladoNoEstudo) libera as questões daquele simulado só para
   ela. Fica no navegador (ainda não sobe para a nuvem). */
function simuladoLiberadoParaEstudo(usuarioId, simuladoId){
  return (db.simuladosLiberados||[]).some(l=>l.usuarioId===usuarioId && l.simuladoId===simuladoId);
}
// quando a pessoa trouxe o simulado para o estudo (o botão lembra a data)
function dataSimuladoNoEstudo(simuladoId){
  const u = usuarioAtual(), l = u && (db.simuladosLiberados||[]).find(x=>x.usuarioId===u.id && x.simuladoId===simuladoId);
  return (l && l.data) || null;
}
function idsReservadosParaSimulado(usuarioId){
  if(!_cacheReservadas || _cacheReservadas.geracao !== _geracaoDb) _cacheReservadas = { geracao:_geracaoDb, porUsuario:{} };
  let conj = _cacheReservadas.porUsuario[usuarioId];
  if(!conj){
    conj = new Set();
    (db.simulados||[]).filter(s=>s.tipo==="simulado_professor" && !simuladoLiberadoParaEstudo(usuarioId, s.id))
      .forEach(s=>(s.questoes||[]).forEach(id=>conj.add(id)));
    _cacheReservadas.porUsuario[usuarioId] = conj;
  }
  return conj;
}
let _cacheReservadas = null;
function alternarSimuladoNoEstudo(simuladoId){
  const u = usuarioAtual(); if(!u) return;
  if(!Array.isArray(db.simuladosLiberados)) db.simuladosLiberados = [];
  const i = db.simuladosLiberados.findIndex(l=>l.usuarioId===u.id && l.simuladoId===simuladoId);
  if(i>=0) db.simuladosLiberados.splice(i,1);
  else db.simuladosLiberados.push({usuarioId:u.id, simuladoId, data:hojeISO()});
  saveState();
  toast(i>=0 ? "As questões deste simulado voltaram a ficar de fora do seu estudo." : "As questões deste simulado agora entram no seu estudo geral (trilhas, revisão e filtros).");
  render();
}
/* REPETIÇÃO PREMATURA. Questão já respondida só volta pela revisão espaçada,
   no prazo dela (nunca antes de 7 dias). Os sorteios "do bloco", "prévia" e
   "complemento" olhavam o banco inteiro e devolviam questão feita ontem;
   `semRepeticaoPrematura` tira do sorteio o que foi respondido e ainda não
   venceu, e `embaralharSemRepetir` (para o complemento e a prática por
   assunto, que não podem ficar vazios) só recorre a elas em último caso. */
function repeticaoPrematura(usuarioId, questaoId){
  // feita antes da passagem de ano não trava o cronograma novo (05h); a revisão dela segue o prazo
  return respondidaNoAnoLetivo(usuarioId, questaoId) && !revisaoVencida(usuarioId, questaoId);
}
function semRepeticaoPrematura(usuarioId, pool){ return pool.filter(q=>!repeticaoPrematura(usuarioId, q.id)); }
function embaralharSemRepetir(usuarioId, pool){
  const ok = embaralhar(semRepeticaoPrematura(usuarioId, pool));
  return [...ok, ...embaralhar(pool.filter(q=>repeticaoPrematura(usuarioId, q.id)))];
}
/* Esconder só depois do segundo erro (CONFIG.errosParaEsconderQuestao): a
   primeira vez que se erra uma questão é justamente quando ela mais ensina.
   Quem já escondeu antes disso (ou sincronizou de outro aparelho) sempre
   pode voltar a mostrar. */
function podeEsconderQuestao(usuarioId, questaoId){
  return questaoOculta(usuarioId, questaoId) || errosNaQuestao(usuarioId, questaoId) >= CONFIG.errosParaEsconderQuestao;
}
function alternarQuestaoOculta(usuarioId, questaoId){
  if(!Array.isArray(db.questoesOcultas)) db.questoesOcultas = [];
  const idx = db.questoesOcultas.findIndex(o=>o.usuarioId===usuarioId && o.questaoId===questaoId);
  if(idx>=0) db.questoesOcultas.splice(idx,1);
  else db.questoesOcultas.push({usuarioId, questaoId, data:hojeISO()});
  // voltar a mostrar também sobe: o outro aparelho precisa saber
  nuvemRegistrar({questaoOculta:{usuarioId, questaoId, data:hojeISO(), removido: idx>=0}});
  saveState();
  return idx<0; // true se acabou de esconder
}
function errosNaQuestao(usuarioId, questaoId){
  return respostasDaQuestao(usuarioId, questaoId).filter(r=>!r.correta).length;
}
/* Toda questão que a pessoa já errou alguma vez, com quantas vezes errou e
   quantas tentou — da mais errada para a menos, e, no empate, a do erro
   mais antigo primeiro. As escondidas vêm à parte (ocultas: true) para a
   tela poder listar as duas coisas separadas. */
function questoesErradasPeloUsuario(usuarioId, opts){
  opts = opts || {};
  const ocultas = idsOcultosDo(usuarioId);
  const lista = [];
  indiceRespostasDoUsuario(usuarioId).forEach((rs, questaoId)=>{
    const erros = rs.filter(r=>!r.correta).length;
    if(!erros) return;
    if(!!opts.ocultas !== ocultas.has(questaoId)) return;
    const q = getQuestao(questaoId);
    if(!q || q.status!=="ativa" || aguardaImagem(q)) return;
    const ultimoErro = rs.filter(r=>!r.correta).pop();
    lista.push({ questao:q, erros, tentativas: rs.length, ultima: rs[rs.length-1], ultimoErro });
  });
  return lista.sort((a,b)=> (b.erros-a.erros) || a.ultimoErro.data.localeCompare(b.ultimoErro.data));
}
function rotuloVezes(n){ return n===1 ? "1 vez" : n+" vezes"; }

function meusCartoesFavoritos(usuarioId){
  return (db.favoritosCartoes||[])
    .filter(f=>f.usuarioId===usuarioId)
    .map(f=>({reg:f, cartao:getFlashcard(f.cartaoId)}))
    .filter(x=>x.cartao)
    .sort((a,b)=>(b.reg.data||"").localeCompare(a.reg.data||""));
}

/* ---------- a anotação da questão salva ----------------------------------
   Guardar uma questão quase sempre vem com um motivo: "não entendi por que
   não é a C", "conferir a dose", "cai todo ano". Esse motivo sumia — a
   pessoa voltava à lista de favoritos semanas depois e via só o enunciado,
   sem lembrar o que queria tirar a limpo ali.

   A anotação é PESSOAL: fica junto do favorito daquele usuário e não tem
   nada a ver com os comentários públicos da questão (aqueles são dúvida
   feita à equipe, na fila de dúvidas, e todo mundo lê). Ela sobe para a
   nuvem com o resto do favorito, então acompanha a pessoa entre aparelhos.

   Anotar numa questão que ainda não estava salva salva a questão junto: era
   isso que a pessoa estava querendo fazer de qualquer jeito. */
function notaDaFavorita(usuarioId, questaoId){
  const f = favoritoDe(usuarioId, questaoId);
  return (f && f.nota) || "";
}
function salvarNotaFavorita(usuarioId, questaoId, texto){
  const nota = (texto||"").trim().slice(0, 2000);
  let f = favoritoDe(usuarioId, questaoId);
  const novaFavorita = !f;
  if(!f){
    f = {usuarioId, questaoId, data:hojeISO(), nota:""};
    db.favoritos.push(f);
  }
  f.nota = nota;
  nuvemRegistrar({favorito:{usuarioId, questaoId, data:f.data||hojeISO(), nota, removido:false}});
  saveState();
  return { novaFavorita, apagou: !nota };
}

/* ---------- repetição espaçada (baseada no algoritmo SM-2, simplificada) ----------
   Ideia: cada vez que o usuário responde, calculamos uma "qualidade" de 0 a 5
   cruzando ACERTO/ERRO com a CONFIANÇA que o usuário disse ter. Isso é o que
   implementa o pedido de "revisar de novo mesmo se acertei, mas chutei":
   um acerto no chute vale pouco (qualidade 3) e faz a questão voltar cedo. */
function qualidadeSM2(correta, confianca){
  if(correta && confianca==="certeza") return 5;
  if(correta && confianca==="duvida") return 4;
  if(correta && confianca==="chute") return 3;
  if(!correta && confianca==="chute") return 2;
  if(!correta && confianca==="duvida") return 1;
  return 0; // errou tendo certeza — pior cenário, indica lacuna real de conhecimento
}
/* ACERTO COM SEGURANÇA. Acertar no chute não prova que a pessoa sabe, então
   não conta: só vale o acerto marcado com certeza ou na dúvida. */
function acertoFirme(r){ return !!r.correta && r.confianca !== "chute"; }
/* Quantos acertos firmes SEGUIDOS a questão tem no fim do histórico — um erro
   (ou um acerto no chute) zera a conta. `respostas` em ordem cronológica. */
function acertosFirmesSeguidos(respostas){
  let n = 0;
  for(let i = respostas.length - 1; i >= 0 && acertoFirme(respostas[i]); i--) n++;
  return n;
}
/* Questão DOMINADA: acertou com segurança mais de duas vezes seguidas. Sai da
   revisão espaçada — repetir o que a pessoa já sabe é tirar tempo do que ela
   ainda erra. Vem do histórico de respostas (que sincroniza), não de um campo
   da revisão, para valer igual em todos os aparelhos e para o histórico antigo. */
function questaoDominada(usuarioId, questaoId){
  return acertosFirmesSeguidos(respostasDaQuestao(usuarioId, questaoId)) >= CONFIG.acertosParaDominarQuestao;
}
/* Quanto o intervalo cresce por o assunto estar bem: taxa das últimas 10
   respostas naquele assunto, com um mínimo de respostas para não premiar
   sorte. 1 = sem bônus. */
function fatorDoAssuntoForte(usuarioId, assuntoId){
  const ultimas = db.respostas.filter(r=>r.usuarioId===usuarioId && r.assuntoId===assuntoId).slice(-10);
  if(ultimas.length < CONFIG.minRespostasAssuntoForte) return 1;
  const taxa = ultimas.filter(r=>r.correta).length / ultimas.length;
  const faixa = CONFIG.bonusAssuntoForte.find(b => taxa >= b.taxa);
  return faixa ? faixa.fator : 1;
}
function registrarRevisao(usuarioId, questaoId, correta, confianca){
  if(!db.revisoes[usuarioId]) db.revisoes[usuarioId] = {};
  const entry = db.revisoes[usuarioId][questaoId] || {repeticoes:0, fator:2.5, intervalo:0};
  const q = qualidadeSM2(correta, confianca);
  const escada = (db.configGeral && db.configGeral.intervalosBase) || CONFIG.intervalosBase;
  if(q < 3){ entry.repeticoes = 0; entry.intervalo = escada[0]; }
  else{
    entry.repeticoes += 1;
    if(confianca === "chute"){
      // acertou no chute: volta no prazo mínimo — ver a regra abaixo
      entry.intervalo = CONFIG.intervaloMinimoRevisao;
    }else{
      // acerto com segurança: o intervalo mínimo é de um mês (ver
      // CONFIG.intervalosAposAcerto). A resposta de agora já está em
      // db.respostas, mas o índice por questão só se renova no saveState —
      // por isso a conta é feita direto na lista.
      const historico = db.respostas.filter(r=>r.usuarioId===usuarioId && r.questaoId===questaoId);
      const seguidos = Math.max(1, acertosFirmesSeguidos(historico));
      const degraus = CONFIG.intervalosAposAcerto;
      const base = degraus[Math.min(seguidos, degraus.length) - 1];
      const assuntoId = (getQuestao(questaoId) || {}).assuntoId;
      entry.intervalo = Math.round(base * fatorDoAssuntoForte(usuarioId, assuntoId));
    }
  }
  entry.fator = Math.max(1.3, entry.fator + (0.1 - (5-q)*(0.08+(5-q)*0.02)));
  // acertou no chute: volta no prazo mínimo, e não deixamos a questão "se
  // aposentar" da revisão só porque o chute deu certo
  if(confianca==="chute"){ entry.intervalo = CONFIG.intervaloMinimoRevisao; entry.repeticoes = Math.min(entry.repeticoes,1); }
  // a escada configurável (db.configGeral) pode trazer degraus curtos: o piso vale sempre
  entry.intervalo = Math.max(entry.intervalo, CONFIG.intervaloMinimoRevisao);
  // perto da prova-alvo a questão não pode voltar só depois dela (ver limitarIntervaloPelaProva)
  entry.intervalo = limitarIntervaloPelaProva(usuarioId, entry.intervalo);
  entry.proximaRevisao = somarDias(hojeISO(), entry.intervalo);
  entry.ultimaConfianca = confianca; entry.ultimaCorreta = correta; entry.ultimaData = hojeISO();
  db.revisoes[usuarioId][questaoId] = entry;
  nuvemRegistrar({usuarioId, questaoId, revisao:entry});
  if(!correta && confianca==="certeza") anteciparQuestoesIrmas(usuarioId, questaoId);
}
/* ERRO COM CERTEZA É LACUNA DO ASSUNTO, não azar daquela questão: quem tinha
   certeza e errou provavelmente erraria as questões vizinhas do mesmo assunto
   que hoje estão "de molho" por terem sido acertadas há tempo. Por isso, as
   (até CONFIG.irmasAntecipadas) mais distantes voltam em
   CONFIG.intervaloMinimoRevisao dias, no máximo. Só mexe em questão que a
   pessoa já respondeu, que ainda não está dominada e que voltaria depois
   desse prazo; nunca adia nada. */
function anteciparQuestoesIrmas(usuarioId, questaoId){
  const alvo = getQuestao(questaoId);
  const mapa = db.revisoes[usuarioId];
  if(!alvo || !mapa || !CONFIG.irmasAntecipadas) return [];
  const limite = somarDias(hojeISO(), CONFIG.intervaloMinimoRevisao);
  const candidatas = Object.entries(mapa)
    .filter(([id, e])=>{
      if(id===questaoId || !e || !e.proximaRevisao) return false;
      const q = getQuestao(id);
      return q && q.assuntoId===alvo.assuntoId && !aguardaImagem(q) && !questaoDominada(usuarioId, id) && proximaRevisaoEfetiva(e) > limite;
    })
    .sort((a,b)=> proximaRevisaoEfetiva(b[1]).localeCompare(proximaRevisaoEfetiva(a[1])))
    .slice(0, CONFIG.irmasAntecipadas);
  candidatas.forEach(([id, e])=>{
    e.proximaRevisao = limite;
    nuvemRegistrar({usuarioId, questaoId:id, revisao:e});
  });
  return candidatas.map(([id])=>id);
}
/* Quando a questão volta de fato. Revisões guardadas antes dos pisos (um mês
   depois de acerto firme, uma semana nos demais casos) podem trazer prazo
   curto; o piso vale para elas também, sem reescrever o que já está guardado. */
function proximaRevisaoEfetiva(entry){
  if(!entry || !entry.proximaRevisao) return null;
  /* Entrada ANTECIPADA de propósito (anteciparQuestoesIrmas): a data é anterior
     a ultimaData + intervalo, coisa que um prazo curto antigo nunca tem. O piso
     não vale para ela. É deduzido dos campos que sincronizam: um marcador novo
     se perderia ao descer da nuvem (revisoes.aplicar só traz os campos conhecidos). */
  if(entry.ultimaData && entry.intervalo && entry.proximaRevisao < somarDias(entry.ultimaData, entry.intervalo)) return entry.proximaRevisao;
  if(entry.ultimaData){
    const acertoFirme = entry.ultimaCorreta && entry.ultimaConfianca !== "chute";
    const piso = somarDias(entry.ultimaData, acertoFirme ? CONFIG.intervalosAposAcerto[0] : CONFIG.intervaloMinimoRevisao);
    if(piso > entry.proximaRevisao) return piso;
  }
  return entry.proximaRevisao;
}
/* Quanto o item está atrasado em relação ao intervalo que lhe foi dado. Dias
   de atraso sozinhos enganam: 7 dias depois de um prazo de 7 é o dobro do
   esperado; 7 dias depois de um prazo de 60 é quase nada. A fila ordena por
   esta razão, para o que está esquecendo de fato vir antes do que só venceu.
   Item no prazo ou sem prazo devolve 0. */
function urgenciaDeRevisao(proxima, intervalo){
  if(!proxima) return 0;
  const atraso = diasEntre(proxima, hojeISO());
  return atraso > 0 ? atraso / Math.max(1, intervalo || CONFIG.intervaloMinimoRevisao) : 0;
}
function revisaoVencida(usuarioId, questaoId){
  const entry = db.revisoes[usuarioId] && db.revisoes[usuarioId][questaoId];
  const proxima = proximaRevisaoEfetiva(entry);
  return !!proxima && proxima <= hojeISO() && !questaoDominada(usuarioId, questaoId) && !dispensadaDaRevisaoFormado(usuarioId, questaoId);
}

/* ---------- FLASHCARDS: revisão rápida ------------------------------------
   A questão de múltipla escolha treina raciocínio clínico, mas é lenta e
   permite acertar por eliminação. O flashcard faz o oposto: obriga a
   lembrar do zero e leva segundos. É o formato certo para o problema que a
   plataforma chama de FALSA SEGURANÇA — assunto que o aluno marca "certeza"
   e erra. Por isso o baralho é montado nesta ordem de prioridade:

     1. cartões vencidos pela repetição espaçada dos próprios cartões;
     2. cartões de assuntos em que o aluno erra dizendo ter certeza;
     3. cartões gerados a partir de questões que ele errou com certeza ou
        acertou no chute (frente = enunciado, verso = gabarito comentado);
     4. cartões novos, ainda não vistos, do bloco atual;
     5. o resto do baralho, embaralhado.

   Os cartões gerados a partir de questões não ficam salvos: são montados na
   hora, com id previsível ("fc-q-" + id da questão), para que o histórico de
   revisão deles continue valendo entre sessões. */
function cartaoDeQuestao(q){
  if(!q) return null;
  const alternativaCerta = (q.alternativas||[]).find(a=>a.id===q.gabarito);
  return {
    id: "fc-q-"+q.id,
    origem: "questao",
    questaoId: q.id,
    assuntoId: q.assuntoId,
    status: "ativo",
    frente: q.enunciado,
    verso: (ehDissertativa(q) ? "Resposta esperada: "+q.respostaEsperada : alternativaCerta ? q.gabarito+") "+alternativaCerta.texto : "Gabarito: "+q.gabarito)
           + (q.explicacaoGeral ? "\n\n"+textoSemEnfase(q.explicacaoGeral) : ""),
  };
}
/* Cartões que um usuário enxerga.

   Há dois tipos de cartão na plataforma, e a diferença importa:
   - cartão da EQUIPE (usuarioId ausente): escrito por professor, residente
     ou administrador de conteúdo; vale para todo mundo.
   - cartão do ALUNO (usuarioId preenchido): criado por ele durante a
     resolução das questões; é caderno pessoal e não aparece para mais
     ninguém, porque é anotação de estudo, não material publicado.

   Chamar sem argumento devolve os cartões do usuário logado. */
function flashcardsAtivos(usuarioId){
  const uid = usuarioId!==undefined ? usuarioId : (usuarioAtual() ? usuarioAtual().id : null);
  const dono = uid ? getUsuario(uid) : null;
  const gruposDele = dono ? idsDeGruposEFaculdade(dono) : [];   // o grupo da faculdade vale como um grupo seu
  return (db.flashcards||[]).filter(c=>{
    if(c.status==="arquivado") return false;
    if(!c.usuarioId) return true;        // cartão da equipe: visível a todos
    if(c.grupoId && gruposDele.includes(c.grupoId)) return true;   // compartilhado com um grupo da pessoa
    return c.usuarioId === uid;           // cartão pessoal: só para o dono
  });
}
/* Só os cartões da equipe — usado na tela de manutenção e no material em PDF,
   onde faz diferença não misturar caderno de aluno com material oficial. */
function flashcardsDaEquipe(){
  return (db.flashcards||[]).filter(c=>c.status!=="arquivado" && !c.usuarioId);
}
function meusFlashcards(usuarioId){
  return (db.flashcards||[]).filter(c=>c.status!=="arquivado" && c.usuarioId===usuarioId);
}
function getFlashcard(id){
  const salvo = (db.flashcards||[]).find(c=>c.id===id);
  if(salvo) return salvo;
  if(id && id.indexOf("fc-q-")===0) return cartaoDeQuestao(getQuestao(id.slice(5)));
  return null;
}
function revisaoDoCartao(usuarioId, cartaoId){
  return (db.revisoesFlashcards[usuarioId]||{})[cartaoId] || null;
}
/* Quando o cartão volta de fato: cartões guardados antes do piso de uma
   semana (CONFIG.intervaloMinimoRevisao) ganham o piso sem reescrever o que
   já está guardado. */
function proximaRevisaoCartao(entry){
  if(!entry || !entry.proximaRevisao) return null;
  if(!entry.ultimaData) return entry.proximaRevisao;
  const piso = somarDias(entry.ultimaData, CONFIG.intervaloMinimoRevisao);
  return piso > entry.proximaRevisao ? piso : entry.proximaRevisao;
}
function cartaoVencido(usuarioId, cartaoId){
  const proxima = proximaRevisaoCartao(revisaoDoCartao(usuarioId, cartaoId));
  return !!proxima && proxima <= hojeISO();
}
/* Mesma lógica SM-2 das questões, com a autoavaliação no lugar da confiança:
   "não lembrei" = 0, "quase" = 3, "sabia" = 5. */
function registrarRevisaoFlashcard(usuarioId, cartaoId, nota){
  if(!db.revisoesFlashcards) db.revisoesFlashcards = {};
  if(!db.revisoesFlashcards[usuarioId]) db.revisoesFlashcards[usuarioId] = {};
  const entry = db.revisoesFlashcards[usuarioId][cartaoId] || {repeticoes:0, fator:2.5, intervalo:0, vistas:0};
  // o que valia ANTES desta avaliação, para o registro de cada revisão
  const antes = { intervalo: entry.vistas ? entry.intervalo : null, ultimaData: entry.ultimaData || null };
  const q = nota==="sabia" ? 5 : nota==="quase" ? 3 : 0;
  const minimo = CONFIG.intervaloMinimoRevisao;
  if(q < 3){ entry.repeticoes = 0; entry.intervalo = minimo; }
  else{
    if(entry.repeticoes===0) entry.intervalo = minimo;
    else if(entry.repeticoes===1) entry.intervalo = minimo * 2;
    else entry.intervalo = Math.round(entry.intervalo * entry.fator);
    entry.repeticoes += 1;
  }
  entry.fator = Math.max(1.3, entry.fator + (0.1 - (5-q)*(0.08+(5-q)*0.02)));
  // "quase" nunca deixa o cartão dormir muito: é o sinal clássico de falsa segurança
  if(nota==="quase") entry.intervalo = minimo;
  entry.intervalo = Math.max(entry.intervalo, minimo);
  entry.intervalo = limitarIntervaloPelaProva(usuarioId, entry.intervalo);
  entry.proximaRevisao = somarDias(hojeISO(), entry.intervalo);
  entry.ultimaNota = nota; entry.ultimaData = hojeISO();
  entry.vistas = (entry.vistas||0) + 1;
  db.revisoesFlashcards[usuarioId][cartaoId] = entry;
  nuvemRegistrar({usuarioId, cartaoId, revisaoCartao:entry});
  registrarLogDeCartao(usuarioId, cartaoId, nota, antes, entry);
  // diário de dias com cartão revisado, que alimenta a sequência diária
  if(!db.diasCartoes) db.diasCartoes = {};
  if(!db.diasCartoes[usuarioId]) db.diasCartoes[usuarioId] = [];
  if(!db.diasCartoes[usuarioId].includes(hojeISO())) db.diasCartoes[usuarioId].push(hojeISO());
  /* Quantos cartões naquele dia. Precisa ser um contador à parte porque cada
     cartão guarda só a ÚLTIMA data em que foi visto: rever hoje um cartão de
     ontem apagaria ontem da conta. É esse número que o Histórico de Atividade
     mostra ao lado das questões do dia. */
  if(!db.cartoesPorDia) db.cartoesPorDia = {};
  if(!db.cartoesPorDia[usuarioId]) db.cartoesPorDia[usuarioId] = {};
  const feitosNoDia = (db.cartoesPorDia[usuarioId][hojeISO()] || 0) + 1;
  db.cartoesPorDia[usuarioId][hojeISO()] = feitosNoDia;
  nuvemRegistrar({usuarioId, diaCartao:hojeISO(), quantidadeCartoesDoDia:feitosNoDia});
  saveState({soEstudo:true});
}
/* Uma linha por avaliação de cartão. A revisão espaçada (revisoesFlashcards)
   guarda só o ESTADO de cada cartão — a última nota e o próximo prazo —, e
   por isso não dá para saber depois quanto o cartão foi lembrado a cada
   intervalo. Este registro só se acumula (nunca é reescrito): é o que permite
   calibrar o agendamento com a retenção real da turma. */
function registrarLogDeCartao(usuarioId, cartaoId, nota, antes, entry){
  const cartao = getFlashcard(cartaoId) || {};
  const linha = {
    id: uid("lc"), usuarioId, cartaoId, assuntoId: cartao.assuntoId || null, nota,
    intervaloAntes: antes.intervalo, intervaloDepois: entry.intervalo,
    diasDesdeUltima: antes.ultimaData ? Math.max(0, diasEntre(antes.ultimaData, hojeISO())) : null,
    vistas: entry.vistas, data: hojeISO(), em: CONFIG.hoje().toISOString(),
  };
  if(!Array.isArray(db.logCartoes)) db.logCartoes = [];
  db.logCartoes.push(linha);
  // só uma janela recente fica aqui (a nuvem guarda tudo); ver CONFIG.limiteLogCartoesLocal
  const sobra = db.logCartoes.length - CONFIG.limiteLogCartoesLocal;
  if(sobra > 0) db.logCartoes.splice(0, sobra);
  nuvemRegistrar({logCartao: linha});
}
/* Monta o baralho da sessão de revisão rápida. `filtro` aceita
   {assuntoId, especialidadeId, areaId, somenteFalsaSeguranca,
    situacao: "vencidos" | "novos" | "meus" | "livres"} */
function montarBaralhoFlashcards(usuarioId, tamanho, filtro){
  filtro = filtro || {};
  tamanho = tamanho || 20;
  const hoje = hojeISO();
  const assuntosFalsos = assuntosComFalsaSeguranca(usuarioId).map(f=>f.assuntoId);

  const combinaFiltro = (assuntoId)=>{
    if(filtro.assuntoId && assuntoId!==filtro.assuntoId) return false;
    if(filtro.especialidadeId){
      const a = getAssunto(assuntoId);
      if(!a || a.especialidadeId!==filtro.especialidadeId) return false;
    }
    if(filtro.areaId){
      const a = getAssunto(assuntoId); const e = a ? getEspecialidade(a.especialidadeId) : null;
      if(!e || e.areaId!==filtro.areaId) return false;
    }
    if(filtro.somenteFalsaSeguranca && !assuntosFalsos.includes(assuntoId)) return false;
    return true;
  };

  // 1) cartões autorais que passam pelo filtro
  let candidatos = flashcardsAtivos(usuarioId).filter(c=>combinaFiltro(c.assuntoId));
  // conjunto próprio: só os cartões que a pessoa agrupou com esse nome
  if(filtro.conjunto) candidatos = candidatos.filter(c=>c.usuarioId===usuarioId && c.conjunto===filtro.conjunto);

  // 2) cartões gerados a partir das questões mais "caras" do histórico:
  //    errou com certeza e acertou no chute são as duas pontas da má calibração
  const questoesCaras = []
    .concat(questoesErroComCerteza(usuarioId).map(x=>x.questao||x))
    .concat(questoesAcertoNoChute(usuarioId).map(x=>x.questao||x))
    .filter(q=>q && !filtro.conjunto && combinaFiltro(q.assuntoId));
  const jaIncluidas = {};
  questoesCaras.forEach(q=>{
    if(jaIncluidas[q.id]) return;
    jaIncluidas[q.id] = true;
    const c = cartaoDeQuestao(q);
    if(c) candidatos.push(c);
  });

  // situação pedida em "Monte o seu baralho"
  if(filtro.situacao){
    const revs = db.revisoesFlashcards[usuarioId] || {};
    const meus = new Set(meusFlashcards(usuarioId).map(c=>c.id));
    candidatos = candidatos.filter(c => filtro.situacao==="vencidos" ? cartaoVencido(usuarioId, c.id)
      : filtro.situacao==="novos" ? !revs[c.id]
      : filtro.situacao==="meus" ? meus.has(c.id)
      : filtro.situacao==="livres" ? meus.has(c.id) && !c.assuntoId : true);
  }
  if(!candidatos.length) return [];

  const blocoAtual = getBlocoAtual();
  const assuntosDoBloco = assuntoIdsDoBloco(blocoAtual);

  const urgencia = (c)=>{
    const rev = revisaoDoCartao(usuarioId, c.id);
    return rev ? urgenciaDeRevisao(proximaRevisaoCartao(rev), rev.intervalo) : 0;
  };
  const prioridade = (c)=>{
    const rev = revisaoDoCartao(usuarioId, c.id);
    if(rev && proximaRevisaoCartao(rev) <= hoje) return 0;                    // vencido
    if(assuntosFalsos.includes(c.assuntoId)) return 1;                 // falsa segurança
    if(c.origem==="questao") return 2;                                 // erro caro recente
    if(!rev) return assuntosDoBloco.includes(c.assuntoId) ? 3 : 4;     // novo (bloco atual primeiro)
    return 5;
  };
  return embaralhar(candidatos)
    .map(c=>({cartao:c, p:prioridade(c), u:urgencia(c)}))
    // entre os vencidos, o mais atrasado em relação ao próprio prazo vem antes
    // (o embaralhamento acima só desempata o que tem a mesma urgência)
    .sort((a,b)=>a.p-b.p || b.u-a.u)
    .slice(0, tamanho)
    .map(x=>x.cartao);
}
/* Números mostrados na tela de Revisão e no painel inicial. */
function resumoFlashcards(usuarioId){
  const ativos = flashcardsAtivos(usuarioId);
  const revs = db.revisoesFlashcards[usuarioId] || {};
  const vencidos = ativos.filter(c=>cartaoVencido(usuarioId, c.id)).length;
  const novos = ativos.filter(c=>!revs[c.id]).length;
  const falsos = new Set(assuntosComFalsaSeguranca(usuarioId).map(f=>f.assuntoId));
  const deFalsaSeguranca = ativos.filter(c=>falsos.has(c.assuntoId)).length;
  return {
    total:ativos.length, vencidos, novos, deFalsaSeguranca,
    meus: meusFlashcards(usuarioId).length,
  };
}

/* ---------- revisão periódica por ASSUNTO (visão mais "de cima") ----------
   Baseada na taxa de acerto recente (últimas 10 respostas) daquele assunto:
   quanto pior a taxa, mais cedo o assunto inteiro volta a ser sugerido. */
function proximaRevisaoAssunto(usuarioId, assuntoId){
  const respostas = db.respostas.filter(r=>r.usuarioId===usuarioId && r.assuntoId===assuntoId).sort((a,b)=>a.data.localeCompare(b.data));
  if(!respostas.length) return null;
  const ultimas = respostas.slice(-10);
  const taxa = ultimas.filter(r=>r.correta).length/ultimas.length;
  const ultimaData = respostas[respostas.length-1].data;
  const intervalo = taxa>=0.8 ? 21 : taxa>=0.6 ? 14 : taxa>=0.4 ? 7 : CONFIG.intervaloMinimoRevisao;
  return { proxima: somarDias(ultimaData, intervalo), taxa, ultimaData, intervaloAplicado:intervalo };
}
function assuntosParaRevisarHoje(usuarioId){
  const assuntosEstudados = [...new Set(db.respostas.filter(r=>r.usuarioId===usuarioId).map(r=>r.assuntoId))];
  return assuntosEstudados.map(assuntoId=>{
    const info = proximaRevisaoAssunto(usuarioId, assuntoId);
    return info ? {assuntoId, ...info, atrasoDias: diasEntre(info.proxima, hojeISO())} : null;
  }).filter(x=>x && x.proxima<=hojeISO()).sort((a,b)=>b.atrasoDias-a.atrasoDias);
}

/* ---------- montagem de sessões de estudo ---------- */
function selecionarComInterleaving(pool, quantidade, pesos){
  // agrupa por assunto, ordena cada grupo do mais fácil ao mais difícil, e
  // intercala entre os grupos (em vez de esgotar um assunto antes de ir pro
  // próximo) — isso é o princípio de "interleaving" citado na recomendação
  // científica: misturar assuntos ajuda a discriminar diagnósticos parecidos.
  // Com `pesos` (assuntoId -> peso), a ordem dos assuntos continua sorteada,
  // mas o sorteio favorece os de peso maior (o que mais cai e a pessoa erra):
  // cada grupo recebe a chave aleatório^(1/peso) e a lista vai da maior
  // chave para a menor — peso 4 tende a vir antes de peso 1, sem garantia.
  const porAssunto = {};
  pool.forEach(q=>{ (porAssunto[q.assuntoId] = porAssunto[q.assuntoId]||[]).push(q); });
  const grupos = pesos
    ? Object.values(porAssunto).map(g=>({g, chave: Math.pow(Math.random(), 1/(pesos[g[0].assuntoId]||1))})).sort((a,b)=>b.chave-a.chave).map(x=>x.g)
    : embaralhar(Object.values(porAssunto));
  grupos.forEach(lista=> lista.sort((a,b)=>calcularDificuldade(a)-calcularDificuldade(b)));
  const resultado = [];
  let i=0, tentativas=0;
  while(resultado.length<quantidade && grupos.some(g=>g.length>0) && tentativas < quantidade*20){
    const g = grupos[i % grupos.length];
    if(g.length>0) resultado.push(g.shift());
    i++; tentativas++;
  }
  return resultado;
}

/* Uma questão só aparece uma vez na mesma fila. As fatias da sessão (bloco
   atual, revisão, prévia) são sorteadas em separado, e a mesma questão podia
   cair em duas — por exemplo uma errada e já vencida de um assunto que também
   é do bloco atual. Fica a primeira, que é a de maior prioridade. */
function semQuestoesRepetidas(itens){
  const vistas = new Set();
  return itens.filter(it => { if(vistas.has(it.questaoId)) return false; vistas.add(it.questaoId); return true; });
}

function anoDaData(iso){ return parseInt((iso||"").slice(0,4)) || 0; }

/* Assuntos que o aluno já viu em ANOS ANTERIORES — seja porque o calendário
   do grupo tem blocos de anos passados, seja porque ele respondeu questões
   daquele assunto em outro ano. É esse material que sustenta a revisão nos
   primeiros blocos do ano novo, quando ainda não há bloco anterior no
   calendário corrente. */
function assuntosDeAnosAnteriores(usuarioId){
  const usuario = getUsuario(usuarioId);
  if(!usuario) return [];
  const anoAtual = CONFIG.hoje().getFullYear();
  const grupo = getGrupoDoUsuario(usuario);
  const conjunto = new Set();
  blocosDoGrupo(grupo, usuario).filter(b=>anoDaData(b.dataFim) < anoAtual).forEach(b=>assuntoIdsDoBloco(b).forEach(a=>conjunto.add(a)));
  db.respostas.filter(r=>r.usuarioId===usuarioId && anoDaData(r.data) < anoAtual).forEach(r=>{ if(r.assuntoId) conjunto.add(r.assuntoId); });
  return [...conjunto];
}

/* Mistura realmente aplicada à sessão recomendada deste aluno, já com o
   ajuste de começo de ano. Devolve também uma explicação em português para
   a tela mostrar — a plataforma nunca muda a proporção em silêncio. */
function misturaEfetiva(usuario){
  usuario = usuario || usuarioAtual();
  const base = (db.configGeral && db.configGeral.misturaBlocos) || CONFIG.misturaBlocos;
  const rampa = (db.configGeral && db.configGeral.rampaRevisaoInicio) || CONFIG.rampaRevisaoInicio;
  const grupo = getGrupoDoUsuario(usuario);
  const blocoAtual = getBlocoAtual(usuario);
  const passados = blocoAtual ? getBlocosPassados(blocoAtual, blocosDoGrupo(grupo, usuario)) : [];
  const assuntosPassados = passados.flatMap(assuntoIdsDoBloco);
  const anteriores = assuntosDeAnosAnteriores(usuario.id);
  const indice = blocoAtual ? Math.max(0, blocoAtual.ordem-1) : 0;

  const ferias = periodoDeFerias(usuario);
  if(ferias){
    const previa = ferias.proximo ? CONFIG.ferias.fracaoProximoBloco : 0;
    return {atual:0, revisaoPassados:1-previa, previaFuturos:previa, ajustada:false, temAnteriores:anteriores.length>0, indiceBloco:indice, ferias:true, explicacao:explicacaoFerias(ferias)};
  }
  // sem calendário (formado sem grupo, ou grupo só para dividir questões) não
  // há "bloco atual": a sessão é revisão e matéria ainda não vista, ver
  // montarSessaoSemCalendario
  if(!blocoAtual){
    return {atual:0, revisaoPassados:CONFIG.revisaoSemCalendario, previaFuturos:0, ajustada:false, temAnteriores:false, indiceBloco:0, semCalendario:true,
      explicacao:"Você não segue um calendário de blocos agora: a sessão mistura revisão (o que você errou e o que já venceu) com questões que você ainda não viu, começando pelos assuntos que mais caem e em que você mais erra. Para ter bloco atual, entre num grupo com calendário em Meu Grupo."};
  }
  if(anteriores.length){
    return {...base, ajustada:false, temAnteriores:true, indiceBloco:indice,
      explicacao:"A revisão está na proporção cheia desde o primeiro bloco porque há matéria de anos anteriores disponível ("+anteriores.length+" "+flexionar(anteriores.length,"assunto(s) já estudado(s)")+" antes deste ano) para alimentar a revisão espaçada."};
  }
  if(indice >= rampa.length){
    return {...base, ajustada:false, temAnteriores:false, indiceBloco:indice, explicacao:""};
  }
  let alvo = Math.min(base.revisaoPassados, rampa[indice] || 0);
  if(!assuntosPassados.length) alvo = 0;
  const sobra = Math.max(0, base.revisaoPassados - alvo);
  return {
    atual: base.atual + sobra,
    revisaoPassados: alvo,
    previaFuturos: base.previaFuturos,
    ajustada: true, temAnteriores:false, indiceBloco:indice,
    explicacao: "Começo de ano: como ainda não há matéria de anos anteriores para revisar, a carga de revisão entra devagar — "+
      rampa.map((v,i)=>Math.round(v*100)+"%").join(", ")+" nos três primeiros blocos. Neste bloco (o "+(indice+1)+"º) a revisão está em "+
      Math.round(alvo*100)+"%, e o que sobra volta para o bloco atual.",
  };
}

/* REVISÃO ESPAÇADA EM TRÊS PARTES, na ordem de prioridade: 1) as que a pessoa
   ERROU ou acertou no chute, que já provaram ser lacuna; 2) as que acertou e
   já passou o prazo (um mês ou mais); 3) só para completar, as que ela ainda
   NÃO VIU nos assuntos já estudados — revisão é recuperar o que já foi visto,
   então a questão inédita nunca passa na frente de uma vencida.
   `assuntos`, se vier, restringe as três a esses assuntos. */
function partesDaRevisaoEspacada(usuarioId, assuntos){
  const usuario = getUsuario(usuarioId);
  const dosAssuntos = new Set(assuntos || assuntosParaRevisao(usuario));
  const vencidas = questoesRevisaoEspacadaVencidas(usuarioId).filter(v => !assuntos || dosAssuntos.has(v.questao.assuntoId));
  return {
    novas: questoesParaEstudo(usuarioId).filter(q => dosAssuntos.has(q.assuntoId) && !respondidaNoAnoLetivo(usuarioId, q.id)),
    erros: vencidas.filter(v => v.motivo === "erro"),
    decaimentos: vencidas.filter(v => v.motivo === "decaimento"),
  };
}

/* ---------- registrar uma resposta (retrieval practice) ---------- */
/* De onde a questão veio, em código (para analisar depois se o algoritmo
   funciona: a revisão espaçada de fato recupera mais do que a prévia?). Fica
   em cada item da fila (`origem`); item montado à mão cai em "lista". */
const ORIGENS_DE_QUESTAO = {
  bloco_atual: "bloco atual", revisao_nova: "revisão: assunto anterior ainda não visto",
  revisao_erro: "revisão espaçada: erro ou chute anterior", revisao_decaimento: "revisão espaçada: acerto antigo",
  previa: "prévia do próximo bloco", extra_prova: "extra do cronograma do 6º ano: prova de residência", nao_vista: "questão ainda não vista (sem calendário)", complemento: "complemento da sessão",
  erros: "refazer erros", trilha: "trilha de estudos por erro", revisao_sugerida: "revisão sugerida: assunto que esfriou", tema_da_semana: "conjunto do tema da semana (cronograma)", lista: "lista montada pela pessoa", simulado: "simulado",
};
function origemDoItem(sessao, item){
  if(item && item.origem) return item.origem;
  return sessao && sessao.tipo === "simulado" ? "simulado" : "lista";
}
/* Na dissertativa não há alternativa: `dissertativa` traz o texto que a pessoa
   escreveu (`texto`) e a autoavaliação dela (`correta`).
   `quando` ({data, respondidaEm}) existe para o simulado: ele só grava as respostas
   ao ser finalizado, e uma prova começada num dia e fechada em outro não pode
   despejar tudo no dia de fechar (meta, sequência e gráficos são por dia). */
function registrarResposta(usuarioId, questaoId, alternativaEscolhida, confianca, tempoSeg, origem, dissertativa, quando){
  const q = getQuestao(questaoId);
  const aberta = ehDissertativa(q);
  /* Anulada/desatualizada mostrada na prova na íntegra: nada é gravado. A
     resposta volta só para a sessão poder mostrar a explicação. */
  if(foraDaNota(q)) return { id:uid("r"), usuarioId, questaoId, alternativaEscolhida, correta:false, confianca, foraDaNota:true, data:hojeISO() };
  const correta = aberta ? !!(dissertativa && dissertativa.correta) : alternativaEscolhida === q.gabarito;
  /* Quantas vezes esta pessoa já respondeu esta questão e há quantos dias foi
     a última: a conta é feita direto na lista (o índice por questão só se
     renova no saveState). Com a hora exata (respondidaEm), dá para estudar
     em que horário e depois de qual intervalo a pessoa acerta mais. */
  const dia = (quando && quando.data) || hojeISO();
  const anteriores = db.respostas.filter(r=>r.usuarioId===usuarioId && r.questaoId===questaoId);
  const ultimaData = anteriores.reduce((m, r)=> r.data && r.data > m ? r.data : m, "");
  const resposta = {
    id:uid("r"), usuarioId, questaoId,
    areaId:q.areaId, especialidadeId:q.especialidadeId, assuntoId:q.assuntoId,
    alternativaEscolhida: aberta ? null : alternativaEscolhida, correta, confianca, data:dia,
    tempoSeg: (tempoSeg && tempoSeg>0 && tempoSeg<3600) ? Math.round(tempoSeg) : null,
    sessaoId: state.sessaoAtual ? state.sessaoAtual.id : null,
    origem: origem && ORIGENS_DE_QUESTAO[origem] ? origem : "lista",
    tentativa: anteriores.length + 1,
    diasDesdeUltima: ultimaData ? Math.max(0, diasEntre(ultimaData, dia)) : null,
    respondidaEm: (quando && quando.respondidaEm) || CONFIG.hoje().toISOString(),
  };
  if(aberta) resposta.textoResposta = String((dissertativa && dissertativa.texto) || "").slice(0, 8000);
  db.respostas.push(resposta);
  nuvemRegistrar({resposta});          // entra na fila de envio para a nuvem
  q.estatisticas.respostas += 1;
  if(correta) q.estatisticas.acertos += 1;
  if(!aberta) q.estatisticas.distribuicaoAlternativas[alternativaEscolhida] = (q.estatisticas.distribuicaoAlternativas[alternativaEscolhida]||0)+1;
  // Estatística de qualidade da questão: qual alternativa o aluno já tinha
  // RISCADO (eliminado) quando ele acabou errando. Um distrator eliminado
  // com frequência por quem erra é inofensivo (todo mundo já sabia que era
  // errado); a informação valiosa é quando o gabarito aparece aqui — sinal
  // de que a resposta certa está disfarçada de errada para o aluno.
  if(!correta && !aberta){
    if(!q.estatisticas.eliminacoesAoErrar) q.estatisticas.eliminacoesAoErrar = {};
    eliminadasDaQuestao(questaoId).forEach(altId=>{
      q.estatisticas.eliminacoesAoErrar[altId] = (q.estatisticas.eliminacoesAoErrar[altId]||0)+1;
    });
  }
  registrarRevisao(usuarioId, questaoId, correta, confianca);
  saveState({soEstudo:true});   // só o estudo mudou: os caches do conteúdo continuam valendo
  return resposta;
}
