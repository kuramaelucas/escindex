/* codigo/02-persistencia.js — apelidos SEED_* do conteúdo de dados/, conferência dos arquivos de conteúdo, loadState/saveState, migrações, compactação sobre a semente e rede de segurança do banco (seção 2).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ---------------------------- SEED_TAXONOMIA ------------------------------
   As 5 grandes áreas cobradas em provas de residência médica no Brasil, cada
   uma com especialidades e, dentro delas, assuntos específicos. A árvore em
   si mora em dados/taxonomia.js; aqui fica só o apelido que o resto do
   código usa. Para acrescentar um assunto, o caminho normal é a tela
   Conteúdo > Especialidades e Assuntos — mexer no arquivo só é preciso para
   mudanças grandes.
   O objeto vazio do fim é a rede de proteção: sem o arquivo, a plataforma
   abre e avisa (avisarSeFaltarConteudo) em vez de quebrar na primeira tela. */
const SEED_TAXONOMIA = (window.EscDados && window.EscDados.taxonomia) || { areas:[], especialidades:[], assuntos:[] };
// assuntos que a equipe fundiu em outro: { "id-que-sumiu": "id-que-ficou" }
// (vem de `fusoes` em dados/taxonomia.js; ver aplicarFusoesDeAssuntos)
const SEED_FUSOES_DE_ASSUNTOS = SEED_TAXONOMIA.fusoes || {};

/* ---------------------------- SEED_BLOCOS --------------------------------
   O calendário de blocos de estudo. Cada bloco tem uma janela de datas e as
   especialidades trabalhadas naquele período. O "bloco atual" é detectado
   automaticamente pela data de hoje (mas o Admin pode fixar manualmente em
   Admin > Blocos).

   COMO O RODÍZIO FUNCIONA (leia antes de mexer)
   --------------------------------------------------------------------------
   A sequência de blocos pertence ao ANO DA FACULDADE, não ao grupo. Todas as
   turmas do mesmo ano passam pelos mesmos blocos, na mesma ordem — o que muda
   entre elas é ONDE CADA UMA COMEÇA. É assim que funciona o rodízio de
   verdade: enquanto a turma A está em Obstetrícia, a turma B está em
   Pediatria, e daqui a um bloco elas trocam.

   Por isso um grupo guarda só duas coisas: de que ano ele é e qual o seu
   DESLOCAMENTO (quantos blocos à frente ele começa). As janelas de data são
   sempre as mesmas — o que gira é o conteúdo dentro delas.

   O DESLOCAMENTO TEM NOME. Ninguém sabe de cor o próprio deslocamento; todo
   mundo sabe que está "no grupo B". A ponte entre as duas coisas é o campo
   `grupoRodizio` do bloco: a letra escrita no bloco de índice i da sequência
   é a da turma que COMEÇA ali — a de deslocamento i. É um dado editável, e
   não uma conta a partir do índice, porque no calendário real do 3º ano as
   letras não seguem a ordem alfabética (A, D, C, B). Sem letra preenchida,
   vale a ordem alfabética. Ver opcoesRodizio() e rotuloRodizio().

   Anos diferentes têm sequências diferentes, porque a matéria é outra: o 3º
   ano está começando a clínica e o 6º está no internato. "Formado(a)" não
   tem sequência: quem já se formou não cursa calendário de faculdade nenhum
   (CONFIG.anosSemCalendario). Ele continua entrando em turmas e acompanha o
   calendário do ano delas — ver anoDeReferencia().

   As datas, os nomes e as letras do rodízio moram em dados/calendario.js —
   a regra do rodízio, que é sistema, fica aqui. SEED_BLOCOS é o calendário
   de referência e SEED_SEQUENCIAS_ANO é a sequência de cada ano. */
const SEED_BLOCOS = (window.EscDados && window.EscDados.blocos) || [];
// um bloco junta quantas especialidades quiser (especialidadeIds), em
// dados/calendario.js ou pela tela Admin > Blocos de Estudo

/* ---------------------------- SEED_SEQUENCIAS_ANO ------------------------
   Uma sequência de blocos por ano da faculdade. A do 6º ano é o internato
   completo (SEED_BLOCOS, acima); os outros anos têm menos blocos e mais
   tempo em cada um, que é como a matéria costuma ser distribuída antes do
   internato. A do 3º ano é o calendário real da faculdade, com quatro blocos
   girando entre os grupos A, B, C e D.

   Cada ano pode ter quantos blocos quiser: o rodízio entre as turmas funciona
   com qualquer quantidade, porque ele só gira a lista contra as mesmas
   janelas de data.

   As datas são de um ano letivo específico. Na virada do ano, quem usa a
   plataforma não reescreve este arquivo: Admin > Blocos de Estudo > "Virada
   de ano letivo" pede só a data em que o primeiro bloco começa e desloca a
   sequência inteira, preservando a duração de cada bloco e os intervalos
   entre eles (ver aplicarViradaDeAno). */
const SEED_SEQUENCIAS_ANO = (window.EscDados && window.EscDados.sequenciasAno) || {};

/* ---------------------------- SEED_USUARIOS -------------------------------
   Quatro contas prontas, uma por papel, para testar como cada um enxerga as
   telas: uma de administrador (máster), professor, residente e aluno. Use
   estes logins na tela de entrada; o atalho "ver como...", que entra sem
   senha, existe só para o de ALUNO — os outros três papéis mexem em conteúdo
   e em cadastros de gente de verdade e não podem ficar abertos a quem abrir
   o endereço.
   As contas moram em dados/demonstracao.js, junto do resto do que existe só
   para a tela não nascer vazia — é o arquivo para esvaziar quando a turma
   real entrar.
   ATENÇÃO: login/senha ali são só para a demonstração local, e ficam à vista
   de quem abrir o arquivo. Conta de verdade é a da nuvem (seção 2-C), com a
   senha guardada no servidor. */
const SEED_USUARIOS = (window.EscDados && window.EscDados.usuarios) || [];
/* ---------------------------- SEED_QUESTOES -------------------------------
   As questões vêm dos arquivos da pasta dados/ (lista e ordem de carga em
   dados/manifesto.js); SEED_QUESTOES é só o apelido da lista
   já montada. Para acrescentar: a tela Importar Questões (ou a Central de
   Provas) ou um arquivo novo em dados/ — molde e passo a passo em
   dados/LEIA-ME.md.

   POLÍTICA DE CONTEÚDO (valer para qualquer questão nova): de prova PÚBLICA,
   enunciado, alternativas e gabarito oficial são domínio público e se
   transcrevem inteiros. A EXPLICAÇÃO é sempre da equipe, escrita a partir de
   fontes primárias (diretriz, PCDT, artigo) — nunca copiada, resumida ou
   parafraseada de cursinho ou site de questões. Questão real: `real: true`,
   banca, ano e numeroNaProva; autoral de demonstração: `real: false`. */
const SEED_QUESTOES = (window.EscDados && window.EscDados.questoes) || [];
const SEED_TRILHA_FORMADOS = (window.EscDados && window.EscDados.trilhaFormados) || null;   // fila de assuntos do cronograma de Formado(a) (ver 05e)
const SEED_PROVAS_INATIVAS = (window.EscDados && window.EscDados.provasInativas) || [];   // provas que já chegam inativas (ver provaInativa, 05a)

/* ---------------------------- SEED_LIVRO_OURO -----------------------------
   O "Livro de Ouro" registra quem sustenta e quem ajuda a construir a
   plataforma: doações (financeiras ou materiais) e colaborações (questões,
   revisões, dúvidas respondidas, organização). Os registros de exemplo estão
   em dados/demonstracao.js — apague-os de lá e cadastre os reais pela própria
   tela (Livro de Ouro > Registrar agradecimento), com um administrador de
   nível máster ou coordenação. */
const SEED_LIVRO_OURO = (window.EscDados && window.EscDados.livroOuro) || [];

/* ---------------------------- SEED_COMENTARIOS -----------------------------
   Exemplos de dúvidas/comentários em questões, em dados/demonstracao.js. Os
   com respostaOficial=true simulam uma resposta de residente/professor (a
   "fila de dúvidas" do papel Residente mostra os que ainda não têm resposta
   oficial). */
const SEED_COMENTARIOS = (window.EscDados && window.EscDados.comentarios) || [];

/* ---------------------------- SEED_FLASHCARDS ------------------------------
   Cartões de conceito: frente = pergunta curta, verso = resposta direta.
   Servem para a REVISÃO RÁPIDA — o aluno não escolhe alternativa, ele tenta
   lembrar, vira o cartão e diz honestamente se sabia. É o formato certo para
   o que a plataforma chama de "falsa segurança": assunto que a pessoa jura
   que sabe e erra na prova. Um cartão leva segundos; uma questão leva
   minutos. Por isso os dois convivem: flashcard para fixar o conceito,
   questão para treinar o raciocínio clínico em cima dele.

   Além destes, a plataforma GERA cartões automaticamente a partir das
   questões já respondidas (frente = enunciado, verso = gabarito comentado),
   priorizando as que o aluno errou com certeza ou acertou no chute.

   Os cartões da equipe (todos autorais) vêm de dados/flashcards-*.js;
   SEED_FLASHCARDS é o apelido da lista. Os cartões PESSOAIS não ficam em
   arquivo: nascem no uso e vivem com a conta de quem os escreveu. */
const SEED_FLASHCARDS = (window.EscDados && window.EscDados.flashcards) || [];

/* ------------------- CONFERÊNCIA DOS ARQUIVOS DE CONTEÚDO -----------------
   Se a pasta "dados/" não vier junto — alguém salvou só o index.html, ou o
   site foi publicado sem ela —, a plataforma abriria vazia, sem explicação,
   e pareceria quebrada. Em vez disso ela mostra uma tarja no alto da tela
   dizendo o que falta e como resolver. Quem já usava não perde nada: as
   respostas, os cartões e as questões dele continuam salvos no navegador,
   e é por isso que o aviso não impede o uso — só avisa. */
function resumoArquivosDeConteudo(){
  const d = window.EscDados || {};
  const t = d.taxonomia || {};
  return {
    arquivos: d.arquivos || [],
    taxonomia: (t.assuntos || []).length,
    blocos: (d.blocos || []).length,
    questoes: (d.questoes || []).length,
    flashcards: (d.flashcards || []).length,
    simulados: (d.simulados || []).length,
    usuarios: (d.usuarios || []).length,
  };
}
/* A tarja diz QUAL arquivo faltou, não só que algo faltou: com sete arquivos
   na pasta, "não carregou" sozinho não diz onde procurar. A taxonomia vem
   primeiro na lista de propósito — sem ela nada se classifica, e é a falta
   que mais estraga a tela. */
function avisarSeFaltarConteudo(){
  const r = resumoArquivosDeConteudo();
  const faltando = [];
  if(!r.taxonomia)  faltando.push("a taxonomia (<code>dados/taxonomia.js</code>)");
  if(!r.blocos)     faltando.push("o calendário de blocos (<code>dados/calendario.js</code>)");
  if(!r.questoes)   faltando.push("as questões (<code>dados/banco-didatico.js</code> e as provas)");
  if(!r.flashcards) faltando.push("os flashcards (<code>dados/flashcards-equipe.js</code>)");
  if(!faltando.length) return;                      // veio tudo: nada a avisar
  const tudo = r.arquivos.length === 0;
  const tarja = document.createElement("div");
  tarja.className = "aviso-dados";
  tarja.innerHTML = tudo
    ? `<strong>A pasta <code>dados/</code> não foi carregada.</strong>
       Todo o conteúdo da plataforma — taxonomia, calendário, questões, flashcards e
       simulados — mora nela, que precisa estar ao lado do arquivo index.html e ser
       publicada junto com ele, quando o site está no ar. A plataforma continua
       funcionando com o que já estiver salvo neste navegador, mas nada de novo entra
       enquanto a pasta não voltar.`
    : `<strong>Falta parte do conteúdo:</strong> não ${faltando.length===1?"carregou":"carregaram"}
       ${faltando.join(", ")}. Confira se ${faltando.length===1?"o arquivo está":"os arquivos estão"}
       na pasta <code>dados/</code> e se não há erro de digitação dentro ${faltando.length===1?"dele":"deles"}
       — um arquivo com erro de JavaScript deixa de carregar inteiro.
       Configurações &gt; Arquivos de conteúdo mostra o que entrou.`;
  document.body.insertBefore(tarja, document.body.firstChild);
}
/* ==========================================================================
   2. PERSISTÊNCIA DE DADOS (localStorage)
   ==========================================================================
   Tudo que os usuários fazem de verdade (respostas, cadastros, favoritos,
   comentários novos etc.) fica salvo no navegador, em localStorage, sob a
   chave "medbloco_db". Isso significa que os dados são LOCAIS a este
   navegador/computador — é o suficiente para testar e validar a plataforma
   sozinho ou em demonstrações, mas para uso real com vários alunos e
   professores em aparelhos diferentes, esses dados precisam morar num
   banco de dados de verdade (ver observações no resumo enviado no chat). */
const CHAVE_STORAGE = "medbloco_db_v1";
/* Onde fica a cópia do banco salvo tal como estava, guardada antes de
   qualquer caminho que possa substituí-lo (ver guardarCopiaDeResgate). */
const CHAVE_RESGATE = "medbloco_db_v1_resgate";

function copiaProfunda(obj){ return JSON.parse(JSON.stringify(obj)); }

function dbPadrao(){
  const grupoOficialId = "grupo-oficial";
  return {
    taxonomia: copiaProfunda(SEED_TAXONOMIA),
    // sequência de blocos por ano da faculdade (ver SEED_SEQUENCIAS_ANO)
    sequenciasAno: copiaProfunda(SEED_SEQUENCIAS_ANO),
    grupos: [
      // o grupo oficial não tem ano fixo: atende todos, e cada aluno vê a
      // sequência do ano dele. Turmas criadas por alunos fixam um ano.
      { id: grupoOficialId, nome: "Calendário Oficial da Coordenação", criadoPor: "u-admin", oficial: true, publico: true, criadoEm: "2026-01-05", anoFaculdade: null, deslocamento: 0, blocoAtualIdManual: null },
    ],
    grupoOficialId,
    usuarios: copiaProfunda(SEED_USUARIOS),
    questoes: SEED_QUESTOES.map(copiaDaSemente),
    comentarios: copiaProfunda(SEED_COMENTARIOS),
    flashcards: copiaProfunda(SEED_FLASHCARDS),   // cartões de conceito (frente/verso)
    revisoesFlashcards: {},  // revisoesFlashcards[usuarioId][cartaoId] = {repeticoes,fator,intervalo,proximaRevisao}
    logCartoes: [],      // uma linha por cartão avaliado: {id, usuarioId, cartaoId, assuntoId, nota, intervaloAntes, intervaloDepois, diasDesdeUltima, vistas, data, em} — só as mais recentes (CONFIG.limiteLogCartoesLocal); o histórico inteiro mora na nuvem
    diasCartoes: {},     // diasCartoes[usuarioId] = [AAAA-MM-DD] — os dias em que houve cartão (sustenta a sequência)
    cartoesPorDia: {},   // cartoesPorDia[usuarioId][AAAA-MM-DD] = quantos cartões naquele dia
    livroOuro: copiaProfunda(SEED_LIVRO_OURO), // doações e agradecimentos
    respostas: [],       // log de respostas dos usuários (retrieval practice)
    favoritos: [],        // {usuarioId, questaoId, data, nota} — nota é a anotação pessoal da questão salva
    favoritosCartoes: [], // {usuarioId, cartaoId, data} — os flashcards salvos, do mesmo jeito
    questoesOcultas: [],  // {usuarioId, questaoId, data} — "não mostrar mais esta questão para mim"
    destaques: [],        // {id, usuarioId, alvo, inicio, fim, trecho, data} — trechos marcados pela pessoa (seção 11-B)
    revisoes: {},          // revisoes[usuarioId][questaoId] = {repeticoes,fator,intervalo,proximaRevisao,ultimaConfianca}
    simulados: copiaProfunda(SEED_SIMULADOS), // provas antigas / simulados criados por professores
    resultadosSimulados: [],
    simuladosLiberados: [], // {usuarioId, simuladoId, data} — a pessoa trouxe as questões deste simulado para o estudo geral
    provasInativas: [],     // {chave, rotulo, inativa, data, por} — provas tiradas do banco pelo administrador, sem apagar nada; sincroniza (ver provaInativa, 05a)
    sessoes: [],            // histórico de conjuntos de questões concluídos (feedback questão a questão)
    sessoesEmAndamento: {}, // sessoesEmAndamento[usuarioId] = fila de questões não terminada, para retomar depois
    simuladosEmAndamento: {}, // simuladosEmAndamento[usuarioId][chave] = simulado não terminado (ver salvarSimuladoEmAndamento, 09b)
    feedbacks: [],          // comentários, sugestões e reclamações gerais sobre a plataforma
    avisos: [],             // recados da coordenação aos usuários (seção 24-D): {id, titulo, texto, rota, papeis, anos, data, expiraEm, autorNome, removido}
    subgrupos: [],          // grupos de estudo dentro de uma turma, para dividir questões (seção 18-C): {id, grupoId, nome, criadoPor, membros, questaoIds, divisao}
    cargasProvas: [],       // provas sendo transcritas em lotes (ver Central de Provas)
    configGeral: {
      metaMinimaQuestoesDia: CONFIG.metaMinimaQuestoesDia,
      metaRecomendadaQuestoesDia: CONFIG.metaRecomendadaQuestoesDia,
      metaCartoesDia: CONFIG.metaCartoesDia,
      misturaBlocos: {...CONFIG.misturaBlocos},
      rampaRevisaoInicio: [...CONFIG.rampaRevisaoInicio],
    },
    // nuvem (seção 2-C): a fila do que ainda não subiu e até onde já baixamos
    filaNuvem: [],
    nuvem: { contaId:null, ultimaSyncEm:null, marcas:{}, recusados:[], calendarioPendente:[] },
    versao: 2,
  };
}

/* ---------------------------- rede de segurança do banco -----------------
   CADASTRO NÃO SE PERDE. Tudo o que a turma faz — cadastros, respostas,
   favoritos, questões enviadas — vive neste banco, e o resto (questões,
   cartões, calendário) o código sabe recriar sozinho a partir da pasta
   "dados/". Essas duas coisas têm valor MUITO diferente: recriar o conteúdo
   custa um F5, recriar os cadastros da turma é impossível.

   Por isso nada aqui volta ao "ponto de partida" por causa de um defeito.
   Diante de um banco salvo estranho, a regra é sempre consertar o que está
   quebrado e ficar com o resto — nunca trocar o banco inteiro por um novo.

   `garantirEstruturaDb()` é esse conserto: percorre as coleções que o código
   espera e devolve ao tipo certo (lista, objeto, texto) só as que estiverem
   erradas. Uma coleção de conteúdo estragada volta vazia e é repovoada por
   sincronizarConteudoNovo(); uma de gente é preservada item a item, jogando
   fora só o que não é um registro com id. */
function garantirEstruturaDb(alvo){
  const reparos = [];
  const lista = (chave, padrao) => {
    if(Array.isArray(alvo[chave])) return;
    reparos.push(chave);
    alvo[chave] = padrao === undefined ? [] : copiaProfunda(padrao);
  };
  const objeto = (chave) => {
    if(alvo[chave] && typeof alvo[chave] === "object" && !Array.isArray(alvo[chave])) return;
    reparos.push(chave);
    alvo[chave] = {};
  };
  // o que a turma produziu: preservado sempre que for uma lista
  lista("usuarios"); lista("respostas"); lista("favoritos"); lista("favoritosCartoes"); lista("questoesOcultas"); lista("destaques"); lista("sessoes");
  lista("resultadosSimulados"); lista("simuladosLiberados"); lista("provasInativas"); lista("feedbacks"); lista("comentarios"); lista("avisos");
  lista("cargasProvas"); lista("filaNuvem"); lista("logCartoes"); lista("grupos"); lista("subgrupos");
  // conteúdo: se vier estragado, volta vazio e é repovoado pela pasta "dados/"
  lista("questoes"); lista("flashcards"); lista("simulados"); lista("livroOuro");
  objeto("revisoes"); objeto("revisoesFlashcards"); objeto("diasCartoes"); objeto("cartoesPorDia");
  objeto("sessoesEmAndamento"); objeto("simuladosEmAndamento"); objeto("sequenciasAno"); objeto("configGeral");
  if(!alvo.taxonomia || typeof alvo.taxonomia !== "object"){ reparos.push("taxonomia"); alvo.taxonomia = {areas:[],especialidades:[],assuntos:[]}; }
  ["areas","especialidades","assuntos"].forEach(k=>{
    if(!Array.isArray(alvo.taxonomia[k])){ reparos.push("taxonomia."+k); alvo.taxonomia[k] = []; }
  });
  // um "usuário" sem id não é cadastro de ninguém e quebraria todas as telas
  const antes = alvo.usuarios.length;
  alvo.usuarios = alvo.usuarios.filter(u => u && typeof u === "object" && u.id);
  if(alvo.usuarios.length !== antes) reparos.push("usuarios (" + (antes - alvo.usuarios.length) + " sem id)");
  // uma entrada nula no meio das turmas derrubava as migrações, que
  // desreferenciam cada grupo
  const gruposAntes = alvo.grupos.length;
  alvo.grupos = alvo.grupos.filter(g => g && typeof g === "object" && g.id);
  if(alvo.grupos.length !== gruposAntes) reparos.push("grupos (" + (gruposAntes - alvo.grupos.length)+" "+flexionar((gruposAntes - alvo.grupos.length), "inválido(s)")+")");
  // o grupo oficial é o calendário de quem não escolheu turma: sem ele, toda
  // tela de aluno fica sem bloco atual
  if(!alvo.grupoOficialId) alvo.grupoOficialId = "grupo-oficial";
  if(!alvo.grupos.some(g => g && g.id === alvo.grupoOficialId)){
    reparos.push("grupo oficial");
    alvo.grupos.push({ id: alvo.grupoOficialId, nome:"Calendário Oficial da Coordenação", criadoPor:"u-admin", oficial:true, publico:true, criadoEm: hojeISO(), anoFaculdade:null, deslocamento:0, blocoAtualIdManual:null });
  }
  if(!alvo.nuvem || typeof alvo.nuvem !== "object") alvo.nuvem = { contaId:null, ultimaSyncEm:null, marcas:{}, recusados:[], calendarioPendente:[] };
  if(!alvo.nuvem.marcas || typeof alvo.nuvem.marcas !== "object") alvo.nuvem.marcas = {};
  if(!Array.isArray(alvo.nuvem.recusados)) alvo.nuvem.recusados = [];
  if(!Array.isArray(alvo.nuvem.calendarioPendente)) alvo.nuvem.calendarioPendente = [];
  if(!Array.isArray(alvo.nuvem.globaisPendentes)) alvo.nuvem.globaisPendentes = [];
  if(!alvo.formatacaoAprovada || typeof alvo.formatacaoAprovada !== "object" || Array.isArray(alvo.formatacaoAprovada)) alvo.formatacaoAprovada = {};
  /* Os parâmetros do algoritmo têm valor padrão no CONFIG, então um campo
     torto aqui não precisa quebrar tela nenhuma — e quebrava: um
     `misturaBlocos` nulo derrubava Configurações Gerais inteira, e daí a
     coordenação não conseguia nem chegar ao botão de backup. */
  const cg = alvo.configGeral;
  const numero = (chave, padrao) => { if(typeof cg[chave] !== "number" || !isFinite(cg[chave])){ reparos.push("configGeral."+chave); cg[chave] = padrao; } };
  numero("metaMinimaQuestoesDia", CONFIG.metaMinimaQuestoesDia);
  numero("metaRecomendadaQuestoesDia", CONFIG.metaRecomendadaQuestoesDia);
  numero("metaCartoesDia", CONFIG.metaCartoesDia);
  if(!cg.misturaBlocos || typeof cg.misturaBlocos !== "object"){ reparos.push("configGeral.misturaBlocos"); cg.misturaBlocos = {...CONFIG.misturaBlocos}; }
  ["atual","revisaoPassados","previaFuturos"].forEach(k=>{
    if(typeof cg.misturaBlocos[k] !== "number") cg.misturaBlocos[k] = CONFIG.misturaBlocos[k];
  });
  if(!cg.pesosDificuldade || typeof cg.pesosDificuldade !== "object"){ reparos.push("configGeral.pesosDificuldade"); cg.pesosDificuldade = {...CONFIG.pesosDificuldade}; }
  ["taxaAcerto","especificidade","prevalencia"].forEach(k=>{
    if(typeof cg.pesosDificuldade[k] !== "number") cg.pesosDificuldade[k] = CONFIG.pesosDificuldade[k];
  });
  if(!Array.isArray(cg.rampaRevisaoInicio) || cg.rampaRevisaoInicio.length < 3){ reparos.push("configGeral.rampaRevisaoInicio"); cg.rampaRevisaoInicio = [...CONFIG.rampaRevisaoInicio]; }
  return reparos;
}

/* Guarda o banco salvo como estava, sob outra chave, antes de qualquer
   caminho que possa substituí-lo. É a última rede: mesmo que tudo o mais
   falhe, o texto original continua no navegador e dá para recuperar. */
function guardarCopiaDeResgate(bruto){
  if(!bruto) return;
  try{ localStorage.setItem(CHAVE_RESGATE, bruto); }
  catch(e){ /* sem espaço para a cópia: o banco em si continua intacto */ }
}

/* As sequências de exemplo com que cada ano nasceu, antes de o calendário
   real da faculdade chegar: quantos blocos tinham e o formato dos ids. É o
   que permite reconhecer "isto ainda é o exemplo" sem confundir com um ano
   que a coordenação editou — qualquer id diferente, ou outro número de
   blocos, e a sequência é tratada como trabalho de alguém.
     3º ano: b3-1 … b3-4 (virou o quadro de quatro turmas)
     4º ano: b4-1 … b4-5 (virou o quadro de dez turmas, A a J)
     5º ano: b5-1 … b5-4 (virou o quadro de doze estágios)
     6º ano: bloco-1 … bloco-8 (virou o cronograma do Grupo E, em cinco
             períodos com subdivisões) e, depois, esse mesmo cronograma de
             2026 (b6-pediatria … b6-emergencias), superado pelo quadro de
             2027 com dez grupos — só o Grupo E estava transcrito nele, então
             mantê-lo deixava os outros nove grupos sem calendário.
   Um ano pode ter mais de uma sequência superada: a entrada vira lista. */
const SEQUENCIAS_DE_EXEMPLO = {
  "3º ano": { blocos: 4, id: /^b3-[1-4]$/ },
  "4º ano": { blocos: 5, id: /^b4-[1-5]$/ },
  "5º ano": { blocos: 4, id: /^b5-[1-4]$/ },
  "6º ano": [
    { blocos: 8, id: /^bloco-[1-8]$/ },
    { blocos: 5, id: /^b6-(pediatria|obstetricia|geriatria-emerg-clinicas|anestesio-emerg-cirurgicas|emergencias)$/ },
  ],
};
function ehSequenciaDeExemplo(ano, seq){
  const modelos = [].concat(SEQUENCIAS_DE_EXEMPLO[ano] || []);
  return Array.isArray(seq) && modelos.some(ex => seq.length === ex.blocos && seq.every(b => ex.id.test((b && b.id) || "")));
}
/* Troca a sequência de exemplo de um ano pela real, se for o caso. Roda ao
   abrir a página e também depois de a nuvem descer o calendário: se alguém
   da coordenação salvou o exemplo lá antes desta versão, ele desceria de
   novo por cima do real. Turma com bloco fixado à mão num bloco de exemplo
   volta para a detecção por data — aquele id deixou de existir. Devolve se
   trocou. */
function trocarSequenciaDeExemplo(ano){
  if(!db.sequenciasAno || !SEED_SEQUENCIAS_ANO[ano]) return false;
  const atual = db.sequenciasAno[ano];
  if(!ehSequenciaDeExemplo(ano, atual)) return false;
  const idsAntigos = new Set(atual.map(b => b.id));
  db.sequenciasAno[ano] = copiaProfunda(SEED_SEQUENCIAS_ANO[ano]);
  (db.grupos || []).forEach(g => { if(g.blocoAtualIdManual && idsAntigos.has(g.blocoAtualIdManual)) g.blocoAtualIdManual = null; });
  return true;
}

function loadState(){
  let bruto = null;
  try{
    bruto = localStorage.getItem(CHAVE_STORAGE);
    if(!bruto){ db = dbPadrao(); saveState({ imediato:true }); return; }
    const parsed = JSON.parse(bruto);
    /* Antes, um banco sem `usuarios` ou sem `questoes` era trocado pelo banco
       de demonstração. Mas "sem questões" é um banco que perdeu CONTEÚDO — o
       código repõe isso da pasta "dados/" — e trocá-lo levava junto os
       cadastros, que ninguém repõe. Agora só o que não dá para ler como
       objeto recomeça do zero, e mesmo assim com cópia de resgate. */
    if(!parsed || typeof parsed !== "object" || Array.isArray(parsed)){
      guardarCopiaDeResgate(bruto);
      db = dbPadrao(); saveState({ imediato:true }); return;
    }
    db = parsed;
    garantirEstruturaDb(db);
    // o banco salvo guarda o conteúdo-semente só como diferença (ver
    // compactarParaArmazenar); aqui cada item volta a ser inteiro
    expandirDoArmazenamento(db);
    // migração leve: versões antigas (v1) tinham um único calendário global em
    // db.blocos. Se encontrarmos isso sem a coleção de grupos, embrulhamos
    // automaticamente num "grupo oficial" pra não perder o que já existia.
    if(!db.grupos && db.blocos){
      const grupoOficialId = "grupo-oficial";
      db.grupos = [{ id:grupoOficialId, nome:"Calendário Oficial da Coordenação", criadoPor:"u-admin", oficial:true, publico:true, criadoEm:hojeISO(), blocos: db.blocos, blocoAtualIdManual: db.blocoAtualIdManual||null }];
      db.grupoOficialId = grupoOficialId;
      delete db.blocos; delete db.blocoAtualIdManual;
      db.versao = 2;
      saveState({ imediato:true });
    }
    // preenche campos novos que dados salvos mais antigos podem não ter,
    // sem precisar reiniciar tudo
    if(!db.feedbacks) db.feedbacks = [];
    if(!db.avisos) db.avisos = [];
    if(!db.subgrupos) db.subgrupos = [];
    if(!db.sessoes) db.sessoes = [];
    // Central de Provas entrou depois: quem já usava começa sem prova nenhuma
    // em andamento (as questões que já importou continuam no banco, intactas)
    if(!db.cargasProvas) db.cargasProvas = [];
    // sessão retomável entrou depois: quem já usava começa sem nenhuma guardada
    if(!db.sessoesEmAndamento) db.sessoesEmAndamento = {};
    // simulado retomável entrou depois: quem já usava começa sem nenhum guardado
    if(!db.simuladosEmAndamento) db.simuladosEmAndamento = {};
    /* Blocos deixaram de pertencer ao grupo e passaram a pertencer ao ANO da
       faculdade, com cada turma entrando na sequência por um bloco diferente.
       A migração não joga calendário nenhum fora: o calendário que cada grupo
       tinha vira a sequência do ano dele, se aquele ano ainda não tiver uma.
       Grupos que só copiavam o oficial (o caso normal) simplesmente passam a
       apontar para a sequência do ano, com deslocamento zero. */
    if(!db.sequenciasAno){
      db.sequenciasAno = copiaProfunda(SEED_SEQUENCIAS_ANO);
      const oficial = (db.grupos||[]).find(g=>g.oficial);
      // o calendário oficial salvo (se estiver customizado) continua valendo
      // como a sequência do ano padrão, para ninguém perder o que montou
      if(oficial && oficial.blocos && oficial.blocos.length){
        db.sequenciasAno[CONFIG.anoFaculdadePadrao] = copiaProfunda(oficial.blocos);
      }
      (db.grupos||[]).forEach(g=>{
        if(g.oficial){ g.anoFaculdade = g.anoFaculdade || null; }
        else if(!g.anoFaculdade){
          // a turma passa a ser do ano de quem a criou (ou do padrão)
          const dono = (db.usuarios||[]).find(u=>u.id===g.criadoPor);
          g.anoFaculdade = (dono && dono.anoFaculdade) || CONFIG.anoFaculdadePadrao;
          // calendário próprio e diferente do oficial vira a sequência daquele
          // ano, se ninguém ocupou o lugar ainda
          if(g.blocos && g.blocos.length && !SEED_SEQUENCIAS_ANO[g.anoFaculdade]){
            db.sequenciasAno[g.anoFaculdade] = copiaProfunda(g.blocos);
          }
        }
        if(g.deslocamento===undefined) g.deslocamento = 0;
        // a lista de blocos agora é derivada do ano, não guardada no grupo.
        // O calendário que o grupo tinha fica arquivado em vez de ser apagado:
        // se alguém tiver montado um calendário próprio, ele continua no banco
        // (e no backup) para a coordenação consultar antes de descartar.
        if(g.blocos && g.blocos.length) g.blocosArquivados = g.blocos;
        delete g.blocos;
      });
      saveState({ imediato:true });
    }
    (db.grupos||[]).forEach(g=>{ if(g.deslocamento===undefined) g.deslocamento = 0; });
    /* Anos sem calendário próprio (hoje "Formado(a)"): a sequência que
       existia para eles sai de circulação, mas não é jogada fora — fica em
       db.sequenciasArquivadas, onde continua no banco e no backup, caso a
       coordenação queira consultar antes de descartar. Quem estava marcado
       como formado não perde nada: passa a acompanhar o calendário do ano da
       turma em que estiver (ver anoDeReferencia). */
    (CONFIG.anosSemCalendario||[]).forEach(ano=>{
      if(db.sequenciasAno && db.sequenciasAno[ano]){
        if(!db.sequenciasArquivadas) db.sequenciasArquivadas = {};
        db.sequenciasArquivadas[ano] = db.sequenciasAno[ano];
        delete db.sequenciasAno[ano];
      }
    });
    /* 3º, 4º e 5º ano nasceram com sequências de exemplo, antes de o
       calendário real da faculdade existir. Quem ainda tem o exemplo salvo
       recebe o de verdade; quem já editou aquele ano fica com o que montou
       (ver trocarSequenciaDeExemplo). */
    Object.keys(SEQUENCIAS_DE_EXEMPLO).forEach(trocarSequenciaDeExemplo);
    // meta diária de flashcards: quem já usava recebe a recomendação padrão, e
    // o diário de dias com cartão é semeado com o que dá para saber do que já
    // existe (a última data de cada cartão) — a sequência começa a valer daí
    if(db.configGeral && !db.configGeral.metaCartoesDia) db.configGeral.metaCartoesDia = CONFIG.metaCartoesDia;
    if(!db.diasCartoes){
      db.diasCartoes = {};
      Object.keys(db.revisoesFlashcards || {}).forEach(uid=>{
        const dias = new Set(Object.values(db.revisoesFlashcards[uid]).map(r=>r.ultimaData).filter(Boolean));
        if(dias.size) db.diasCartoes[uid] = [...dias].sort();
      });
    }
    // flashcards entraram depois: quem já usava a plataforma recebe as
    // coleções vazias aqui e os cartões de semente logo abaixo, em
    // sincronizarConteudoNovo(), sem perder nada do que já tinha
    if(!db.flashcards) db.flashcards = [];
    if(!db.revisoesFlashcards) db.revisoesFlashcards = {};
    // favoritar cartão veio depois de favoritar questão: a coleção nasce vazia
    if(!Array.isArray(db.favoritosCartoes)) db.favoritosCartoes = [];
    // esconder questão veio depois: ninguém tem nenhuma escondida ainda
    if(!Array.isArray(db.questoesOcultas)) db.questoesOcultas = [];
    // destacar texto veio depois: ninguém tem nenhum destaque ainda
    if(!Array.isArray(db.destaques)) db.destaques = [];
    if(!db.cartoesPorDia) db.cartoesPorDia = {};
    // Cartão agora tem dono: os que têm usuarioId são pessoais (caderno do
    // aluno) e os sem dono são material da equipe. Todo cartão salvo antes
    // desta versão foi escrito por professor ou admin, então continua sem
    // dono — que é exatamente o comportamento certo. A linha abaixo só
    // normaliza o campo, para não haver "undefined" espalhado no banco.
    db.flashcards.forEach(c=>{ if(c.usuarioId===undefined) c.usuarioId = null; });
    // "Internato" deixou de ser uma opção de ano da faculdade (virou 5º/6º
    // ano). Quem já estava cadastrado assim é movido para 6º ano, que é onde
    // está a maior parte de quem se declarava "internato" perto da prova.
    db.usuarios.forEach(x=>{ if(x.anoFaculdade==="Internato") x.anoFaculdade = "6º ano"; });
    // "reparar" (Formado, continuar como está) virou "reparar-manter" em 24/11/2026 (06e)
    db.usuarios.forEach(x=>{ if(x.modoDeInicio==="reparar") x.modoDeInicio = "reparar-manter"; });
    // faculdade de origem veio depois: quem já tinha conta vale a padrão (ou a conferida por nome)
    db.usuarios.forEach(x=>{ if(!x.faculdade) x.faculdade = faculdadeInicialDe(x.nome); });
    // senha local em texto (versões antigas, backups) vira sal + hash: ver definirSenhaLocal
    db.usuarios.forEach(x=>{ if(typeof x.senha === "string" && x.senha && !x.senhaHash) definirSenhaLocal(x, x.senha); });
    if(db.aulas) delete db.aulas; // a área de aulas foi removida da plataforma
    if(db.configGeral && !db.configGeral.rampaRevisaoInicio) db.configGeral.rampaRevisaoInicio = [...CONFIG.rampaRevisaoInicio];
    // realinha área/especialidade das questões ao assunto de cada uma (o
    // desalinhamento surgia quando um assunto era criado ou movido depois)
    corrigirTaxonomiaAutomaticamente();
    sincronizarConteudoNovo();
    // níveis de administrador: bancos antigos não tinham esse campo
    db.usuarios.forEach(x=>{ if(x.papel==="admin" && !x.nivelAdmin) x.nivelAdmin = (x.id==="u-admin" ? "master" : "coordenacao"); });
    // regra das grandes áreas (no máximo uma clínica + a Preventiva): cadastros
    // feitos antes dela podem ter três, quatro ou as cinco. Fica a primeira
    // clínica e a Preventiva, e as especialidades de ajuda órfãs são podadas —
    // senão o professor continuaria recebendo dúvida de área que não cobre mais.
    let areasNormalizadas = 0;
    db.usuarios.forEach(x=>{
      if(x.papel!=="professor" && x.papel!=="residente") return;
      if(!Array.isArray(x.areasAtuacao) || !x.areasAtuacao.length) return;
      if(validarAreasAtuacao(x.areasAtuacao).ok) return;
      x.areasAtuacao = normalizarAreasAtuacao(x.areasAtuacao);
      if(Array.isArray(x.assuntosAjuda)) x.assuntosAjuda = assuntosAjudaDentroDasAreas(x.assuntosAjuda, x.areasAtuacao);
      areasNormalizadas++;
    });
    // grava agora: sem isso a correção só existiria em memória e o backup
    // exportado sairia com a seleção antiga
    if(areasNormalizadas) saveState({ imediato:true });
    // a plataforma passou a se chamar "Esc": atualiza os e-mails das contas
    // de demonstração já salvas, pra continuarem batendo com a tela de entrada
    db.usuarios.forEach(x=>{ if(x.email && x.email.indexOf("@medbloco.demo")>=0) x.email = x.email.replace("@medbloco.demo","@esc.demo"); });
    // nuvem: a fila de envio e as marcas de "até onde já baixei" nascem
    // vazias em quem ainda não tinha conta (ver seção 2-C)
    if(!Array.isArray(db.filaNuvem)) db.filaNuvem = [];
    if(!db.nuvem) db.nuvem = { contaId:null, ultimaSyncEm:null, marcas:{}, recusados:[], calendarioPendente:[] };
    if(!db.nuvem.marcas) db.nuvem.marcas = {};
    if(!Array.isArray(db.nuvem.recusados)) db.nuvem.recusados = [];
    if(!Array.isArray(db.nuvem.calendarioPendente)) db.nuvem.calendarioPendente = [];
    // Livro de Ouro e formatação aprovada passaram a subir (seção 2-C)
    if(!Array.isArray(db.nuvem.globaisPendentes)) db.nuvem.globaisPendentes = [];
    if(!db.formatacaoAprovada || typeof db.formatacaoAprovada !== "object") db.formatacaoAprovada = {};
  }catch(e){
    /* Uma migração que tropeça NÃO é motivo para apagar a turma. Antes, um
       único campo inesperado no banco salvo trocava tudo pelo banco de
       demonstração, em silêncio — e cadastros, respostas e questões enviadas
       iam junto, sem volta. Agora o banco lido é mantido, consertado no que
       dá e usado assim mesmo; o conteúdo que faltar volta pela pasta
       "dados/", em sincronizarConteudoNovo(). Só se nem isso for possível é
       que se recomeça, e sempre com cópia de resgate. */
    console.error("Falha no meio da leitura dos dados salvos — o que já foi lido está sendo preservado.", e);
    guardarCopiaDeResgate(bruto);
    recuperarBanco(bruto, e);
  }
}

/* A recuperação depois de um tropeço. A regra que organiza tudo aqui é uma
   só: CADA PASSO PODE FALHAR SOZINHO, e falhar não pode custar as pessoas.
   Por isso os passos que mexem em conteúdo (taxonomia, reposição a partir da
   pasta "dados/") rodam cada um no seu próprio try — se um deles estourar, o
   que se perde é conteúdo, que a pasta repõe na próxima abertura, e não o
   cadastro de ninguém.

   Recomeçar do zero ficou reservado ao único caso em que não há nada a
   salvar: nenhum usuário legível no banco. */
function recuperarBanco(bruto, erroOriginal){
  if(!db || typeof db !== "object" || Array.isArray(db)){
    try{ db = JSON.parse(bruto); }catch(e){ db = null; }
  }
  if(!db || typeof db !== "object" || Array.isArray(db)){
    db = dbPadrao();
    tentar(()=>saveState({ imediato:true }));
    avisarSobreBancoIlegivel();
    return;
  }
  const reparos = tentar(()=>garantirEstruturaDb(db)) || [];
  const pessoas = Array.isArray(db.usuarios) ? db.usuarios.length : 0;
  if(!pessoas){
    // nem um cadastro legível: aí sim não há o que preservar
    db = dbPadrao();
    tentar(()=>saveState({ imediato:true }));
    avisarSobreBancoIlegivel();
    return;
  }
  tentar(corrigirTaxonomiaAutomaticamente);
  tentar(sincronizarConteudoNovo);
  tentar(()=>saveState({ imediato:true }));
  avisarSobreReparoDoBanco(reparos, erroOriginal);
}
/* Roda uma etapa da recuperação sem deixar que ela derrube as outras. */
function tentar(fn){
  try{ return fn(); }
  catch(e){ console.error("Etapa da recuperação falhou (seguindo adiante):", e); return null; }
}

/* O conserto não pode ser silencioso: quem cuida da plataforma precisa saber
   que algo veio torto, para conferir e tirar um backup antes de continuar. */
function avisarSobreReparoDoBanco(reparos, erro){
  if(typeof window === "undefined") return;
  setTimeout(()=>{
    const quantos = (db.usuarios||[]).length;
    toast("Os dados salvos vieram com um defeito e foram consertados — nenhum cadastro foi apagado ("
      + quantos + " no banco). Vale exportar um backup. Detalhe técnico no console: " + (erro && erro.message ? erro.message : ""), "err");
    if(reparos && reparos.length) console.warn("Coleções reparadas:", reparos.join(", "));
  }, 1200);
}
function avisarSobreBancoIlegivel(){
  if(typeof window === "undefined") return;
  setTimeout(()=>{
    toast("Não foi possível ler os dados salvos neste navegador. Uma cópia do arquivo original ficou guardada — chame quem cuida da plataforma antes de cadastrar de novo.", "err");
  }, 1200);
}

/* Recuperação manual da cópia de resgate, para quem cuida da plataforma
   chamar pelo console (ou pelo botão em Configurações). Não roda sozinho:
   restaurar por conta própria um banco que acabou de dar problema pode
   sobrescrever algo que ainda estava bom. */
function bancoDeResgateDisponivel(){
  try{ return !!localStorage.getItem(CHAVE_RESGATE); }catch(e){ return false; }
}
function resumoDoResgate(){
  try{
    const d = JSON.parse(localStorage.getItem(CHAVE_RESGATE) || "null");
    if(!d) return null;
    return {
      usuarios: (d.usuarios||[]).length,
      respostas: (d.respostas||[]).length + (((d._respostasEmLinhas||{}).linhas)||[]).length,
      questoes: (d.questoes||[]).length,
    };
  }catch(e){ return null; }
}
function restaurarBancoDeResgate(){
  if(!podeMexerEmBackup()) return;
  const bruto = localStorage.getItem(CHAVE_RESGATE);
  if(!bruto){ toast("Não há cópia de resgate neste navegador.", "err"); return; }
  const r = resumoDoResgate();
  abrirModal(`${cabecalhoJanela("Restaurar a cópia de resgate")}
    <p class="text-sm">Esta é a cópia do banco como ele estava antes de a plataforma precisar consertá-lo${r?`: <strong>${r.usuarios} ${flexionar(r.usuarios, "cadastro(s)")}</strong>, ${r.respostas} ${flexionar(r.respostas, "resposta(s)")} e ${r.questoes} ${plural(r.questoes,"questão","questões")}`:""}. Restaurar substitui os dados atuais deste navegador por ela.</p>
    <p class="text-sm muted mt-1">Exporte um backup do estado atual antes, se ainda não exportou — a restauração não pode ser desfeita.</p>
    <div class="flex gap-1 mt-2"><button class="btn btn-danger" onclick="restaurarResgateConfirmado()">Restaurar a cópia</button><button class="btn btn-secondary" onclick="fecharModalComConfirmacao()">Cancelar</button></div>`);
}
function restaurarResgateConfirmado(){
  const bruto = localStorage.getItem(CHAVE_RESGATE);
  // sem esta checagem, gravar um "null" por cima do banco bom trocaria os
  // dados de todo mundo por nada — exatamente o que esta tela existe para
  // impedir
  if(!bruto){ toast("Não há cópia de resgate neste navegador.", "err"); return; }
  descartarGravacaoPendente();
  try{
    localStorage.setItem(CHAVE_STORAGE, bruto);
    fecharModal();
    location.reload();
  }catch(e){ toast("Não foi possível restaurar a cópia de resgate.", "err"); }
}

/* Quando novas áreas, especialidades, assuntos ou questões são acrescentadas
   ao código (como o pacote de Técnica Operatória, Cardiologia, Infectologia e
   Oftalmologia), quem já usava a plataforma tem um banco salvo no navegador
   que não conhece esse conteúdo. Esta função acrescenta ao banco salvo apenas
   o que falta, comparando pelo id — sem apagar nem sobrescrever nada do que o
   usuário já produziu (respostas, favoritos, questões próprias, edições). */
/* Simulados da semente que a equipe retirou de dados/. Só a semente completa
   o banco salvo, então sem esta lista o simulado tirado do arquivo continuaria
   aparecendo para quem já o tinha no navegador. */
const SIMULADOS_RETIRADOS_DA_SEMENTE = ["sim-1"];
const CAMPOS_QUE_O_CONTEUDO_COMPLETA = ["numeroNaProva", "imagemUrl", "imagemLegenda", "imagemPendente", "referencias", "tipoProva", "semestre", "questaoAlterada"];
function sincronizarConteudoNovo(){
  let novos = 0;
  if(!db.taxonomia) return;
  (SEED_TAXONOMIA.areas||[]).forEach(a=>{ if(!db.taxonomia.areas.some(x=>x.id===a.id)){ db.taxonomia.areas.push(copiaProfunda(a)); novos++; } });
  (SEED_TAXONOMIA.especialidades||[]).forEach(e=>{ if(!db.taxonomia.especialidades.some(x=>x.id===e.id)){ db.taxonomia.especialidades.push(copiaProfunda(e)); novos++; } });
  (SEED_TAXONOMIA.assuntos||[]).forEach(a=>{ if(!db.taxonomia.assuntos.some(x=>x.id===a.id)){ db.taxonomia.assuntos.push(copiaProfunda(a)); novos++; } });
  // Set em vez de db.questoes.some(...) dentro do forEach: com ~10 mil questões
  // eram ~100 milhões de comparações a cada abertura do site.
  const idsDasQuestoes = new Set(db.questoes.map(x=>x.id));
  SEED_QUESTOES.forEach(q=>{ if(!idsDasQuestoes.has(q.id)){ db.questoes.push(copiaDaSemente(q)); idsDasQuestoes.add(q.id); novos++; } });
  // Campos que o conteúdo ganhou DEPOIS de a questão já estar salva no
  // navegador — o número dela na prova, a imagem que falta. Só se preenche o
  // que está vazio: uma questão que a equipe editou aqui fica como está.
  const porId = new Map(db.questoes.map(x=>[x.id, x]));
  // A instituição das questões-semente AUTORAIS segue o arquivo: até 24/09,
  // trinta delas diziam "UNIFESP-EPM" e se misturavam à prova real daquele
  // ano. Só vale para questão da semente que não é real — nada que a equipe
  // publicou é tocado.
  SEED_QUESTOES.forEach(q=>{
    const salva = porId.get(q.id);
    if(salva && !q.real && !salva.real && salva.criadoPor==="seed" && salva.banca!==q.banca){ salva.banca = q.banca; novos++; }
    // o Teste de Progresso passou a ter uma instituição só (o semestre foi
    // para o campo `semestre`): quem já tinha as provas salvas com o nome
    // antigo ("… 1º semestre") ganha o novo, senão ficaria com duas bancas
    if(salva && salva.real && q.real && /^Teste de Progresso NIEPAEM/.test(q.banca) && salva.banca!==q.banca && /^Teste de Progresso NIEPAEM/.test(salva.banca||"")){ salva.banca = q.banca; novos++; }
  });
  SEED_QUESTOES.forEach(q=>{
    const salva = porId.get(q.id); if(!salva) return;
    CAMPOS_QUE_O_CONTEUDO_COMPLETA.forEach(c=>{
      // a equipe liberou a questão depois que a figura chegou: o aviso de
      // imagem pendente não volta da semente (ver aguardaImagem)
      if(c==="imagemPendente" && salva.imagemLiberada) return;
      // campo do corpo: só do que já chegou (ler q[c] de uma ficha puxaria o arquivo de TODAS as provas
      // na abertura), e questão que é ficha herda da semente, sem nada a completar (02b)
      const doCorpo = CORPO_DE_CAMPO.has(c);
      if(doCorpo && ehFichaDaSemente(salva)) return;
      const valor = doCorpo ? valorDoCorpoCarregado(q.id, c) : q[c];
      if(valor !== undefined && valor !== "" && (salva[c] === undefined || salva[c] === null || salva[c] === "")){ salva[c] = copiaProfunda(valor); novos++; }
    });
  });
  SEED_USUARIOS.forEach(u=>{ if(!db.usuarios.some(x=>x.id===u.id)){ db.usuarios.push(copiaProfunda(u)); novos++; } });
  /* Simulado novo da pasta dados/ chega a quem já tinha o banco salvo. Sem
     isto só quem abria a plataforma pela primeira vez via o simulado subido
     depois (ex.: "Simulado EPM 2026"): a lista salva no navegador nunca era
     completada, como já é a das questões. Só entra o que falta, por id — um
     simulado que a pessoa criou ou editou aqui não é tocado. */
  if(!db.simulados) db.simulados = [];
  const antesDosRetirados = db.simulados.length;
  db.simulados = db.simulados.filter(s=>!SIMULADOS_RETIRADOS_DA_SEMENTE.includes(s.id));
  novos += antesDosRetirados - db.simulados.length;
  (SEED_SIMULADOS||[]).forEach(s=>{ if(!db.simulados.some(x=>x.id===s.id)){ db.simulados.push(copiaProfunda(s)); novos++; } });
  if(!db.flashcards) db.flashcards = [];
  const idsDosCartoes = new Set(db.flashcards.map(x=>x.id));
  SEED_FLASHCARDS.forEach(c=>{ if(!idsDosCartoes.has(c.id)){ db.flashcards.push(copiaProfunda(c)); idsDosCartoes.add(c.id); novos++; } });
  if(!db.livroOuro) { db.livroOuro = copiaProfunda(SEED_LIVRO_OURO); novos++; }
  // um ano da faculdade que ganhou calendário no código e ainda não existe no
  // banco salvo entra aqui — sem tocar nos anos que a coordenação já editou
  if(db.sequenciasAno){
    Object.keys(SEED_SEQUENCIAS_ANO||{}).forEach(ano=>{
      if(!temCalendarioProprio(ano)) return;
      if(!db.sequenciasAno[ano] || !db.sequenciasAno[ano].length){
        db.sequenciasAno[ano] = copiaProfunda(SEED_SEQUENCIAS_ANO[ano]); novos++;
      }
    });
  }
  novos += aplicarFusoesDeAssuntos();
  if(novos) saveState({ imediato:true });
}

/* Quando a equipe funde dois assuntos (ex.: "Enterocolite Necrosante" passa a
   ser parte de "Abdome Agudo do RN"), o id antigo some da pasta dados/, mas
   continua gravado no navegador de quem já estudava: nas respostas (que
   guardam área/especialidade/assunto do momento), nos cartões e questões
   próprios, nos registros de revisão e na nuvem. Sem este passo, o
   desempenho por assunto contaria o mesmo tema duas vezes e o assunto antigo
   reapareceria como "sem nome". O mapa `fusoes` (dados/taxonomia.js) diz para
   onde cada id foi; aqui se apagam os ids antigos da árvore e se reescreve o
   que apontava para eles. Roda a cada abertura (barato) e depois de trazer
   dados da nuvem, porque o servidor ainda tem as linhas com o id antigo.
   Os nomes dos assuntos que receberam fusão seguem a pasta dados/: a fusão
   muda o que o assunto é, então o nome antigo ficaria errado. */
function destinoDeAssuntoFundido(id){
  // segue a cadeia (A→B, B→C); o limite evita laço se alguém errar o mapa
  let atual = id, passos = 0;
  while(SEED_FUSOES_DE_ASSUNTOS[atual] && passos++ < 10) atual = SEED_FUSOES_DE_ASSUNTOS[atual];
  return atual;
}
function aplicarFusoesDeAssuntos(){
  const mapa = SEED_FUSOES_DE_ASSUNTOS;
  if(!db || !db.taxonomia || !Object.keys(mapa).length) return 0;
  let mudancas = 0;
  const assuntos = db.taxonomia.assuntos;
  // 1) a árvore: o assunto que sumiu sai; o que ficou ganha o nome e a
  //    especialidade da pasta dados/
  const tamanhoAntes = assuntos.length;
  db.taxonomia.assuntos = assuntos.filter(a=>!mapa[a.id]);
  mudancas += tamanhoAntes - db.taxonomia.assuntos.length;
  const destinos = new Set(Object.keys(mapa).map(destinoDeAssuntoFundido));
  (SEED_TAXONOMIA.assuntos||[]).forEach(sem=>{
    if(!destinos.has(sem.id)) return;
    const a = db.taxonomia.assuntos.find(x=>x.id===sem.id);
    if(a && (a.nome!==sem.nome || a.especialidadeId!==sem.especialidadeId)){ a.nome = sem.nome; a.especialidadeId = sem.especialidadeId; mudancas++; }
  });
  // 2) tudo o que aponta para um assunto que sumiu (menos a própria árvore)
  const espDoAssunto = id=>{ const a = db.taxonomia.assuntos.find(x=>x.id===id); return a && db.taxonomia.especialidades.find(e=>e.id===a.especialidadeId); };
  const vistos = new WeakSet();
  const pilha = Object.keys(db).filter(k=>k!=="taxonomia").map(k=>db[k]);
  while(pilha.length){
    const o = pilha.pop();
    if(!o || typeof o !== "object" || vistos.has(o)) continue;
    vistos.add(o);
    if(Array.isArray(o)){ for(const x of o) if(x && typeof x === "object") pilha.push(x); continue; }
    if(typeof o.assuntoId === "string" && mapa[o.assuntoId]){
      const novo = destinoDeAssuntoFundido(o.assuntoId);
      o.assuntoId = novo; mudancas++;
      // o item guarda área/especialidade junto: acompanham o assunto novo
      const esp = espDoAssunto(novo);
      if(esp){
        if("especialidadeId" in o) o.especialidadeId = esp.id;
        if("areaId" in o) o.areaId = esp.areaId;
      }
    }
    if(Array.isArray(o.assuntoIds) && o.assuntoIds.some(i=>mapa[i])){
      o.assuntoIds = [...new Set(o.assuntoIds.map(destinoDeAssuntoFundido))]; mudancas++;
    }
    for(const k in o){ const v = o[k]; if(v && typeof v === "object") pilha.push(v); }
  }
  // 3) os assuntos pulados da trilha de Formado(a) são um mapa {assuntoId: data}: o id é a CHAVE, que a varredura acima não vê
  (db.usuarios||[]).forEach(u=>{
    if(!u.trilhaPulados || !Object.keys(u.trilhaPulados).some(i=>mapa[i])) return;
    const novo = {};
    Object.keys(u.trilhaPulados).forEach(i=>{ const d = destinoDeAssuntoFundido(i); if(!novo[d] || u.trilhaPulados[i] > novo[d]) novo[d] = u.trilhaPulados[i]; });
    u.trilhaPulados = novo; mudancas++;
  });
  return mudancas;
}

/* O banco salvo no navegador não repete o texto do conteúdo-semente. Com
   2.333 questões e 943 cartões, só o texto delas passa de 5 MB — o limite
   que o navegador dá ao localStorage de um site —, e o salvamento começou a
   falhar. Esse texto já chega da pasta "dados/" a cada abertura; o que é
   deste banco é outra coisa: as estatísticas, o status, uma edição que a
   equipe fez. Então, de cada questão ou cartão que tem semente com o mesmo
   id, o navegador guarda só o id, a marca `_semente` e os campos que diferem
   dela (e, em `_semCampos`, os que a equipe apagou). Ao abrir, loadState()
   remonta o item inteiro sobre a semente. Item sem semente — criado,
   importado ou enviado aqui — é gravado inteiro, como sempre foi; e um banco
   salvo antes desta versão, sem a marca, é lido como está.
   Efeito colateral bom: uma correção feita na pasta "dados/" (um erro de
   digitação, uma explicação revista) chega a quem já usava a plataforma, a
   não ser no campo que a equipe tenha editado neste navegador. */
const COLECOES_COM_SEMENTE = [["questoes", () => SEED_QUESTOES], ["flashcards", () => SEED_FLASHCARDS]];
const _sementesPorId = {};
function sementesPorId(colecao, sementes){
  if(!_sementesPorId[colecao]) _sementesPorId[colecao] = new Map((sementes() || []).map(x => [x.id, x]));
  return _sementesPorId[colecao];
}
/* O JSON de cada campo-objeto da semente, calculado uma vez: a semente não
   muda enquanto a página está aberta, e compactar roda a cada saveState()
   (cada resposta, cada clique que grava). Serializar os dois lados de cada
   campo de 2.700 questões a cada gravação era mais da metade do tempo dela. */
const _jsonDaSemente = new WeakMap();
function jsonDoCampoDaSemente(semente, k){
  let cache = _jsonDaSemente.get(semente);
  if(!cache){ cache = {}; _jsonDaSemente.set(semente, cache); }
  if(!(k in cache)) cache[k] = JSON.stringify(semente[k]);
  return cache[k];
}
function campoIgualASemente(valor, semente, k){
  // campo do corpo de uma ficha: compara com o texto carregado, sem disparar a carga do arquivo;
  // sem o texto da semente na memória não dá para provar que é igual, então vale como diferença
  if(CORPO_DE_CAMPO.has(k) && ehFichaDaSemente(semente)){
    const corpo = corpoCarregadoDe(semente.id);
    if(!corpo) return false;
    semente = corpo;
  }
  const s = semente[k];
  if(valor === s) return true;                                   // mesmo primitivo (ou o mesmo objeto)
  if(valor === null || s === null || typeof valor !== "object" || typeof s !== "object") return false;
  return JSON.stringify(valor) === jsonDoCampoDaSemente(semente, k);
}
function compactarParaArmazenar(banco){
  const saida = { ...banco };
  COLECOES_COM_SEMENTE.forEach(([colecao, sementes]) => {
    if(!Array.isArray(banco[colecao])) return;
    const porId = sementesPorId(colecao, sementes);
    const ids = [], itens = [];
    banco[colecao].forEach(item => {
      ids.push(item && item.id);
      const semente = item && porId.get(item.id);
      if(!semente){ itens.push(item); return; }
      const dif = { id: item.id, _semente: 1 };
      Object.keys(item).forEach(k => {
        if(k !== "id" && !campoIgualASemente(item[k], semente, k)) dif[k] = item[k];
      });
      const apagados = Object.keys(semente).filter(k => !(k in item));
      if(apagados.length) dif._semCampos = apagados;
      // item igual à semente não ocupa linha própria: basta o id na lista de ordem
      // (antes cada um gravava {id,_semente:1}: ~550 KB só com o banco intocado)
      if(Object.keys(dif).length > 2 || apagados.length) itens.push(dif);
    });
    // a lista de ordem só vale com ids simples e sem repetição; senão grava como antes
    const idsSimples = ids.every(i => typeof i === "string" && i && !i.includes(",")) && new Set(ids).size === ids.length;
    if(idsSimples){
      saida[colecao] = itens;
      (saida._ordemDaSemente = saida._ordemDaSemente || {})[colecao] = ids.join(",");
    }else{
      saida[colecao] = banco[colecao].map(item => {
        const semente = item && porId.get(item.id);
        if(!semente) return item;
        const dif = { id: item.id, _semente: 1 };
        Object.keys(item).forEach(k => { if(k !== "id" && !campoIgualASemente(item[k], semente, k)) dif[k] = item[k]; });
        const apagados = Object.keys(semente).filter(k => !(k in item));
        if(apagados.length) dif._semCampos = apagados;
        return dif;
      });
    }
    saida[colecao] = saida[colecao].concat((banco._orfaosDeSemente && banco._orfaosDeSemente[colecao]) || []);
  });
  delete saida._orfaosDeSemente;
  compactarHistoricoEmLinhas(banco, saida);
  return saida;
}
function expandirDoArmazenamento(banco){
  expandirHistoricoEmLinhas(banco);
  const orfaos = banco._orfaosDeSemente || {};
  const ordens = banco._ordemDaSemente || {};
  delete banco._orfaosDeSemente; delete banco._ordemDaSemente;
  COLECOES_COM_SEMENTE.forEach(([colecao, sementes]) => {
    if(!Array.isArray(banco[colecao])) return;
    const porId = sementesPorId(colecao, sementes), semSemente = [];
    // formato novo: os itens iguais à semente só estão na lista de ordem; volta o
    // item vazio (só id e marca) na posição certa, e o código abaixo o completa
    if(ordens[colecao]){
      const lista = Array.isArray(ordens[colecao]) ? ordens[colecao] : String(ordens[colecao]).split(",");
      const guardados = new Map(banco[colecao].map(i => [i && i.id, i])), usados = new Set(), refeita = [];
      lista.forEach(id => {
        if(guardados.has(id)){ refeita.push(guardados.get(id)); usados.add(id); }
        else if(porId.has(id)) refeita.push({ id, _semente: 1 });
      });
      banco[colecao].forEach(i => { if(!usados.has(i && i.id)) refeita.push(i); });
      banco[colecao] = refeita;
    }
    banco[colecao] = banco[colecao].concat(orfaos[colecao] || []).filter(item => {
      // um item guardado só como diferença cuja semente não está carregada
      // (um arquivo de "dados/" que não chegou, ou um item que saiu dele)
      // não tem de onde tirar o texto: fica fora das telas, mas continua
      // sendo gravado como estava, e volta se a semente voltar
      if(item && item._semente && !porId.has(item.id)){ semSemente.push(item); return false; }
      return true;
    }).map(item => {
      if(!item || !item._semente) return item;
      const inteiro = Object.assign(copiaDaSemente(porId.get(item.id)), item);
      (item._semCampos || []).forEach(k => { delete inteiro[k]; });
      delete inteiro._semente; delete inteiro._semCampos;
      return inteiro;
    });
    if(semSemente.length){
      console.warn(semSemente.length+" "+flexionar(semSemente.length, "item(ns)")+" de " + colecao + " sem semente carregada; guardados à parte.");
      (banco._orfaosDeSemente = banco._orfaosDeSemente || {})[colecao] = semSemente;
    }
  });
}

/* O histórico em LINHAS. Cada resposta gravada como objeto repete o nome de 16
   campos (~360 caracteres), e é a única parte do banco que cresce sem teto: perto
   de 8.500 respostas o localStorage (5 MB) enchia e nada mais era gravado neste
   aparelho. No armazenamento, cada resposta (e cada revisão espaçada) vira uma
   lista de valores na ordem de `campos`; texto que se repete muito (pessoa,
   assunto, dia) vira o número dele na tabela `textos`. Fica em ~1/3 do tamanho.
   É sem perda: campo ausente vai em `_sem`, campo fora da lista ou com valor
   inesperado vai inteiro no objeto do fim da linha, e o que não for objeto
   comum nem entra em linha (continua na lista de sempre).
   Fica em chaves PRÓPRIAS (`_respostasEmLinhas`, `_revisoesEmLinhas`), com
   `respostas`/`revisoes` vazias ao lado: se um código anterior a isto abrir este
   banco (aba antiga, versão em cache), ele não vê o histórico mas também não o
   apaga (chave que não conhece é regravada como veio), e o que a pessoa
   responder ali se junta ao resto na próxima abertura. */
const LINHAS_DE_RESPOSTA = {
  campos: ["id","usuarioId","questaoId","areaId","especialidadeId","assuntoId","alternativaEscolhida","correta","confianca","data","tempoSeg","sessaoId","origem","tentativa","diasDesdeUltima","respondidaEm"],
  repetidos: ["usuarioId","areaId","especialidadeId","assuntoId","alternativaEscolhida","confianca","data","sessaoId","origem"],
  simNao: ["correta"],
};
const LINHAS_DE_REVISAO = {
  campos: ["repeticoes","fator","intervalo","proximaRevisao","ultimaConfianca","ultimaCorreta","ultimaData"],
  repetidos: ["proximaRevisao","ultimaConfianca","ultimaData"],
  simNao: ["ultimaCorreta"],
};
function ehObjetoComum(x){ return !!x && typeof x === "object" && !Array.isArray(x); }
/* Quem monta as linhas de um pacote: uma tabela de textos só para todas elas. */
function montadorDeLinhas(molde){
  const textos = [], numeroDoTexto = new Map();
  const repetidos = new Set(molde.repetidos), simNao = new Set(molde.simNao), conhecidos = new Set(molde.campos);
  function linha(obj){
    const valores = [], extras = {}, ausentes = [];
    molde.campos.forEach(k => {
      const v = obj[k];
      if(v === undefined){ valores.push(null); ausentes.push(k); return; }
      if(v === null){ valores.push(null); return; }
      if(repetidos.has(k)){
        if(typeof v !== "string"){ valores.push(null); extras[k] = v; return; }
        if(!numeroDoTexto.has(v)){ numeroDoTexto.set(v, textos.length); textos.push(v); }
        valores.push(numeroDoTexto.get(v)); return;
      }
      if(simNao.has(k)){
        if(typeof v !== "boolean"){ valores.push(null); extras[k] = v; return; }
        valores.push(v ? 1 : 0); return;
      }
      valores.push(v);
    });
    Object.keys(obj).forEach(k => { if(!conhecidos.has(k) && obj[k] !== undefined) extras[k] = obj[k]; });
    if(ausentes.length) extras._sem = ausentes;
    if(Object.keys(extras).length) valores.push(extras);
    return valores;
  }
  return { linha, pacote: conteudo => Object.assign({ campos: molde.campos, textos }, conteudo) };
}
/* O caminho de volta. Lê `campos` do próprio pacote (e não do molde de hoje): um
   banco gravado antes de a lista de campos mudar continua abrindo certo. */
function leitorDeLinhas(pacote, molde){
  const campos = Array.isArray(pacote.campos) ? pacote.campos : molde.campos, textos = pacote.textos || [];
  const repetidos = new Set(molde.repetidos), simNao = new Set(molde.simNao);
  return function(valores){
    if(!Array.isArray(valores)) return null;
    const obj = {};
    campos.forEach((k, i) => {
      const v = valores[i];
      if(v === null || v === undefined) obj[k] = null;
      else if(repetidos.has(k)) obj[k] = textos[v];
      else if(simNao.has(k)) obj[k] = v === 1;
      else obj[k] = v;
    });
    const extras = valores.length > campos.length ? valores[campos.length] : null;
    if(ehObjetoComum(extras)){
      Object.keys(extras).forEach(k => { if(k !== "_sem") obj[k] = extras[k]; });
      (extras._sem || []).forEach(k => { delete obj[k]; });
    }
    return obj;
  };
}
function compactarHistoricoEmLinhas(banco, saida){
  if(Array.isArray(banco.respostas) && banco.respostas.length){
    const m = montadorDeLinhas(LINHAS_DE_RESPOSTA), linhas = [], resto = [];
    banco.respostas.forEach(r => { if(ehObjetoComum(r)) linhas.push(m.linha(r)); else resto.push(r); });
    saida._respostasEmLinhas = m.pacote({ linhas });
    saida.respostas = resto;
  }
  if(ehObjetoComum(banco.revisoes) && Object.keys(banco.revisoes).length){
    const m = montadorDeLinhas(LINHAS_DE_REVISAO), de = {}, resto = {};
    Object.keys(banco.revisoes).forEach(usuarioId => {
      const dela = banco.revisoes[usuarioId];
      if(!ehObjetoComum(dela)){ resto[usuarioId] = dela; return; }
      de[usuarioId] = {};
      Object.keys(dela).forEach(questaoId => {
        if(ehObjetoComum(dela[questaoId])) de[usuarioId][questaoId] = m.linha(dela[questaoId]);
        else (resto[usuarioId] = resto[usuarioId] || {})[questaoId] = dela[questaoId];
      });
    });
    saida._revisoesEmLinhas = m.pacote({ de });
    saida.revisoes = resto;
  }
}
function expandirHistoricoEmLinhas(banco){
  const pr = banco._respostasEmLinhas, pv = banco._revisoesEmLinhas;
  delete banco._respostasEmLinhas; delete banco._revisoesEmLinhas;
  if(ehObjetoComum(pr) && Array.isArray(pr.linhas)){
    const ler = leitorDeLinhas(pr, LINHAS_DE_RESPOSTA);
    // as da lista comum vêm depois: num banco que passou por código antigo, são as mais novas
    banco.respostas = pr.linhas.map(ler).filter(Boolean).concat(Array.isArray(banco.respostas) ? banco.respostas : []);
  }
  if(ehObjetoComum(pv) && ehObjetoComum(pv.de)){
    const ler = leitorDeLinhas(pv, LINHAS_DE_REVISAO), soltas = ehObjetoComum(banco.revisoes) ? banco.revisoes : {}, juntas = {};
    Object.keys(pv.de).forEach(usuarioId => {
      juntas[usuarioId] = {};
      Object.keys(pv.de[usuarioId] || {}).forEach(questaoId => {
        const e = ler(pv.de[usuarioId][questaoId]);
        if(e) juntas[usuarioId][questaoId] = e;
      });
    });
    // pelo mesmo motivo, a revisão solta (gravada por código antigo) vale sobre a da linha
    Object.keys(soltas).forEach(usuarioId => {
      juntas[usuarioId] = ehObjetoComum(soltas[usuarioId]) ? Object.assign(juntas[usuarioId] || {}, soltas[usuarioId]) : soltas[usuarioId];
    });
    banco.revisoes = juntas;
  }
}

/* Tamanho aproximado do banco no navegador. Passou a importar de verdade
   quando as questões ganharam imagens embutidas: o limite do localStorage
   costuma ficar entre 5 e 10 MB. */
function tamanhoBancoKb(){
  try{ return Math.round(JSON.stringify(compactarParaArmazenar(db)).length/1024); }catch(e){ return 0; }
}
let _geracaoDb = 0; // incrementado a cada saveState(); invalida caches derivados de db (ver mapaPrevalenciasAssuntos)
/* Gravação que só muda o ESTUDO de alguém (resposta, cartão avaliado) não
   mexe no conteúdo: questões ativas, provas inativas, prevalência e
   incidência na banca continuam valendo. Sem esta separação, cada resposta
   jogava fora esses caches e o próximo desenho refiltrava o banco inteiro.
   A geração do conteúdo é _geracaoDb menos os saltos "só de estudo"; assim
   quem sobe _geracaoDb direto (testes, código antigo) continua invalidando tudo. */
let _saltosSoDeEstudo = 0;
function geracaoDoConteudo(){ return _geracaoDb - _saltosSoDeEstudo; }
/* Gravar é o passo caro: serializa o banco inteiro (milhares de questões
   compactadas, respostas, histórico) e é síncrono. Fazia isso a cada clique
   de resposta e a cada edição, travando a tela em aparelho fraco. Agora
   saveState() só marca "sujo" e agenda UMA gravação para logo depois, que
   junta todas as mudanças da rajada; o estado em memória (`db`) continua
   sendo a verdade na hora, e _geracaoDb sobe já, para os caches caírem.
   Para o dado não se perder, a gravação é forçada quando a página vai
   embora (pagehide/beforeunload) ou a aba é escondida.
   Quem PRECISA saber se gravou (cadastro novo) chama saveState({imediato:true})
   e olha o retorno; no modo adiado o retorno é `true` e a falha aparece
   (modal) quando a gravação acontece. */
const ATRASO_GRAVACAO_MS = 300;
let _gravacaoPendente = null;   // id do timer; null = nada sujo
/* O navegador dá perto de 5 MB ao localStorage e o histórico só cresce: avisar
   uma vez por sessão ao passar de 80%, enquanto ainda dá tempo de exportar ou
   de usar a nuvem, em vez de só avisar quando a gravação já falhou. */
const LIMITE_AVISO_ARMAZENAMENTO_KB = 4000;
let _avisouArmazenamentoCheio = false;
function avisarSeArmazenamentoPertoDoLimite(caracteres){
  if(_avisouArmazenamentoCheio || caracteres / 1024 < LIMITE_AVISO_ARMAZENAMENTO_KB) return;
  _avisouArmazenamentoCheio = true;
  if(typeof toast === "function") toast("O armazenamento deste navegador está acima de 80%. Veja Perfil › Seus dados e, se puder, entre na conta da nuvem ou baixe uma cópia.", "err");
}
/* true enquanto a última gravação no navegador falhou: aí o que não subiu
   para a nuvem só existe na memória da aba (ver o beforeunload abaixo). */
let _naoGravouLocalmente = false;
/* Há algo que só esta aba sabe? (gravação local falhou e a fila da nuvem
   não esvaziou, ou nem há nuvem). */
function haDadoSoNaMemoria(){
  if(!_naoGravouLocalmente) return false;
  if(typeof nuvemConectado === "function" && nuvemConectado()) return typeof nuvemPendentes === "function" && nuvemPendentes() > 0;
  return true;
}
function gravarEstadoAgora(){
  if(_gravacaoPendente!==null){ clearTimeout(_gravacaoPendente); _gravacaoPendente = null; }
  // conta de teste (ver entrarComoAlunoTeste, seção 5): sem memória
  if(state.contaTeste) return true;
  let gravou = true;
  _naoGravouLocalmente = false;
  try{
    const texto = JSON.stringify(compactarParaArmazenar(db));
    localStorage.setItem(CHAVE_STORAGE, texto);
    avisarSeArmazenamentoPertoDoLimite(texto.length);
  }catch(e){
    gravou = false;
    console.error("Falha ao salvar dados", e);
    // o navegador não guardou: a fila da nuvem (que mora no mesmo banco) só
    // existe na memória desta aba. Sobe agora, sem esperar o agrupamento —
    // cada segundo parado é o que se perde se a aba fechar.
    const comNuvem = typeof nuvemConectado === "function" && nuvemConectado();
    const semInternet = typeof navigator !== "undefined" && navigator.onLine === false;
    _naoGravouLocalmente = true;
    if(comNuvem && !semInternet && typeof nuvemSincronizarAgora === "function") nuvemSincronizarAgora();
    // um toast some sozinho e some junto com o aviso; isto aqui é perda de
    // dado, e precisa parar a pessoa
    if(typeof abrirModal === "function"){
      abrirModal(`<div class="modal-header"><h3>${iconeSvg("alert")} Não foi possível salvar</h3></div>
        <p class="text-sm">O armazenamento deste navegador está cheio ou bloqueado, e <strong>o que você acabou de fazer não foi gravado</strong>. Ao recarregar a página, isso se perde.</p>
        <p class="text-sm muted mt-1">O banco ocupa ${tamanhoBancoKb()} KB (o navegador costuma dar perto de 5.000). O que mais pesa são o histórico de respostas e as imagens embutidas em questões.${comNuvem ? (semInternet ? "</p><p class=\"text-sm mt-1\"><strong>Você está sem internet:</strong> o que ainda não subiu para a sua conta está só nesta aba. <strong>Não feche nem recarregue a página até a internet voltar</strong> — ao voltar, sobe sozinho.</p><p class=\"text-sm muted mt-1\">" : " Com internet, o que você responde continua subindo para a sua conta na nuvem: é só este aparelho que não está guardando.") : ""} Caminhos: exportar um backup agora (se você for administrador máster), liberar espaço do navegador, ou abrir a plataforma numa janela normal — janelas anônimas costumam bloquear o armazenamento.</p>
        <div class="flex gap-1 mt-2">${podeAdmin("backup") ? '<button class="btn btn-primary" onclick="exportarBackup()">Exportar backup agora</button>' : ""}<button class="btn btn-secondary" onclick="fecharModal()">Entendi</button></div>`);
    }else{
      toast("Não foi possível salvar os dados neste navegador (armazenamento cheio ou bloqueado).", "err");
    }
  }
  return gravou;
}
/* Grava só se houver mudança esperando (barato de chamar à vontade). */
/* Quem vai trocar o armazenamento por fora e recarregar (reiniciar a demo,
   restaurar a cópia de resgate) precisa cancelar a gravação esperando: senão
   o pagehide gravaria o banco velho por cima do que acabou de ser posto. */
function descartarGravacaoPendente(){ if(_gravacaoPendente!==null){ clearTimeout(_gravacaoPendente); _gravacaoPendente = null; } }
function gravarEstadoSePendente(){ if(_gravacaoPendente!==null) gravarEstadoAgora(); }
if(typeof window !== "undefined"){
  window.addEventListener("pagehide", gravarEstadoSePendente);
  window.addEventListener("beforeunload", (ev)=>{
    gravarEstadoSePendente();
    // o navegador mostra a pergunta padrão "sair do site?": o único freio
    // possível antes de perder o que não foi guardado em lugar nenhum
    if(haDadoSoNaMemoria()){ ev.preventDefault(); ev.returnValue = ""; }
  });
  document.addEventListener("visibilitychange", ()=>{ if(document.hidden) gravarEstadoSePendente(); });
}
function saveState(opcoes){
  _geracaoDb++;
  if(opcoes && opcoes.soEstudo) _saltosSoDeEstudo++;
  // a conta de teste não grava no navegador nem sobe para a nuvem
  if(state.contaTeste) return true;
  let gravou = true;
  if(opcoes && opcoes.imediato){
    gravou = gravarEstadoAgora();
  }else if(_gravacaoPendente===null){
    _gravacaoPendente = setTimeout(gravarEstadoAgora, ATRASO_GRAVACAO_MS);
  }
  // com a nuvem ligada, o que acabou de ser salvo aqui sobe alguns segundos
  // depois, em bloco (ver nuvemAgendarSync, na seção 2-C). Sem nuvem, esta
  // linha não faz nada.
  if(typeof nuvemAgendarSync === "function") nuvemAgendarSync();
  return gravou;
}

function confirmarReiniciarDemo(){
  if(!podeMexerEmBackup()) return;
  abrirModal(`
    ${cabecalhoJanela("Reiniciar dados de demonstração")}
    <p>Isso vai apagar tudo o que foi feito neste navegador (respostas, cadastros, favoritos, questões adicionadas) e voltar ao ponto de partida da demonstração. Essa ação não pode ser desfeita.</p>
    <div class="flex gap-1 mt-3">
      <button class="btn btn-danger" onclick="reiniciarDemoConfirmado()">Sim, reiniciar tudo</button>
      <button class="btn btn-secondary" onclick="fecharModalComConfirmacao()">Cancelar</button>
    </div>`);
}
function reiniciarDemoConfirmado(){
  descartarGravacaoPendente();
  localStorage.removeItem(CHAVE_STORAGE);
  location.reload();
}

/* As três operações de backup mexem nos dados de TODOS os usuários deste
   navegador, por isso são restritas ao administrador máster — a checagem
   fica aqui na função, e não só no botão, para valer mesmo se alguém chamar
   pelo console. */
function podeMexerEmBackup(){
  if(podeAdmin("backup")) return true;
  toast("Backup, importação e reinício de dados são exclusivos do administrador máster.", "err");
  return false;
}
function exportarBackup(){
  if(!podeMexerEmBackup()) return;
  db.ultimoBackupEm = hojeISO();
  baixarArquivo("esc-backup-"+hojeISO()+".json", JSON.stringify(db, null, 2), "application/json");
  saveState();
  toast("Backup baixado.");
}

function importarBackupArquivo(inputEl){
  if(!podeMexerEmBackup()) return;
  const arquivo = inputEl.files && inputEl.files[0];
  if(!arquivo) return;
  const leitor = new FileReader();
  leitor.onload = function(e){
    try{
      const parsed = JSON.parse(e.target.result);
      if(!parsed.usuarios || !parsed.questoes){ toast("Arquivo não parece ser um backup válido do Esc.", "err"); return; }
      db = parsed; saveState();
      toast("Backup importado com sucesso.");
      setTimeout(()=>location.reload(), 900);
    }catch(err){ toast("Não foi possível ler este arquivo como backup.", "err"); }
  };
  leitor.readAsText(arquivo);
}
