/* codigo/11g-convites-da-equipe.js — Convite de professor e residente pelo administrador máster (seção 24-F).
   Scripts comuns carregados em ordem pelo index.html (ESC_ARQUIVOS): o que se declara aqui vale nos outros arquivos. Guia: CLAUDE.md. */

/* ==========================================================================
   24-F. CONVITES DA EQUIPE
   ==========================================================================
   O cadastro público não pergunta mais "aluno, professor ou residente": quem
   se cadastra sozinho é sempre aluno. Professor e residente entram por
   CONVITE do administrador máster (Turma › Cadastros e usuários).

   O convite é um e-mail + um papel guardados em db.convites ({id, email,
   papel, criadoEm}), mais um link (?convite=papel&email=…#/cadastro) que abre
   o cadastro já com o e-mail e a pergunta das áreas de atuação. O link NÃO
   concede nada sozinho: o papel só vale quando o máster aprova o pedido e o
   e-mail do pedido bate com um convite dele (conviteDoEmail) — na nuvem, a
   aprovação grava o papel junto do status; no cadastro só deste navegador, o
   papel só é aplicado se o convite existir aqui. Por isso um link adulterado
   dá, no máximo, um pedido de aluno.

   Com a nuvem, os convites ficam na tabela `convites` (só a administração lê):
   aprovar o pedido num aparelho diferente do que criou o convite também dá o
   papel. Revogar marca `removido` (a revogação desce aos outros aparelhos). */
const PAPEIS_DE_CONVITE = ["professor", "residente"];
function convitesDaEquipe(){ return Array.isArray(db.convites) ? db.convites.filter(c => !c.removido) : []; }
function normalizarEmailDeConvite(e){ return String(e || "").trim().toLowerCase(); }
function conviteDoEmail(email){
  const e = normalizarEmailDeConvite(email);
  return e ? convitesDaEquipe().find(c => normalizarEmailDeConvite(c.email) === e) || null : null;
}
/* O convite que o link traz (só papel e e-mail para preencher a tela). */
function conviteDaUrl(){
  let p; try{ p = new URLSearchParams(location.search); }catch(e){ return null; }
  const papel = p.get("convite");
  if(!PAPEIS_DE_CONVITE.includes(papel)) return null;
  return { papel, email: p.get("email") || "" };
}
function linkDoConvite(c){
  const base = location.origin + location.pathname;
  return base + "?convite=" + encodeURIComponent(c.papel) + "&email=" + encodeURIComponent(c.email) + "#/cadastro";
}
function criarConvite(){
  if(!podeAdmin("usuarios")){ toast("Só um administrador máster pode convidar.", "err"); return; }
  const email = normalizarEmailDeConvite((document.getElementById("conviteEmail") || {}).value);
  const papel = (document.getElementById("convitePapel") || {}).value;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ toast("Informe um e-mail válido.", "err"); return; }
  if(!PAPEIS_DE_CONVITE.includes(papel)){ toast("Escolha professor ou residente.", "err"); return; }
  if(db.usuarios.some(u => normalizarEmailDeConvite(u.email) === email && u.status === "aprovado")){ toast("Já existe uma conta aprovada com este e-mail: mude o papel dela na lista de usuários.", "err"); return; }
  if(!db.convites) db.convites = [];
  const existente = conviteDoEmail(email);
  if(existente) existente.papel = papel;
  else db.convites.push({ id: uid("cv"), email, papel, criadoEm: hojeISO() });
  const c = conviteDoEmail(email);
  marcarConviteParaNuvem(c.id);
  saveState();
  copiarTexto(linkDoConvite(c), "Convite criado e link copiado: mande para " + email + ". Quando a pessoa pedir cadastro, o pedido aparece em Pedidos de acesso e, ao aprovar, ela entra como " + papel + ".");
  render();
}
function revogarConvite(id){
  if(!podeAdmin("usuarios")) return;
  const c = (db.convites || []).find(x => x.id === id); if(!c) return;
  // já na nuvem: marca removido para a revogação descer; só local, sai de vez
  if(c.naNuvem){ c.removido = true; marcarConviteParaNuvem(id); }
  else db.convites = db.convites.filter(x => x.id !== id);
  saveState(); toast("Convite revogado."); render();
}
function copiarLinkDoConvite(id){
  const c = convitesDaEquipe().find(x => x.id === id); if(!c) return;
  copiarTexto(linkDoConvite(c), "Link do convite copiado.");
}
function renderCardConvites(){
  if(!podeAdmin("usuarios")) return "";
  subirConvitesSoLocais();
  const lista = convitesDaEquipe();
  return `<details class="secao-expansivel" ${secaoRecolhivelAberta("convites-equipe", false) ? "open" : ""} ontoggle="lembrarSecaoRecolhivel('convites-equipe', this.open)">
    <summary><span class="card-title sem-m">Convidar professor ou residente</span><span class="text-xs muted">${lista.length ? lista.length + " " + flexionar(lista.length, "convite(s)") : "cadastro só por convite"}</span></summary>
    <div class="secao-corpo">
      <p class="text-sm muted mb-2">Quem se cadastra sozinho entra como aluno. Para professor ou residente, informe o e-mail da pessoa: o link do convite abre o cadastro dela já preenchido, e o papel é aplicado quando você aprova o pedido.</p>
      <div class="flex gap-1 quebra items-center">
        <input class="input" id="conviteEmail" type="email" placeholder="email@da-pessoa.com" style="max-width:20rem">
        <select class="select" id="convitePapel" style="max-width:12rem"><option value="professor">Professor</option><option value="residente">Residente</option></select>
        <button class="btn btn-primary btn-sm" onclick="criarConvite()">${iconeSvg("plus")} Criar convite e copiar o link</button>
      </div>
      ${lista.length ? `<div class="table-wrap mt-2"><table><thead><tr><th>E-mail</th><th>Papel</th><th>Criado em</th><th>Situação</th><th></th></tr></thead><tbody>
        ${lista.map(c => { const u = db.usuarios.find(x => normalizarEmailDeConvite(x.email) === normalizarEmailDeConvite(c.email)); const feito = u && u.status === "aprovado" && u.papel === c.papel;
          return `<tr><td>${escapeHtml(c.email)}</td><td>${badgePapel(c.papel)}</td><td>${formatDataBR(c.criadoEm)}</td><td class="text-sm">${feito ? "já entrou" : "aguardando o cadastro"}</td>
          <td class="flex gap-1"><button class="btn btn-ghost btn-sm" onclick="copiarLinkDoConvite('${c.id}')">Copiar link</button><button class="btn btn-danger btn-sm" onclick="revogarConvite('${c.id}')">Revogar</button></td></tr>`; }).join("")}
      </tbody></table></div>` : ""}
    </div>
  </details>`;
}

/* NUVEM (tabela convites, esquema.sql): sobe ao criar/revogar e desce na
   sincronização. Convite criado antes da tabela existir (ficou só aqui) sobe
   na primeira vez que a lista é desenhada com a nuvem ligada. */
NUVEM_GLOBAIS.convites = {
  chave: l => l.id,
  podeGravar: () => podeAdmin("usuarios"),
  aplicar: l => {
    if(!Array.isArray(db.convites)) db.convites = [];
    const reg = { id: l.id, email: normalizarEmailDeConvite(l.email), papel: l.papel, criadoEm: l.criado_em || (l.atualizado_em || "").slice(0, 10), removido: !!l.removido, naNuvem: true };
    const i = db.convites.findIndex(x => x.id === l.id);
    if(i >= 0) db.convites[i] = Object.assign(db.convites[i], reg); else db.convites.push(reg);
  },
  linha: id => {
    const c = (db.convites || []).find(x => x.id === id);
    return c ? { id: c.id, email: c.email, papel: c.papel, criado_em: c.criadoEm || null, removido: !!c.removido } : null;
  },
};
function marcarConviteParaNuvem(id){
  if(!nuvemConectado()) return;
  nuvemMarcarGlobalPendente("convites", id);
  nuvemAgendarSync();
}
function subirConvitesSoLocais(){
  if(!nuvemConectado() || !podeAdmin("usuarios")) return;
  (db.convites || []).filter(c => !c.naNuvem).forEach(c => nuvemMarcarGlobalPendente("convites", c.id));
}
/* Na aprovação, pergunta ao servidor: a cópia deste aparelho pode estar
   atrasada (convite criado agora em outro aparelho). Sem resposta, vale a local. */
async function conviteParaAprovar(email){
  const e = normalizarEmailDeConvite(email);
  if(!e) return null;
  if(nuvemConectado()){
    try{
      const linhas = await nuvemChamar("/rest/v1/convites?email=eq." + encodeURIComponent(e) + "&removido=is.false&order=atualizado_em.desc&limit=1&select=*");
      if(Array.isArray(linhas) && linhas[0]){ NUVEM_GLOBAIS.convites.aplicar(linhas[0]); return conviteDoEmail(e); }
    }catch(err){ /* tabela ainda não criada ou rede: fica a cópia local */ }
  }
  return conviteDoEmail(e);
}
