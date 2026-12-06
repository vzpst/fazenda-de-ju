/* Lexer: transforma o texto Java em tokens. */
const KW=new Set('if else for while do switch case default break continue return new public private protected static void class import final true false null this super try catch throw package extends implements abstract interface instanceof enum'.split(' '));
const TYPES=new Set(['int','double','float','long','short','byte','String','boolean','char','Scanner','var']);
const INT_T=new Set(['int','long','short','byte']);
const KNOWN=new Set(['System','Math','Integer','Double','Character','String','Scanner','Float','Long','Boolean','args','ArrayList','List','Random','Object']);
const TOK_RE=/(\s+)|(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*")|('(?:\\.|[^'\\\n])*')|(\d+\.\d*(?:[eE][+-]?\d+)?[fFdD]?|\.\d+[fFdD]?|\d+[lLfFdD]?)|([\p{L}_$][\p{L}\p{N}_$]*)|(==|!=|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|%=|[{}()\[\];,.<>=+\-*\/%!?:&|^~@])/yu;
function tokenize(src){
  const toks=[];let line=1,pos=0;
  while(pos<src.length){
    TOK_RE.lastIndex=pos;const m=TOK_RE.exec(src);
    if(!m)throw{line,ch:src[pos]};
    const s=m[0];
    if(m[4])toks.push({t:'str',v:s,line});else if(m[5])toks.push({t:'chr',v:s,line});else if(m[6])toks.push({t:'num',v:s,line});
    else if(m[7])toks.push({t:KW.has(s)?'kw':'id',v:s,line});else if(m[8])toks.push({t:'op',v:s,line});
    line+=(s.match(/\n/g)||[]).length;pos+=s.length;
  }
  return toks;
}
const TYPO={__proto__:null,system:'System',Sytem:'System',Sistem:'System',sistem:'System',string:'String',printIn:'println',Println:'println',PrintLn:'println',printLn:'println',prinln:'println',pritnln:'println',printline:'println',Print:'print',Out:'out',Int:'int',bool:'boolean',Bool:'boolean',If:'if',Else:'else',For:'for',While:'while',Do:'do',Switch:'switch',nextint:'nextInt',Nextint:'nextInt',NextInt:'nextInt',nextdouble:'nextDouble',NextDouble:'nextDouble',nextline:'nextLine',nextLIne:'nextLine',equal:'equals',lenght:'length',Static:'static',Void:'void',Public:'public',Main:null,Class:'class',Char:'char',charat:'charAt',CharAt:'charAt',touppercase:'toUpperCase',toUppercase:'toUpperCase',ToUpperCase:'toUpperCase',Break:'break',Case:'case',Default:'default',scanner:null,Extends:'extends',extend:'extends',Implements:'implements',Return:'return',New:'new',This:'this',Super:'super',Private:'private',Protected:'protected',Abstract:'abstract',arraylist:'ArrayList',Arraylist:'ArrayList',ArrayLis:'ArrayList',Override:null};
const CTRL=['if','for','while','switch','catch'];
const CONT=new Set([';','.','+','-','*','/','%','&&','||','?',':',')',',','==','!=','<','>','<=','>=','=','+=','-=','*=','/=','%=','{',']','[','(','&','|']);

function similar(a,b){a=a.toLowerCase();b=b.toLowerCase();if(a===b)return true;if(Math.abs(a.length-b.length)>2)return false;
  const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]<=2}

