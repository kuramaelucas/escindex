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
   dá, no máximo, um pedido de aluno. */
const PAPEIS_DE_CONVITE = ["professor", "residente"];
function convitesDaEquipe(){ return Array.isArray(db.convites) ? db.convites : []; }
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
  saveState();
  const c = conviteDoEmail(email);
  copiarTexto(linkDoConvite(c), "Convite criado e link copiado: mande para " + email + ". Quando a pessoa pedir cadastro, o pedido aparece em Pedidos de acesso e, ao aprovar, ela entra como " + papel + ".");
  render();
}
function revogarConvite(id){
  if(!podeAdmin("usuarios")) return;
  db.convites = convitesDaEquipe().filter(c => c.id !== id);
  saveState(); toast("Convite revogado."); render();
}
function copiarLinkDoConvite(id){
  const c = convitesDaEquipe().find(x => x.id === id); if(!c) return;
  copiarTexto(linkDoConvite(c), "Link do convite copiado.");
}
function renderCardConvites(){
  if(!podeAdmin("usuarios")) return "";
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
