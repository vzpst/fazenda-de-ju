/* =========================================================
   6. ME AJUDA — resultado esperado + passo a passo
   ========================================================= */
const READ={nextInt:'um número inteiro',nextDouble:'um número decimal',nextFloat:'um número decimal',next:'uma palavra',nextLine:'uma linha de texto',nextBoolean:'true ou false'};
function condPt(s){return s.replace(/&&/g,' E ').replace(/\|\|/g,' OU ').replace(/!=/g,' é diferente de ').replace(/==/g,' é igual a ').replace(/>=/g,' é maior ou igual a ').replace(/<=/g,' é menor ou igual a ').replace(/ > /g,' é maior que ').replace(/ < /g,' é menor que ').replace(/(^|[\s(])!(\w)/g,'$1NÃO $2').replace(/\.equals\(([^)]*)\)/g,' é igual ao texto $1').replace(/\s+/g,' ').trim()}
function readOf(s){const m=s.match(/\w+\.(next\w*)\(\)/);if(!m)return null;return (READ[m[1]]||'um valor')+(/charAt\(0\)/.test(s)?' (e pega só a 1ª letra com charAt(0))':'')+(/toUpperCase/.test(s)?', convertido para MAIÚSCULA':'')}
function explainLine(raw){const l=raw.trim();let m;
  if(!l||l.startsWith('//'))return null;
  if(/^import /.test(l))return'Importa o Scanner — a ferramenta que lê o teclado.';
  if(/^public class/.test(l))return'Cria a classe: todo programa Java vive dentro de uma.';
  if(/static void main/.test(l))return'Método main: é aqui que o programa começa a rodar.';
  if(/new Scanner\(System\.in\)/.test(l))return'Cria o leitor de teclado (sc) para ler o que o usuário digitar.';
  if((m=l.match(/^\}\s*while\s*\((.*)\);$/)))return`Fim do do-while: volta para o "do" enquanto ${condPt(m[1])}.`;
  if((m=l.match(/^\}?\s*else if\s*\((.*)\)/)))return`Senão, se ${condPt(m[1])}:`;
  if(/^\}?\s*else\b/.test(l))return'Senão (nenhuma condição anterior foi verdadeira):';
  if(/^\}$/.test(l))return'Fecha o bloco { }.';
  if((m=l.match(/^(final\s+)?(int|double|float|long|String|char|boolean)\s+(\w+)\s*=\s*(.+);$/))){const r=readOf(m[4]);
    if(r)return`Cria a variável ${m[3]} (${m[2]}) e guarda ${r} digitado pelo usuário.`;
    return`Cria a variável ${m[3]} do tipo ${m[2]} começando com ${m[4]}${m[1]?' — final = constante, nunca muda':''}${/^0(\.0+)?$/.test(m[4])?' (acumulador/contador começa em zero)':''}.`}
  if((m=l.match(/^(int|double|float|long|String|char|boolean)\s+(\w+);$/)))return`Declara ${m[2]} (${m[1]}) sem valor ainda — ela recebe valor mais abaixo.`;
  if((m=l.match(/^if\s*\((.*)\)\s*(\{)?(.*)$/))){const rest=m[3]&&m[3].trim()&&!m[2]?' → '+(explainLine(m[3].replace(/\s*else.*$/,''))||m[3]):'';return`Se ${condPt(m[1])}:${rest}${/else/.test(m[3]||'')?' (o resto da linha são os "senão")':''}`}
  if((m=l.match(/^for\s*\((.*);(.*);(.*)\)/)))return`Repete: começa com ${m[1].trim().replace(/^int /,'')}; continua enquanto ${condPt(m[2])}; a cada volta faz ${m[3].trim()}.`;
  if((m=l.match(/^while\s*\((.*)\)/)))return`Repete o bloco enquanto ${condPt(m[1])}.`;
  if(/^do\s*\{?$/.test(l))return'do: executa o bloco abaixo pelo menos UMA vez e só testa a condição no final.';
  if((m=l.match(/^switch\s*\((.*)\)/)))return`Escolhe o caminho conforme o valor de ${m[1]}.`;
  if((m=l.match(/^case\s+(.+?):\s*(.*)$/))){const r=m[2]?' → '+(m[2].split(/;\s*/).filter(Boolean).map(x=>explainLine(x+';')).join(' ')):'';return`Caso seja ${m[1]}:${r}`}
  if((m=l.match(/^default:\s*(.*)$/)))return'Se nenhum case bateu:'+(m[1]?' → '+explainLine(m[1]):'');
  if(/^break;$/.test(l))return'Sai do switch (sem ele, continuaria executando o próximo case).';
  if((m=l.match(/^System\.out\.(println|print|printf)\((.*)\);$/))){const a=m[2]||'(linha vazia)';return`Mostra na tela ${a}${m[1]==='println'?' e pula a linha':m[1]==='printf'?' com formatação':''}.`}
  if((m=l.match(/^(\w+)\+\+;$/)))return`Soma 1 em ${m[1]} (contador).`;
  if((m=l.match(/^(\w+)--;$/)))return`Diminui 1 de ${m[1]}.`;
  if((m=l.match(/^(\w+)\s*\+=\s*(.+);$/)))return`Acumula: ${m[1]} passa a valer ${m[1]} + ${m[2]}.`;
  if((m=l.match(/^(\w+)\s*([-*\/])=\s*(.+);$/)))return`${m[1]} passa a valer ${m[1]} ${m[2]} ${m[3]}.`;
  if((m=l.match(/^(\w+)\s*=\s*(.+);$/))){const r=readOf(m[2]);return r?`${m[1]} recebe ${r} digitado.`:`${m[1]} recebe ${m[2]}.`}
  return'Executa: '+l;
}
function helpOutput(c){const r=compile(c.sol);if(r.errors)return'(erro interno)';const e=execJava(r.js,c.input);return e.disp.map(d=>d.k==='i'?`<span class="in">${esc(d.v)}</span>\n`:esc(d.v)).join('')}
function openHelp(){const c=CUR;if(!c.sol)return;const lines=c.sol.split('\n').filter(x=>x.trim()!=='');
  const steps=lines.map(l=>{const e=explainLine(l);const dim=/^(import|public|Scanner|\}$)/.test(l.trim())||/new Scanner/.test(l);return`<div class="step ${dim?'dim':''}"><pre>${esc(l)}</pre><span>${esc(e||'')}</span></div>`}).join('');
  $('#pergBox').classList.add('wide');
  $('#pergBox').innerHTML=`<button class="pbtn mclose" onclick="closeM('mPerg')">✕</button><h3>🆘 Vamos fazer juntos</h3><div class="sub">Calma — travar faz parte! Veja o que o programa precisa fazer e como chegar lá. Depois tente escrever do seu jeito.</div>
  <div class="sec">1 · RESULTADO ESPERADO (com as entradas: ${esc((c.input||'nenhuma').replace(/\n/g,', '))})</div><div class="outbox">${helpOutput(c)||'(nada)'}</div>
  <div class="sec">2 · O RACIOCÍNIO</div><p style="font-size:13px;line-height:1.55;margin:4px 0">${planOf(c)}</p>
  <div class="sec">3 · SOLUÇÃO LINHA POR LINHA</div><div class="steps">${steps}</div>
  <div class="row" style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="pbtn go" onclick="guided()">📝 Montar esqueleto guiado no editor</button><button class="pbtn" onclick="copySol()">📋 Copiar solução para o editor</button></div>
  <p style="font-size:12px;color:#7a5c3c">💡 O <b>esqueleto guiado</b> coloca no editor só os comentários de cada passo — você escreve o código embaixo de cada um. É o melhor jeito de aprender!</p>`;
  $('#mPerg').classList.add('on')}
function planOf(c){const s=c.sol;const p=[];
  if(/next\w*\(/.test(s))p.push('<b>Entrada:</b> ler os dados do teclado com o Scanner (na ordem que o enunciado pede).');
  if(/\b(int|double)\s+\w+\s*=\s*0\s*;/.test(s))p.push('<b>Preparar:</b> criar acumuladores/contadores começando em 0.');
  if(/\bdo\s*\{/.test(s))p.push('<b>Validar/repetir:</b> do-while — executa uma vez e repete enquanto o dado estiver errado (ou até o sinal de parada).');
  else if(/\bwhile\s*\(/.test(s))p.push('<b>Repetir:</b> while — repete enquanto a condição for verdadeira; algo dentro precisa mudar para ele parar.');
  if(/\bfor\s*\(/.test(s))p.push('<b>Repetir N vezes:</b> for com contador.');
  if(/\bswitch\s*\(/.test(s))p.push('<b>Escolher:</b> switch com um case para cada valor e break no fim de cada um.');
  if(/\bif\s*\(/.test(s))p.push('<b>Decidir:</b> if/else para tratar cada caso da regra.');
  p.push('<b>Saída:</b> mostrar os resultados com System.out.println'+(/for|while/.test(s)?' (o que é "no final" vai DEPOIS do laço).':'.'));
  return p.map((x,i)=>(i+1)+'. '+x).join('<br>')}
function guided(){const c=CUR;if(!confirm('Substituir o código do editor pelo esqueleto guiado?'))return;
  const out=c.sol.split('\n').map(l=>{const t=l.trim();if(!t||/^(import|public|Scanner)/.test(t)||/new Scanner/.test(t)||/^\}$/.test(t)&&/^ {0,4}\}/.test(l))return l;const ind=l.match(/^ */)[0];const e=explainLine(l);return e?`${ind}// ${e}\n${ind}`:l}).join('\n');
  ta.value=out;render();closeM('mPerg');ta.focus();tutor('info','📝 Esqueleto montado',"<p>Cada comentário <code>//</code> descreve um passo. Escreva o código na linha vazia embaixo de cada um e execute. Comentários não atrapalham o programa.</p>")}
function copySol(){if(!confirm('Copiar a solução pronta para o editor? Tente entender cada linha antes de executar!'))return;ta.value=CUR.sol;render();closeM('mPerg');tutor('info','📋 Solução no editor','<p>Leia linha por linha, mude valores nas Entradas e execute para ver o que acontece. Depois, tente reescrever sozinho!</p>')}

