#!/usr/bin/env node
/* .claude/ganchos/proteger-leitura.mjs — gancho PreToolUse do Claude Code.
   Por quê: um único cat/grep sem filtro em dados/prova-*.js despeja centenas de KB
   no contexto (cada linha de questão tem KB). O CLAUDE.md já proíbe, mas instrução
   esquecida custa caro; aqui o comando é recusado e o motivo aponta o caminho certo. */
let entrada = "";
process.stdin.on("data", d => entrada += d).on("end", () => {
  let cmd = "";
  try { cmd = JSON.parse(entrada).tool_input?.command || ""; } catch { process.exit(0); }
  const grande = /(dados\/(prova-[^\s]*|reposicoes-[^\s]*|flashcards-[^\s]*|indice-[^\s]*|banco-[^\s]*)\.js|resumos\/[^\s]*\/resumo\.js)/;
  const despeja = /(^|[|;&]\s*|\s)(cat|less|more|tac|nl|sed|awk|grep|rg|egrep)\s/;
  // grep -c/-l/-o e saída cortada (head/tail/wc/cut) são baratos: deixam passar
  const barato = /(\s-[a-zA-Z]*[clLo]\b|--count|--files-with-matches|\|\s*(head|tail|wc|cut)\b)/;
  if(grande.test(cmd) && despeja.test(cmd) && !barato.test(cmd)){
    console.error("Recusado para economizar contexto: esse comando despeja um arquivo grande de dados/ ou resumos/. "
      + "Use npm run dados -- <prova|q-id|buscar \"texto\">, npm run resumo -- <tema>, ou limite a saída (grep -c/-l/-o, | head -c 2000).");
    process.exit(2);
  }
  process.exit(0);
});
