/* codigo/13-tutorial.js — tutorial rápido e guia completo, por papel (seção 26-C); ficam em Perfil e configurações › Ajuda e tutorial.
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   26-C. TUTORIAL DE USO
   ==========================================================================
   Dois níveis, pensados para quem nunca abriu a plataforma e para quem já usa
   mas quer achar uma função:

   - TUTORIAL RÁPIDO: meia dúzia de passos, um por tela, com o essencial do
     papel da pessoa (aluno, residente, professor, administrador). Abre
     sozinho quando ela entra e chega ao Início — uma vez por sessão do
     navegador —, até ela marcar "não mostrar de novo". Dá para rever a
     qualquer hora em Perfil e configurações > Ajuda e tutorial — e só lá:
     o item "Tutorial" saiu do menu lateral (28/09), que é para o que se usa
     todo dia.

   - GUIA COMPLETO: todas as funções, organizadas por tela, em seções que
     abrem e fecham. Abre pelo último passo do tour ou pelo Perfil.

   A escolha de não ver o tour ao entrar fica no cadastro da pessoa
   (`tutorialOcultoAoEntrar`), e o Perfil desfaz. Navegador controlado por
   automação (os testes) não recebe o tour automático, para não cobrir as
   telas que os testes clicam; o teste do próprio tutorial o abre direto. */

/* O papel que decide o conteúdo: quem está em "modo aluno" vê o tour de aluno. */
function papelDoTutorial(u){
  u = u || usuarioAtual();
  if(!u) return "aluno";
  if(state.modoAluno) return "aluno";
  return ["aluno", "residente", "professor", "admin"].includes(u.papel) ? u.papel : "aluno";
}

/* ---------- o tour rápido, passo a passo, por papel ---------- */
const PASSOS_COMUNS_FIM = [
  { icone:"settings", titulo:"Ajuda sempre à mão", rota:"perfil",
    texto:"Este tour e um guia completo, função por função, ficam em <strong>Perfil e configurações › Ajuda e tutorial</strong>, no fim do menu. Lá você também escolhe se quer ver este tour quando entrar." },
];
const TUTORIAL_RAPIDO = {
  aluno: [
    { icone:"home", titulo:"Bem-vindo(a) ao Esc", rota:"inicio",
      texto:"Um tour pelas funções principais — cada passo tem <strong>Abrir esta tela</strong> para você ver na hora, e o botão <strong>Continuar o tutorial</strong> traz você de volta. O Esc organiza o estudo pelo calendário da sua turma (ou, para quem é formado, por uma trilha de assuntos) e decide, a cada dia, o que vale a pena fazer." },
    { icone:"play", titulo:"Comece pelo Início", rota:"inicio",
      texto:"A <strong>sessão recomendada</strong> do dia mistura o seu bloco atual, revisão do que já passou e uma prévia do próximo, no tamanho da sua meta. O Início também mostra a <strong>meta de hoje</strong>, os <strong>avisos</strong> da coordenação, a contagem para a <strong>prova-alvo</strong> e o cartão <strong>Seu tema</strong>: ler o resumo e fazer as cerca de 20 questões planejadas dele." },
    { icone:"target", titulo:"Responda dizendo quanto sabe", rota:"estudar",
      texto:"Escolha a alternativa e marque <strong>Certeza</strong>, <strong>Na dúvida</strong> ou <strong>Chute</strong>: é isso que decide quando a questão volta. O <strong>×</strong> risca a alternativa descartada; selecionar um trecho deixa <strong>destacá-lo</strong>; e na questão você <strong>favorita</strong>, vira <strong>flashcard</strong>, <strong>sinaliza</strong> um erro ou copia um pedido pronto para <strong>tirar a dúvida com uma IA</strong>. Setas ← → passam de questão." },
    { icone:"book", titulo:"Estudar: você escolhe o caminho", rota:"estudar",
      texto:"Em <strong>Estudar</strong>: <strong>Monte sua própria lista</strong> (Área › Especialidade › Assunto, instituição, ano, só erros ou só inéditas), a <strong>trilha por erro</strong> (mais questões onde você mais erra) e a <strong>meta</strong> por dia ou por semana. Quem é formado(a) vê aqui as <strong>fases</strong> de cada assunto, o <strong>Ritmo das fases</strong> e <strong>Ver minha trilha</strong>." },
    { icone:"file-text", titulo:"Resumos ligados às questões", rota:"resumos",
      texto:"<strong>Resumos</strong> são textos por tema em que cada trecho está ligado às questões que ele responde: o que você erra fica marcado no texto. Destaque em azul, crie flashcard de um trecho, mude o tamanho da letra e, ao <strong>marcar como lido</strong>, faça as questões pós-leitura do tema." },
    { icone:"refresh", titulo:"Revise na hora certa", rota:"revisao",
      texto:"<strong>Revisão</strong> traz de volta as questões no momento de não esquecer — erros e chutes primeiro. A <strong>Revisão sugerida</strong> junta os assuntos que esfriaram (30 dias ou mais sem ver), e <strong>Quanto você retém</strong> mostra o que ficou na memória." },
    { icone:"cards", titulo:"Flashcards", rota:"flashcards",
      texto:"Os cartões da equipe, os seus e os gerados das questões que você errou com certeza ou acertou no chute. Monte o seu baralho por assunto, crie vários cartões de uma vez, traga um baralho inteiro de uma IA ou compartilhe com a sua faculdade." },
    { icone:"clipboard", titulo:"Treine como na prova", rota:"simulados",
      texto:"Em <strong>Provas e Simulados</strong> estão as provas antigas de verdade, inteiras, para fazer no cronômetro ou sem pressa, e os simulados da equipe. As questões dos simulados <strong>não entram nas suas trilhas</strong> (para você as ver só na prova); <strong>Trazer para o estudo geral</strong> as libera. Com 10 ou mais alunos, o resultado mostra seu percentil e a curva da turma." },
    { icone:"chart", titulo:"Acompanhe a sua evolução", rota:"desempenho",
      texto:"<strong>Meu Desempenho</strong> mostra o acerto por área e assunto, a evolução de 15 em 15 dias, <strong>o que mais cai</strong> cruzado com o seu acerto e a <strong>nota estimada</strong>. <strong>Histórico</strong> mostra cada dia de estudo num calendário, e <strong>Favoritos</strong> guarda questões e cartões com as suas anotações." },
    { icone:"users", titulo:"Meu Grupo e envio de questões", rota:"meu-grupo",
      texto:"Em <strong>Meu Grupo</strong> você escolhe a turma do rodízio (é ela que decide o seu bloco) ou cria um grupo com colegas para dividir questões. Tem uma lista ou prova em PDF? Em <strong>Enviar Questões</strong>, copie o pedido pronto, cole numa IA com o PDF, confira e envie para o grupo." },
    { icone:"search", titulo:"Ache qualquer coisa", rota:"inicio",
      texto:"O botão <strong>Buscar</strong> no alto (ou <kbd>Ctrl</kbd>+<kbd>K</kbd>) vai direto a uma tela, a um assunto — com um conjunto rápido de questões —, ao <strong>conjunto de um resumo</strong> (procure pelo título do resumo ou por qualquer assunto que ele agrupa) ou a uma questão pelo trecho do enunciado." },
    { icone:"settings", titulo:"Do seu jeito", rota:"perfil",
      texto:"Em <strong>Perfil e configurações</strong>: modo <strong>resumido</strong> ou <strong>estatístico</strong>, como começar (do zero ou reparando falhas), lembrete da meta, IA preferida para dúvidas, estudo <strong>sem internet</strong>, instalar como aplicativo, conta na nuvem, <strong>controle de videogame</strong> e o <strong>visual retrô</strong> (liga e desliga com um clique)." },
    ...PASSOS_COMUNS_FIM,
  ],
  residente: [
    { icone:"home", titulo:"Bem-vindo(a), residente",
      texto:"Um tour de um minuto pelo que é seu no Esc: responder às dúvidas da turma e cuidar da qualidade das questões." },
    { icone:"message", titulo:"Fila de Dúvidas", rota:"fila-duvidas",
      texto:"As dúvidas que os alunos deixam nas questões chegam aqui. Responda com as suas palavras e uma fonte — a resposta aparece para quem perguntou e para quem cair na mesma questão." },
    { icone:"alert", titulo:"Questões Difíceis", rota:"revisao-dificeis",
      texto:"As questões que a turma mais erra. Vale conferir se o gabarito e a explicação estão certos e claros — às vezes o problema é a questão, e não o aluno." },
    { icone:"upload", titulo:"Enviar provas e questões", rota:"importar-questoes",
      texto:"Em <strong>Enviar Questões</strong> e na <strong>Central de Provas</strong> você cola uma prova inteira (em lotes) e acompanha a transcrição até a publicação." },
    { icone:"edit", titulo:"Revisar Formatação", rota:"revisao-formatacao",
      texto:"Questões importadas às vezes chegam com texto quebrado. Aqui você corrige a formatação antes de elas irem para os alunos." },
    ...PASSOS_COMUNS_FIM,
  ],
  professor: [
    { icone:"home", titulo:"Bem-vindo(a), professor(a)",
      texto:"Um tour de um minuto pelas ferramentas da equipe: o banco de questões, as provas, os simulados e o acompanhamento da turma." },
    { icone:"database", titulo:"Banco de Questões", rota:"banco-questoes",
      texto:"Todas as questões, com filtros por instituição, ano, área e status. Em <strong>Status › Aguardando imagem</strong> ficam as que dependem de uma figura da prova ainda não anexada — elas não aparecem para os alunos até a imagem chegar." },
    { icone:"archive", titulo:"Importar e Central de Provas", rota:"central-provas",
      texto:"Traga questões em lote ou uma prova inteira. A Central acompanha cada prova até a publicação, e a conferência aponta gabarito faltando, questão repetida e assunto inexistente. <strong>Pendências</strong> (aba ao lado) lista, direto do banco, o que ainda falta: figuras, questões desatualizadas, números de prova faltando e assuntos sem cartão." },
    { icone:"plus", titulo:"Simulados e material", rota:"criar-simulado",
      texto:"<strong>Criar Simulado</strong> monta uma prova para a turma; <strong>Material em PDF</strong> gera listas para imprimir; <strong>Flashcards</strong> cuida do baralho da equipe." },
    { icone:"chart", titulo:"Turma", rota:"painel-turma",
      texto:"Como a turma está indo: acerto por área, quem está parado e os assuntos mais errados. <strong>Questões Difíceis</strong> mostra onde a turma trava." },
    { icone:"user", titulo:"Veja pelo olhar do aluno",
      texto:"O <strong>modo aluno</strong> mostra a plataforma como o aluno a vê — e as respostas dadas nele contam para o seu próprio progresso." },
    ...PASSOS_COMUNS_FIM,
  ],
  admin: [
    { icone:"home", titulo:"Bem-vindo(a), administrador(a)",
      texto:"Um tour de um minuto pelo que só a administração faz, além das ferramentas de conteúdo da equipe. O que aparece no seu menu depende do seu nível de acesso." },
    { icone:"check", titulo:"Cadastros e usuários",
      texto:"Em <strong>Turma › Cadastros e usuários</strong>: aprovar quem pediu acesso, mudar papel, nível de administrador e situação de cada conta — tudo na mesma tela do painel de uso." },
    { icone:"calendar", titulo:"Blocos de Estudo", rota:"blocos",
      texto:"O calendário de cada ano da faculdade e das turmas do rodízio. É ele que decide o bloco atual e, portanto, a sessão do dia dos alunos." },
    { icone:"database", titulo:"Conteúdo",
      texto:"Banco de Questões, Importar, Central de Provas, Simulados e Flashcards, como para os professores. As questões em <strong>Aguardando imagem</strong> ficam fora do estudo dos alunos até a figura chegar." },
    { icone:"settings", titulo:"Configurações e segurança", rota:"config-geral",
      texto:"Metas, pesos do algoritmo e a banca de referência ficam em <strong>Configurações</strong>. O administrador máster cuida do backup — exporte uma cópia com frequência." },
    ...PASSOS_COMUNS_FIM,
  ],
};

/* ---------- o guia completo, por tela ---------- */
const GUIA_ALUNO = [
  { titulo:"Início e sessão do dia", itens:[
    "<strong>Modo resumido e modo estatístico.</strong> Você começa no <strong>resumido</strong>: Início enxuto, menu com Início, Estudar, Flashcards e Meu Desempenho (o resto fica em <strong>Mais</strong>) e os porquês das sessões recolhidos atrás de “Por quê?”. No <strong>estatístico</strong> aparece tudo: sugestões de assuntos, o que mais cai, explicações e o menu completo. A plataforma pergunta uma vez; a escolha fica guardada e muda em <strong>Perfil e configurações</strong>. Nos dois modos os seus dados são gravados do mesmo jeito — trocar nunca apaga nada.",
    "A <strong>sessão recomendada</strong> junta questões do seu bloco atual, revisão dos blocos que já passaram e uma prévia do próximo. Cada sessão traz o que falta para a sua meta diária, até o número de questões por sessão que você escolhe em Ajustar meta (20, se não escolher).",
    "A sessão recomendada muda com o seu ano, do <strong>consolidar</strong> ao <strong>treinar a prova</strong>: <strong>3º ano 70% consolidação e 30% provas de residência; 4º ano 60/40; 5º ano 25/75; 6º ano 100% provas reais de residência</strong>. Consolidação são as questões didáticas do Esc e as provas da graduação. Cada questão da sessão diz de qual tipo é, e a tela Estudar explica a regra do seu ano.",
    "<strong>No 6º ano há um cronograma por dia:</strong> as primeiras 30 questões seguem a sessão recomendada; da 31ª em diante só entram questões de prova real de residência, nos assuntos que mais caem no banco e em que você mais erra. Cada questão extra diz o porquê.",
    "A <strong>meta de hoje</strong> mostra quantas questões e cartões faltam.",
    "Se você sair no meio de uma sessão, ela fica guardada: o Início oferece <strong>Continuar</strong> de onde parou.",
    "<strong>Como começar</strong> (6º ano e formados): a plataforma pergunta uma vez como você quer estudar. <strong>Construir do zero</strong>: tema por tema, o resumo recomendado antes das questões (dá para pular). No 6º ano, <strong>reparar falhas por tema</strong>: direto às cerca de 20 questões de cada tema, com o resumo sugerido se ficar abaixo de 75%. Para formados, <strong>reparar e manter</strong>: as cerca de 20 questões de cada tema como diagnóstico e, com 75% ou mais, o tema entra em <strong>Não esquecer</strong> (poucas questões por dia para manter). Antes do 6º ano não há escolha: você constrói do zero pelo calendário da turma. Muda em <strong>Perfil e configurações</strong>, sem perder nada.",
    "<strong>Seu tema</strong> (cartão no Início): o tema da vez — pelo bloco do calendário ou pela trilha — e os passos: ler o resumo (recomendado, nunca obrigatório) e fazer o conjunto planejado (cerca de 20 questões; alguns temas têm mais, porque incorporam assuntos vizinhos, e o cartão diz o número do tema) que cobre cada parte dele; na volta, você continua das que faltam. Fechou abaixo de 75%? O cartão sugere reler os trechos que você errou, sem travar o próximo tema. Assunto sem resumo vai direto às questões. Logo abaixo, <strong>Prazo dos temas</strong> mostra o prazo e o ritmo que cumpre o cronograma.",
  ]},
  { titulo:"Formado(a): fases, ritmo e revisão", itens:[
    "<strong>Por que fases.</strong> Quem já se formou tem a matéria inteira para rever, e cada pessoa sabe uns assuntos melhor que outros. Por isso a sessão não trata você como um bloco só: <strong>cada assunto anda sozinho</strong> por três fases, cada uma com mais questão difícil — fase 1: 50% fácil, 35% média, 15% difícil; fase 2: 35/50/15; fase 3: 15/50/35. Nenhuma fase é só fácil: quem já sabe o assunto vê questão difícil desde o começo e sobe rápido.",
    "<strong>Como um assunto sobe.</strong> Conta a sua taxa de acerto nas questões <em>novas</em> daquele assunto. Acertar as três primeiras da fase sobe na hora; fora isso, a partir de seis respostas na fase, olha as últimas oito. Acerto no chute conta como erro (é lacuna, não domínio), e a revisão não entra na conta, porque ela traz justamente o que você errou. Um assunto nunca muda a fase dos outros: ir bem em Cardiologia não traz questão difícil de Nefrologia.",
    "<strong>Ritmo das fases</strong> (botão no Estudar): é você quem decide quanto precisa acertar para subir. <strong>Firme</strong> (70%) segura mais em cada fase — bom para quem está retomando depois de um tempo parado ou quer base firme antes das difíceis. <strong>Padrão</strong> (60%) equilibra firmar e avançar e serve para a maioria. <strong>Rápido</strong> (50%) leva mais cedo às difíceis — bom para quem já domina boa parte da matéria ou tem a prova perto; os erros voltam pela revisão. A fase 3 pede 5 pontos a menos, por ter mais difícil. Trocar recalcula as fases com o que você já respondeu, e a escolha fica guardada, também nos outros aparelhos.",
    "<strong>Quais assuntos: a sua trilha</strong> (botão <em>Ver minha trilha</em>). Você não estuda os mais de 200 assuntos ao mesmo tempo: a trilha abre até 12 por vez, na ordem do que mais cai nas provas e do que serve de base para outros (pré-natal antes de trabalho de parto, hipertensão antes de doença coronariana). Um assunto só abre depois que o que ele exige foi consolidado. As questões novas da sessão vêm desses assuntos; os de fora só entram se eles não bastarem, e a questão diz isso. Se já domina um assunto liberado, dá para pulá-lo.",
    "<strong>Assunto consolidado.</strong> Passar da fase 3 consolida o assunto na trilha (também consolida por uma regra de volume: assunto pequeno com metade das questões feitas e mais de 70% nas últimas 10; grande com mais de 50 respostas e 75% nas últimas 20). Ele sai das questões novas, abre vaga para o próximo da fila e libera os que dependem dele. Volta para a fila se você ficar 60 dias sem responder nada dele, ou se o acerto nas questões que você escolheu fazer cair abaixo de 60% — errar na revisão não reabre, porque a revisão traz justamente o que você errou.",
    "<strong>O que volta na revisão.</strong> Erro e chute voltam em uma semana; acerto na dúvida volta depois de um mês. Acerto <strong>com certeza</strong> não volta — é a melhor prova de que você sabe, e repetir o que já sabe tira tempo do que ainda erra —, e no assunto concluído nenhum acerto volta. A revisão começa pequena (10% da sessão) e cresce com o que você já respondeu; se acumular, ela ganha mais espaço até a fila baixar.",
    "<strong>Questões por sessão.</strong> Em <strong>Ajustar meta</strong> você escolhe quantas questões vêm cada vez que começa a sessão (20, se não escolher). Ela nunca passa do que falta para a meta do dia.",
  ]},
  { titulo:"Estudar: escolher o que fazer", itens:[
    "<strong>Trilha de estudos por erro</strong> (cartão em <strong>Estudar</strong> e em <strong>Revisão</strong>): os assuntos em que você mais erra recebem mais questões — erro de 40% traz o dobro de questões de um assunto com 20%. Você escolhe quantas questões, quais entram (ainda não feitas, erradas e chutes, já acertadas — sempre das mais antigas para as mais novas) A plataforma já abre com os assuntos de mais erro marcados e a quantidade de cada um; você desmarca os que não quer ou marca outros da fila de próximos, e as questões se redistribuem na proporção do erro.",
    "<strong>Revisão sugerida</strong> (cartão em <strong>Revisão</strong>): reúne assuntos em que você já fez questões e que não vê há <strong>30 dias ou mais</strong> (60 nos assuntos com menos de 20 questões na plataforma; assuntos com menos de 10 não entram por tempo). Você diz quantas questões quer; entram primeiro os assuntos de <strong>maior taxa de erro</strong> e, empatando, os <strong>há mais tempo sem ver</strong>, e dentro de cada assunto as questões que você errou ou chutou vêm antes das acertadas. Não cria grupo na plataforma: é só uma sessão.",
    "<strong>Conjunto parado há mais de 7 dias</strong> deixa de aparecer em <strong>Continuar de onde parei</strong>; o que você respondeu nele continua no <strong>Histórico</strong>, marcado como <strong>não terminado</strong>.",
    "<strong>Monte sua própria lista</strong> (clique em <strong>Criar minha lista</strong>) mostra os assuntos numa árvore só — Área › Especialidade › Assunto — com uma busca no topo e, em cada linha, quantas questões há e quantas você ainda não fez. Marcar a área ou a especialidade marca todos os assuntos dela; a seta (▸) abre para escolher um por um, e o que está escolhido aparece em etiquetas com um × para tirar. Em <strong>Mais filtros</strong> ficam tipo de prova, instituição, ano e situação (só erros, só favoritas, só inéditas). A lista começa pelas questões inéditas, depois as que estão para revisar (erros e chutes antes). Dá para marcar <strong>mais de uma instituição</strong> e <strong>mais de um tipo de prova</strong> no mesmo conjunto. Questão que você respondeu há pouco e ainda não venceu na revisão fica fora da lista; em letra pequena, abaixo da contagem, a tela diz quantas foram e deixa <strong>colocá-las de volta</strong>.",
    "Questão <strong>dissertativa</strong> não tem alternativas: você escreve a resposta, marca a confiança e só então vê a <strong>resposta esperada pela banca</strong> e a justificativa. Depois se avalia — <strong>acertei</strong> ou <strong>errei</strong> — e é essa avaliação que conta. O que você escreveu fica guardado, e quando a questão volta a tela mostra as tentativas anteriores para comparar.",
    "A meta é ajustada em Estudar, <strong>por dia</strong> ou <strong>por semana</strong> (segunda a domingo: você fica em dia quando já fez a parte proporcional aos dias que passaram, então pode folgar um dia e compensar noutro); em <strong>Ajustar meta</strong>, o botão <strong>Restaurar padrão</strong> devolve a recomendação da coordenação); o ano da faculdade e a turma, em Perfil e em Meu Grupo.",
  ]},
  { titulo:"Respondendo uma questão", itens:[
    "Com o teclado, as setas ← → passam de questão (e de cartão, depois de virar), como as setas das pontas da barra de questões.",
    "Com um controle de videogame conectado (aperte um botão para o navegador reconhecê-lo): ↑ ↓ rolam a tela, ← → passam de questão, e os botões da direita escolhem a alternativa (cima = A, esquerda = B, direita = C, baixo = D, R1 = E). Com a alternativa marcada, cima = chute, esquerda = certeza e baixo = dúvida; L1 desmarca para escolher outra e segure L2 e aperte uma alternativa para riscá-la em vez de marcá-la (ao soltar, volta ao normal). Depois de responder, o botão de baixo vai para a próxima. Nos cartões: direita vira, esquerda = sabia, baixo = quase, cima = não lembrei. <strong>Start abre o menu lateral</strong>: ↑ ↓ escolhem a ferramenta, o botão de baixo (✕ / A) entra e o da direita (○ / B) fecha. Nas outras telas, as setas levam um destaque amarelo de botão em botão e o botão de baixo clica; numa janela aberta é igual, e o da direita a fecha. <strong>Select</strong> termina o conjunto quando todas as questões estão respondidas. O analógico direito rola mais rápido, e o controle vibra ao responder. Os desenhos de cada botão (△ □ ○ ✕ ou Y X B A, conforme a marca) só aparecem enquanto o controle estiver conectado; a opção e a velocidade ficam no Perfil.",
    "Escolha a alternativa e marque <strong>Certeza</strong>, <strong>Na dúvida</strong> ou <strong>Chute</strong>. A confiança entra na revisão espaçada: chute e erro voltam antes.",
    "O <strong>×</strong> ao lado de cada alternativa risca o que você já descartou (clique de novo para trazer de volta).",
    "Assunto, especialidade e dificuldade só aparecem <strong>depois de responder</strong>, para não entregar o diagnóstico. Se a questão tem imagem, ela vem logo abaixo do enunciado, antes das alternativas.",
    "Depois de responder, aparecem o gabarito, a explicação e as referências. No computador, as teclas <strong>A</strong> e <strong>D</strong> passam para a questão anterior e a próxima; no celular, arraste para o lado.",
    "<strong>Destaque o que importa</strong>: selecione um trecho do enunciado, de uma alternativa, da explicação ou de um flashcard e toque em <strong>Destacar</strong>. O trecho fica marcado sempre que a questão voltar (e nos seus outros aparelhos); clique nele para remover. Os destaques são só seus.",
    "Na questão: <strong>Favoritar</strong> (com uma anotação sua), <strong>Virar flashcard</strong>, <strong>Não mostrar mais</strong> (só aparece depois de você errar a mesma questão pela segunda vez), <strong>Sinalizar desatualizada</strong> e <strong>Tirar dúvida com IA</strong>: copie o prompt pronto e, em seguida, abra a IA (o botão só libera depois de copiar) e cole com Ctrl+V. A IA que abre é a que você escolher em <strong>Perfil e configurações › IA para tirar dúvidas</strong> (ChatGPT, Claude, Gemini, Perplexity ou outra que você cadastra com o endereço dela).",
  ]},
  { titulo:"Revisão e Flashcards", itens:[
    "<strong>Resumos</strong> (no menu, no grupo Estudar) são textos de estudo por tema, com fisiopatologia e epidemiologia. Cada parte do texto é ligada às questões de prova que ela responde: os capítulos que você mais erra vêm primeiro, o ponto-chave em que você erra ganha um fundo de cor fraca e a frase do texto que o explica fica sublinhada (clique nela para acender; <strong>no texto ↑</strong> leva até ela). Selecione um trecho para <strong>destacar em azul</strong> ou virar <strong>flashcard</strong>. O <strong>Sumário</strong> fica numa coluna à direita (no celular, abre como gaveta) e pode ser recolhido para ler com o texto mais largo. <strong>A− / A+</strong> muda o tamanho da letra neste aparelho, e <strong>Feedback</strong> manda à equipe o que achou daquele resumo. Na lista, os resumos ficam separados pelas grandes áreas, primeiro os dos assuntos em que você mais erra (ou em ordem alfabética, ou os nunca lidos primeiro). No fim de cada resumo, <strong>Marcar como lido</strong>; o botão voltar do celular fecha o resumo e volta à lista. Em Meu Desempenho e na Revisão, o botão <strong>Ler resumo</strong> leva direto ao resumo do assunto fraco. No topo da lista, <strong>Resumos no seu cronograma</strong> é uma linha do tempo que desce dos temas já feitos até o de agora, seguido dos próximos; no Início, <strong>Prazo dos temas</strong> diz o prazo de cada tema (fim do bloco, ou a trilha repartida até 15/09 do ano da prova, data que dá para mudar ali), o ritmo por semana que cumpre todos os prazos e, se a sua meta não couber, quantas questões por tema cabem (8 a 20, mais nos temas que mais caem), com o botão <strong>Usar a sugestão</strong>; tema que passou do prazo fica em <strong>Pôr em dia</strong>, sem atrasar os próximos, e a sessão recomendada começa pelas questões do tema da vez; dentro do resumo, <strong>Ir para as questões</strong> pula a leitura e começa as questões do tema. Nas questões de uma trilha, <strong>Ver no resumo</strong> abre uma janela pequena só com a seção do resumo ligada àquela questão, com o parágrafo em destaque.",
    "<strong>Questões pós-leitura.</strong> Marcou um resumo como lido? Logo abaixo aparece o conjunto de cerca de 20 questões do tema (alguns têm mais, porque o resumo incorpora assuntos vizinhos; <em>Ir para as questões</em> abre em lotes de 20), escolhidas para cobrir cada parte dele. Se parar no meio, você continua das que ainda não fez; ao terminar, vê o acerto e, abaixo de 75%, a sugestão (opcional) de reler os trechos marcados.",
    "<strong>Revisão</strong> traz as questões da revisão espaçada, nesta ordem: primeiro as que você <strong>errou</strong> (ou acertou no chute), depois as que acertou e já passou o prazo; questão que você <strong>ainda não viu</strong> só entra no fim, para completar quando faltam vencidas. Acerto seguro só volta depois de 1 mês (2 no segundo acerto seguido, e mais ainda em assunto em que você vai bem); com <strong>3 acertos seguidos</strong> a questão sai da revisão. Se você <strong>errar com certeza</strong>, até 3 questões do mesmo assunto que estavam de molho voltam em 1 semana: erro com certeza costuma ser lacuna do assunto, não da questão. A seção <strong>Quanto você retém</strong> mostra quanto você acerta quando uma questão volta depois de 14, 30, 60 dias ou mais.",
    "<strong>Flashcards</strong> são os flashcards: os cartões da equipe, os seus e os gerados das questões que você errou com certeza ou acertou no chute. Você também pode sugerir um cartão seu para o baralho da equipe. <strong>Pesquisar cartões</strong> acha um cartão pela palavra, em <strong>todos da plataforma</strong> (equipe, grupo e seus) ou <strong>só os meus</strong>. Revisar cartões e montar o conjunto sugerido de cartões acontecem só aqui, na aba Flashcards (o Início fica com as questões); criar cartão continua em todo lugar. O botão <strong>Criar meu baralho</strong> abre as opções de montagem: área, especialidade ou assunto, só os vencidos, só os que você ainda não viu ou só os seus, e quantos cartões.",
    "<strong>Meu baralho recomendado</strong> (em Flashcards) segue a mesma ordem do recomendado, mas só com os cartões que <strong>você</strong> escreveu. Ao fim da rodada, <strong>Praticar questões desses assuntos</strong> só aparece se algum cartão pendente tiver assunto: cartões da miscelânea não têm de onde puxar questões.",
    "<strong>Adicionar baralho</strong> (em Flashcards) tem duas saídas: escrever um cartão ou <strong>trazer um baralho inteiro de uma IA</strong>. Você escolhe o assunto e a quantidade, copia o pedido pronto, cola numa IA (se tiver resumo ou PDF seu, anexe na conversa), traz a resposta de volta e <strong>confere</strong> antes de adicionar. Os cartões ficam só no seu baralho. Em <strong>Meus cartões</strong>, <strong>Baixar meus cartões</strong> salva um arquivo para levar a outra conta ou passar a um colega, e <strong>Importar cartões</strong> traz esse arquivo de volta sem duplicar o que você já tem. O ícone de cartões na linha de cada cartão seu o <strong>compartilha com toda a sua faculdade</strong> (quem escolheu “Outra” no cadastro não tem essa opção); os dos colegas aparecem em <strong>Cartões de colegas</strong> e entram no seu baralho.",
    "<strong>Novo cartão</strong> (em Flashcards) abre uma tabela com Frente e Verso que começa com <strong>uma linha</strong>: crie um cartão ou use <strong>Adicionar linha</strong> (ou Tab no fim do verso) para criar vários de uma vez. Dá para colar de uma planilha ou de um texto com Tab entre frente e verso. O assunto é opcional (vale para todos; sem assunto o cartão vai para a <strong>miscelânea</strong>, e em <strong>Criar meu baralho &gt; Quais cartões</strong> dá para revisar só elas) e, se uma linha estiver pela metade, nada é criado e a mensagem diz qual.",
    "<strong>Conjunto</strong>: ao criar ou editar um cartão seu, dê um nome (ex.: “Cardio R1”) para agrupá-lo numa subdivisão só sua. Em <strong>Criar meu baralho &gt; Conjunto meu</strong> você revisa só aquele conjunto. Durante a revisão, o lápis no canto do cartão deixa <strong>editar</strong> os seus cartões na hora.",
  ]},
  { titulo:"Provas e Simulados", itens:[
    "As <strong>provas antigas</strong> são as provas reais, do jeito que caíram, separadas em <strong>provas de residência</strong> e <strong>provas da graduação</strong> (o Teste de Progresso é graduação) e filtráveis por instituição, ano e área. No 3º e 4º ano, as da graduação aparecem primeiro. Faça <strong>como simulado</strong> (no cronômetro, com nota no fim) ou <strong>pratique sem cronômetro</strong>. ",
    "O cartão de cada prova diz quantas questões foram anuladas pela banca e quantas esperam a figura da prova — essas ficam de fora por enquanto.",
    "Durante um simulado: <strong>Esconder cronômetro</strong> tira o relógio da tela (o tempo segue correndo); o relógio <strong>para sozinho</strong> quando você sai da aba ou da janela e volta a contar quando retorna. O <strong>modo aprendizado</strong> pede que você <strong>confirme</strong> a resposta antes de mostrar a explicação e faz a barra de questões mostrar ✓ (acertou) e ✕ (errou).",
    "Os <strong>simulados</strong> (da equipe e os enviados para a plataforma) aparecem na mesma tela, e a <strong>busca</strong> no topo acha provas e simulados por instituição, ano ou título (\"Unifesp\" e \"EPM\" valem os dois), com o resultado da última vez que você fez. A aba <strong>Histórico</strong> lista todas as provas e simulados que você fez, com filtro de só simulados ou só provas e ordenação por nota (taxa de acerto) ou data com um clique no cabeçalho. As listas mostram 15 por vez e carregam mais sozinhas ao descer a página.",
  ]},
  { titulo:"Meu Desempenho", itens:[
    "Acerto por grande área, especialidade e assunto, e a evolução no tempo.",
    "<strong>Evolução por assunto</strong>: abra a área recolhida para ver o seu acerto em cada assunto de 15 em 15 dias (ex.: 70% no primeiro período, 80% no seguinte). Período sem questões do assunto aparece como \"—\", não como erro, e dá para salvar em PDF.",
    "<strong>O que mais cai</strong>: os assuntos que a banca cobra mais, cruzados com o seu acerto — onde vale a pena investir. Aparecem os 5 de maior prioridade; \"Ver os demais\" abre a lista toda.",
    "<strong>Primeira resposta e últimas questões</strong>: o acerto por assunto e por área conta a primeira resposta de cada questão (refazer mede memória, não domínio) e dá mais peso às suas últimas 15 questões do que ao passado distante. Passe o mouse no número para ver as contas e a faixa provável.",
    "<strong>Nota estimada</strong>: uma projeção da sua nota na prova, com a faixa de incerteza. Com 20 questões feitas em simulado, aparece também a nota só dos simulados, ao lado da do estudo.",
  ]},
  { titulo:"Turma, favoritos e histórico", itens:[
    "<strong>Meu Grupo</strong>: escolha a sua turma do rodízio (é ela que decide o bloco atual; onde o calendário não dá nome às turmas, o grupo é identificado pelo bloco em que começa) ou crie um grupo com colegas — seguindo o rodízio do ano, com <strong>calendário próprio</strong> (você monta os blocos) ou só para <strong>dividir questões</strong>. Além do grupo do calendário, você pode estar em <strong>um segundo grupo só de questões</strong> (botão <em>Só questões</em>, ou <em>Passar este grupo para só questões</em> no grupo em que você já está; ao escolher a turma do rodízio, o Esc pergunta se você quer continuar no grupo antigo só para questões): ele compartilha e divide questões, mas não muda o seu calendário. Quem criou um grupo pode <strong>excluí-lo</strong> — e sair dele, para o dono, é excluir. Você vê quem são os <strong>integrantes</strong> do grupo — quem criou o grupo pode retirar alguém no <strong>×</strong> — e, quando alguém pede para entrar, o Esc avisa na tela, com o número ao lado de Meu Grupo no menu. O dono pode mudar o nome do grupo e dividir as questões do grupo entre os membros (cada um pratica a sua parte). Qualquer integrante pode criar um <strong>grupo de estudo</strong> dentro do grupo: escolhe quem participa e quais provas do grupo entram, e só essas pessoas dividem aquele conjunto — sem mudar calendário nem sair da turma; quem criou o grupo de estudo pode tirar um participante no <strong>×</strong>. Quem já se formou não tem calendário de faculdade: entra ou cria um grupo. No 6º ano, <strong>Meus estágios</strong> deixa você reordenar os estágios de cada período do seu jeito, sem sair do grupo.",
    "<strong>Favoritos</strong> guarda as questões e os cartões salvos, com as suas anotações, e — na aba <strong>Retiradas da revisão</strong> — as questões que você pediu para não ver mais, com o botão para trazê-las de volta.",
    "Os <strong>avisos da coordenação</strong> aparecem no Início; dispense o que já leu.",
    "<strong>Histórico de Atividade</strong> mostra o seu estudo em <strong>Calendário</strong> (cor mais forte = mais perto da meta; clique no dia para ver cada conjunto, trilha, rodada de flashcards e simulado) ou em <strong>Lista</strong>, dia a dia.",
    "<strong>Enviar Questões — passo a passo</strong>: (1) identifique a prova (tipo, instituição e ano); (2) copie o pedido pronto e cole numa IA junto com o PDF ou o texto; (3) cole a resposta no campo, clique em <strong>Pré-visualizar</strong>, confira e confirme. <strong>Sugestão:</strong> envie também as <strong>listas de exercícios</strong> que você recebe e compartilhe com o grupo: elas ficam disponíveis para os integrantes do grupo (em Meu Grupo, \"Praticar as questões do grupo\", ou em Estudar, marcando \"incluir questões do meu grupo\") e dá para dividir o conjunto em Meu Grupo. Só quem enviou a questão ou criou o grupo pode excluí-la; qualquer integrante pode corrigi-la. Para enviar ao grupo é preciso estar em um grupo na nuvem. Você pode mandar uma questão ou uma prova inteira, só para o seu grupo ou para a sua faculdade (o envio ao banco geral da plataforma é da equipe e de quem é residente). Escolha o tipo de prova (residência, o padrão, ou graduação) e, se a questão tiver imagem, anexe a figura na pré-visualização — cada questão tem o seu lugar para isso. Com a conta na nuvem, a questão sobe com a imagem e vai para a equipe aprovar; em <strong>Suas questões enviadas</strong> você acompanha se foi aprovada ou recusada (com o motivo). Com a conta na nuvem, o destino <strong>Toda a minha faculdade</strong> deixa as questões disponíveis na hora para todos os colegas da mesma faculdade (em Estudar, marque “Incluir questões do meu grupo e da minha faculdade”).",
  ]},
  { titulo:"Perfil, aplicativo e dados", itens:[
    "Em <strong>Perfil e configurações</strong> (no fim do menu): ano da faculdade, lembrete diário de meta, este tutorial e o guia, senha (a troca pede a senha atual), guardar todas as questões para estudar sem internet, instalar o Esc como aplicativo, conta na nuvem e baixar uma cópia do seu estudo.",
    "<strong>Buscar:</strong> o botão <em>Buscar</em> no alto da tela (ou <kbd>Ctrl</kbd>+<kbd>K</kbd>, <kbd>⌘</kbd>+<kbd>K</kbd> no Mac) abre uma busca que vai direto a uma tela, a um assunto — onde você monta um <strong>conjunto rápido</strong>, escolhendo quantas questões (sugestão: 15), de quais instituições e anos — ou a uma questão pelo trecho do enunciado. Use as setas e o Enter. Ela não abre durante um simulado em andamento.",
    "Com a nuvem ligada, o estudo sincroniza entre aparelhos. Sem ela, tudo fica salvo neste navegador.",
    "<strong>Visual retrô</strong>: cores de fliperama, letra pixelada nos menus e botões, golpes rápidos de acerto e erro (PERFECT!, K.O.!, OUCH!) com combo e troca de questão em degraus, como num jogo de luta. O texto das questões, das alternativas, da explicação e dos cartões continua na letra normal, e no simulado sem modo aprendizado não há golpe (ele entregaria o acerto). Liga e desliga no menu (<strong>Visual retrô</strong> / <strong>Visual normal</strong>) ou em Perfil, e vale só no aparelho. Quem tem controle de videogame recebe um convite na primeira vez que o conecta — e há um código secreto no teclado para os curiosos.",
    "<strong>Prova-alvo:</strong> existe no 6º ano e para quem já se formou. Sem data marcada vale o 1º de dezembro, e o Início mostra quanto falta, e em <strong>Ajustar a data</strong> (no Início, com o calendário na hora; ou em Perfil) você marca a data exata da sua primeira prova importante. Quando a prova se aproxima, as revisões espaçadas passam a voltar em no máximo 25% do tempo que falta — para o que você revisa não ficar para depois dela. Do 3º ao 5º ano não há prova-alvo.",
  ]},
];
const GUIA_EQUIPE = [
  { titulo:"Banco de Questões", itens:[
    "Filtros por instituição, ano, área, status e busca por texto. Cada questão abre na íntegra, pode ser editada ou excluída.",
    "<strong>Status › Aguardando imagem</strong>: questões que dependem de uma figura da prova ainda não anexada. Elas <strong>não aparecem para os alunos</strong> — nem no estudo, nem na revisão, nem nas provas antigas ou nos simulados.",
    "Para liberar: salve a figura em <code>dados/imagens/</code> com o nome indicado e apague a linha <code>imagemPendente</code> da questão no arquivo de dados — ou, na tela de edição, envie a imagem ou marque que ela já foi salva.",
  ]},
  { titulo:"Questões para Atualizar", itens:[
    "Uma lista só com o que precisa de conserto: <strong>figura que falta</strong>, <strong>texto cortado</strong> no material de origem, <strong>rascunho</strong>, <strong>desatualizada</strong> e <strong>sinalizada por aluno</strong>. Filtre por tipo e instituição.",
    "<strong>Consertar</strong> abre o formulário da questão; <strong>Enviar a figura</strong> anexa a imagem direto da lista. Vale na hora — e, com a nuvem, o conserto sobe (a figura vai junto) e chega a toda a turma: a questão volta ao estudo dos alunos.",
    "<strong>Baixar as atualizações</strong> gera um arquivo com <em>só</em> as questões consertadas. Na pasta do projeto, <code>npm run atualizar-dados -- arquivo.json</code> grava cada conserto no arquivo da prova e as figuras em <code>dados/imagens/</code>.",
    "<strong>Desfazer</strong> devolve a questão ao que a pasta <code>dados/</code> diz, em todos os aparelhos.",
  ]},
  { titulo:"Importar, Central de Provas e Revisar Formatação", itens:[
    "<strong>Enviar Questões</strong>: uma questão por vez, em lote, ou uma prova inteira colada de uma vez (tipo de prova, instituição e ano informados uma vez só). O tipo é <strong>residência</strong> por padrão; prova da faculdade e Teste de Progresso são <strong>graduação</strong>.",
    "No Passo 3 dá para <strong>enviar o arquivo da prova</strong> em vez de colar: documento do Word (<code>.docx</code>), <code>.txt</code>, <code>.md</code> ou <code>.csv</code>, um ou vários de uma vez. O conteúdo precisa estar no formato do script do Passo 2 (o botão <strong>Baixar modelo</strong> traz um exemplo); o PDF ou o Word original da banca não serve, porque não traz gabarito marcado nem explicação.",
    "A figura de cada questão (ECG, radiografia, foto) se anexa na pré-visualização. Se a transcrição disser que há imagem e ela não for anexada, a questão entra como <strong>Aguardando imagem</strong>.",
    "<strong>Central de Provas</strong>: acompanha cada prova em lotes até a publicação; a conferência aponta gabarito faltando, questão repetida e assunto inexistente. As figuras anexadas num lote ficam guardadas com ele até a publicação.",
    "Com a nuvem, toda questão enviada pela plataforma sobe com a imagem. As da turma chegam a <strong>Controle de Qualidade › Enviadas pela Turma</strong>: aprove (ela entra no banco de todos) ou recuse com um motivo, que volta para quem enviou. Para guardar de vez na pasta <code>dados/</code>, use <strong>Banco de Questões › Exportar para a pasta dados/</strong>.",
    "<strong>Revisar Formatação</strong>: corrige o texto de questões importadas antes de chegarem aos alunos. A tela se divide em <strong>blocos de envio</strong> (uma prova ou uma leva por bloco, com data, instituição, ano e quem enviou): confira uma prova de cada vez.",
    "<strong>Professor e residente</strong> cobrem no máximo <strong>2 grandes áreas</strong>: uma clínica e, se quiser, Medicina Preventiva e Social, que é transversal. É o que define quais dúvidas de aluno chegam até a pessoa; o cadastro aplica a regra enquanto se marca.",
    "A explicação de toda questão é escrita pela equipe, a partir de fontes primárias — nunca copiada de cursinho ou site de questões.",
  ]},
  { titulo:"Qualidade e dúvidas", itens:[
    "<strong>Questões Difíceis</strong>: as de menor acerto da turma, para conferir gabarito e explicação.",
    "<strong>Fila de Dúvidas</strong>: as dúvidas deixadas pelos alunos nas questões, para a equipe responder.",
    "Questões sinalizadas como desatualizadas chegam à equipe para revisão.",
  ]},
  { titulo:"Simulados, PDF e flashcards", itens:[
    "<strong>Criar Simulado</strong> monta uma prova com filtros e duração; os alunos a veem em Provas e Simulados.",
    "<strong>Material em PDF</strong> gera listas de questões e de cartões para imprimir.",
    "<strong>Flashcards</strong>: o baralho da equipe, os cartões sugeridos por alunos para aprovar e os cartões em lote.",
  ]},
  { titulo:"Turma e modo aluno", itens:[
    "<strong>Turma › Painel de uso</strong>: engajamento, acerto por área e assuntos mais errados da turma (precisa da nuvem ligada). A lista de pessoas mostra o <strong>último uso</strong> de cada uma e ordena por ele (mais recente ou mais antigo primeiro), e a coluna <strong>Condição</strong> diz se cada aluno está em dia, parado (7 dias ou mais sem estudar) ou nunca estudou. A coluna <strong>Resumos lidos</strong> conta quantos resumos cada aluno marcou como lidos.",
    "<strong>Leu o resumo × pulou</strong> (no topo do Painel de uso): a barra mostra o acerto nas questões do conjunto de quem leu o resumo antes e de quem foi direto às questões; aberta, filtra por turma, ano, faculdade e período, com gráfico e a fração de temas fechados. Só somas, e só grupos com 5 alunos ou mais — é correlação, não causa.",
    "O <strong>modo aluno</strong> mostra a plataforma como o aluno a vê; as respostas dadas nele contam para o seu próprio progresso.",
  ]},
];
const GUIA_ADMIN = [
  { titulo:"Administração", itens:[
    "<strong>Turma</strong> tem duas abas: o <strong>Painel de uso</strong> e <strong>Cadastros e usuários</strong> (liberar acessos, mudar papel, nível de administrador e situação das contas). Quando alguém pede acesso, o Esc avisa na tela e mostra o número ao lado de Turma no menu; na aba Cadastros e usuários dá para receber também como notificação do sistema.",
    "<strong>Blocos de Estudo</strong>: o calendário de cada ano da faculdade e das turmas do rodízio, que decide o bloco atual dos alunos.",
    "<strong>Configurações</strong>: metas mínima e recomendada, mistura da sessão, pesos da dificuldade, banca de referência e outras regras do algoritmo.",
    "<strong>Enviar Avisos</strong>: escreva um recado e escolha os papéis e os anos da faculdade que o recebem (em branco, todos). Ele aparece no Início de cada pessoa até ela dispensar; com a nuvem, chega a todos os aparelhos. Dá para levar a pessoa a uma tela e definir até quando o aviso vale.",
    "<strong>Feedback dos Usuários</strong>: comentários, sugestões e reclamações enviados pela plataforma. Com a nuvem, chegam de qualquer aparelho, com o número de não lidos no menu; marcar como lido vale para os outros administradores.",
    "O administrador máster exporta e restaura o backup (Perfil › Backup). Faça cópias com frequência — cadastros não se recriam sozinhos.",
  ]},
];
const GUIA_RESIDENTE = [
  { titulo:"O que é do residente", itens:[
    "<strong>Fila de Dúvidas</strong>: responda às dúvidas da turma com as suas palavras e uma fonte.",
    "<strong>Questões Difíceis</strong>: confira gabarito e explicação das questões que a turma mais erra.",
    "<strong>Enviar Questões</strong>, <strong>Central de Provas</strong> e <strong>Revisar Formatação</strong>: ajude a trazer provas novas e a deixá-las prontas.",
    "<strong>Questões para Atualizar</strong>: envie a figura que falta, complete o texto cortado, reveja o gabarito — o conserto chega a toda a turma pela nuvem.",
    "<strong>Provas e Simulados</strong>: as mesmas provas antigas e simulados que os alunos veem. Na <strong>lixeira</strong> de cada prova você escolhe entre <strong>inativar</strong> (a prova deixa de existir para os alunos (estudo, provas e simulados) sem apagar nada — as respostas e estatísticas ficam — e volta com <strong>Reativar</strong>) e <strong>excluir</strong> (apaga as questões da prova), na lista <em>Provas inativas</em> no fim da tela. Ao excluir questões no Banco de Questões, a janela pergunta se você prefere inativar a prova.",
  ]},
];
function secoesDoGuia(papel){
  if(papel === "aluno") return GUIA_ALUNO;
  if(papel === "residente") return [...GUIA_RESIDENTE, ...GUIA_EQUIPE.filter(s => /Importar|Qualidade|Atualizar/.test(s.titulo))];
  if(papel === "admin") return [...GUIA_ADMIN, ...GUIA_EQUIPE, ...GUIA_ALUNO];
  return [...GUIA_EQUIPE, ...GUIA_ALUNO];
}

/* ---------- abrir, navegar e fechar o tour ---------- */
function abrirTutorialRapido(){
  state.tutorial = { passo: 0, papel: papelDoTutorial() };
  desenharPassoTutorial();
}
function desenharPassoTutorial(){
  const t = state.tutorial; if(!t) return;
  const passos = TUTORIAL_RAPIDO[t.papel] || TUTORIAL_RAPIDO.aluno;
  const i = Math.max(0, Math.min(t.passo, passos.length - 1));
  const p = passos[i];
  const ultimo = i === passos.length - 1;
  const u = usuarioAtual();
  const oculto = !!(u && u.tutorialOcultoAoEntrar);
  abrirModal(`<div class="modal-header"><h3>Tutorial rápido</h3><button class="icon-btn" title="Fechar" onclick="fecharTutorial()">${iconeSvg("x")}</button></div>
    <div class="tutorial-passo" data-passo="${i}">
      <div class="tutorial-icone">${iconeSvg(p.icone)}</div>
      <div class="tutorial-contador">Passo ${i + 1} de ${passos.length}</div>
      <h3 class="tutorial-titulo">${escapeHtml(p.titulo)}</h3>
      <p class="tutorial-texto">${p.texto}</p>
      <div class="tutorial-pontos" aria-hidden="true">${passos.map((_, k) => `<span class="${k === i ? "ativo" : ""}"></span>`).join("")}</div>
    </div>
    <label class="checkbox-row mt-2"><input type="checkbox" id="tutorialNaoMostrar" ${oculto ? "checked" : ""} onchange="definirTutorialAoEntrar(!this.checked)"> Não mostrar este tutorial quando eu entrar</label>
    ${p.rota && podeAbrirTelaDoTutorial(p.rota) ? `<div class="mt-1"><button class="btn btn-ghost btn-sm" onclick="abrirTelaDoTutorial()">${iconeSvg("chevron-r")} Abrir esta tela</button></div>` : ""}
    <div class="tutorial-acoes mt-2">
      ${i > 0 ? `<button class="btn btn-secondary btn-sm" onclick="passoTutorial(-1)">Voltar</button>` : `<button class="btn btn-ghost btn-sm" onclick="fecharTutorial()">Pular</button>`}
      <span class="flex gap-1 quebra">
        ${ultimo ? `<button class="btn btn-secondary btn-sm" onclick="abrirGuiaCompleto()">${iconeSvg("book")} Ver guia completo</button>
          <button class="btn btn-primary btn-sm" onclick="fecharTutorial()">Começar</button>`
          : `<button class="btn btn-primary btn-sm" onclick="passoTutorial(1)">Próximo</button>`}
      </span>
    </div>`);
}
function passoTutorial(delta){
  if(!state.tutorial) return;
  state.tutorial.passo += delta;
  desenharPassoTutorial();
}
function fecharTutorial(){
  state.tutorial = null;
  tirarBotaoContinuarTutorial();
  fecharModal();
}
/* EXPLORAR AO VIVO. O tour descrevia a tela, mas a pessoa só aprende vendo:
   cada passo com `rota` leva até ela, e um botão flutuante (fora do render,
   para sobreviver à troca de tela) retoma do mesmo passo. Rota que o papel da
   pessoa não abre fica sem botão. */
function podeAbrirTelaDoTutorial(rota){
  const perm = typeof PERMISSAO_DA_ROTA !== "undefined" && PERMISSAO_DA_ROTA[rota];
  return !perm || podeAdmin(perm);
}
function abrirTelaDoTutorial(){
  const t = state.tutorial; if(!t) return;
  const passos = TUTORIAL_RAPIDO[t.papel] || TUTORIAL_RAPIDO.aluno, p = passos[t.passo];
  const pausa = { passo: t.passo, papel: t.papel, total: passos.length };
  state.tutorial = null;
  fecharModal();
  if(p && p.rota) navigate(p.rota);
  tirarBotaoContinuarTutorial();
  state.tutorialPausado = pausa;
  const b = document.createElement("button");
  b.id = "botaoContinuarTutorial"; b.className = "btn btn-primary btn-sm tutorial-continuar";
  b.innerHTML = iconeSvg("play") + " Continuar o tutorial (" + (state.tutorialPausado.passo + 1) + " de " + state.tutorialPausado.total + ")";
  b.onclick = continuarTutorial;
  document.body.appendChild(b);
}
function continuarTutorial(){
  const pausa = state.tutorialPausado; tirarBotaoContinuarTutorial();
  if(!pausa) return abrirTutorialRapido();
  state.tutorial = { passo: pausa.passo, papel: pausa.papel };
  desenharPassoTutorial();
}
function tirarBotaoContinuarTutorial(){
  state.tutorialPausado = null;
  const b = document.getElementById("botaoContinuarTutorial"); if(b) b.remove();
}

/* A escolha de ver (ou não) o tour ao entrar fica no cadastro da pessoa. */
function definirTutorialAoEntrar(mostrar){
  const u = usuarioAtual(); if(!u) return;
  if(mostrar){ delete u.tutorialOcultoAoEntrar; delete u.tutorialVistoEm; }
  else u.tutorialOcultoAoEntrar = true;
  u.tutorialEscolhaEm = new Date().toISOString();   // a escolha mais recente vale em todos os aparelhos (03a)
  saveState();
  toast(mostrar ? "O tutorial rápido vai aparecer quando você entrar." : "Pronto: o tutorial não vai mais aparecer quando você entrar. Ele continua em Perfil e configurações › Ajuda e tutorial.");
}

/* ---------- o guia completo ---------- */
function abrirGuiaCompleto(){
  state.tutorial = null;
  const papel = papelDoTutorial();
  const secoes = secoesDoGuia(papel);
  const tituloAluno = papel !== "aluno" && papel !== "residente";
  abrirModal(`<div class="modal-header"><h3>Guia completo</h3><button class="icon-btn" title="Fechar" onclick="fecharModal()">${iconeSvg("x")}</button></div>
    <p class="text-sm muted mb-2">Toque em um tema para abrir. ${tituloAluno ? "As seções do fim descrevem a plataforma vista pelo aluno." : ""}</p>
    <div class="guia-secoes">
      ${secoes.map((s, k) => `<details class="guia-secao"${k === 0 ? " open" : ""}>
        <summary>${escapeHtml(s.titulo)}</summary>
        <ul>${s.itens.map(it => `<li>${it}</li>`).join("")}</ul>
      </details>`).join("")}
    </div>
    <div class="flex gap-1 mt-2 quebra">
      <button class="btn btn-secondary btn-sm" onclick="abrirTutorialRapido()">${iconeSvg("play")} Rever o tutorial rápido</button>
      <button class="btn btn-primary btn-sm" onclick="fecharModal()">Fechar</button>
    </div>`, "lg");
}

/* ---------- o tour que abre sozinho ao entrar ----------
   Chamado pelo render() quando a tela é o Início. Abre uma vez só por pessoa
   (`u.tutorialVistoEm`, que segue a pessoa pela nuvem; o sessionStorage cobre
   quem não tem conta salva) e nunca por cima de
   outra janela aberta. Devolve true se abriu. */
function chaveTutorialDaSessao(u){ return "esc_tutorial_visto_" + u.id; }
function tutorialJaVistoNestaSessao(u){
  try{ return sessionStorage.getItem(chaveTutorialDaSessao(u)) === "1"; }catch(e){ return !!state.tutorialVistoNaMemoria; }
}
function marcarTutorialVistoNestaSessao(u){
  try{ sessionStorage.setItem(chaveTutorialDaSessao(u), "1"); }catch(e){ state.tutorialVistoNaMemoria = true; }
}
function mostrarTutorialAoEntrar(opts){
  opts = opts || {};
  const u = usuarioAtual(); if(!u) return false;
  if(!opts.mesmoComAutomacao && typeof navigator !== "undefined" && navigator.webdriver) return false;
  if(u.tutorialOcultoAoEntrar) return false;
  // abre sozinho uma vez só: visto num aparelho, a marca sobe com o perfil e
  // não volta a abrir noutro (antes reaparecia a cada sessão e a cada aparelho)
  if(u.tutorialVistoEm) return false;
  if(tutorialJaVistoNestaSessao(u)) return false;
  if(document.getElementById("modalOverlayAtivo")) return false;
  marcarTutorialVistoNestaSessao(u);
  u.tutorialVistoEm = u.tutorialEscolhaEm = new Date().toISOString();
  saveState();
  abrirTutorialRapido();
  return true;
}
function agendarTutorialAoEntrar(){
  // espera a tela do Início terminar de desenhar
  // a pergunta do modo (resumido × estatístico) vem primeiro; o tutorial entra logo depois da escolha
  setTimeout(() => { if(state.route === "inicio" && !perguntarModoDaPlataforma() && !perguntarGrupoDoCalendario() && !perguntarModoDeInicio()) mostrarTutorialAoEntrar(); }, 300);
}

/* ---------- o cartão do Perfil ---------- */
function renderCardAjuda(){
  const u = usuarioAtual();
  const mostrar = !(u && u.tutorialOcultoAoEntrar);
  return `<div class="card mt-2" style="max-width:460px">
    <div class="card-title">Ajuda e tutorial</div>
    <p class="text-sm muted">O tutorial rápido passa pelo essencial em um minuto; o guia completo explica cada função, tela por tela.</p>
    <div class="flex gap-1 mt-2 quebra">
      <button class="btn btn-primary btn-sm" onclick="abrirTutorialRapido()">${iconeSvg("play")} Tutorial rápido</button>
      <button class="btn btn-secondary btn-sm" onclick="abrirGuiaCompleto()">${iconeSvg("book")} Guia completo</button>
    </div>
    <label class="checkbox-row mt-2"><input type="checkbox" ${mostrar ? "checked" : ""} onchange="definirTutorialAoEntrar(this.checked)"> Mostrar o tutorial rápido quando eu entrar</label>
  </div>`;
}
