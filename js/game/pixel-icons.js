/* Ícones pixel-art 8×8 desenhados no canvas da fazenda (no lugar dos emojis).
   Cada ícone: paleta (letra → cor) + 8 linhas de 8 letras ('.' = transparente). */
const PIX={
  trigo:{p:{Y:'#e8c95a',y:'#c9a43a',b:'#8a6a2a'},g:['.Y..Y..Y','.Yy.Y.yY','..YyYyY.','...YYY..','...bbb..','...yYy..','..y.y.y.','.y..y..y']},
  milho:{p:{Y:'#f2d43c',y:'#d9b02a',g:'#6aa84f',G:'#4e8f34'},g:['...YY...','..YyYY..','..YYyY..','.gYyYYg.','.gYYyYg.','..gYYg..','..Gg.gG.','...G.G..']},
  tomate:{p:{r:'#e0473a',R:'#b8352d',g:'#4e8f34',w:'#ffd0c8'},g:['...g.g..','..gggg..','.rrrrrr.','rrwrrrrR','rwrrrrrR','rrrrrrRR','.rrrrRR.','..RRRR..']},
  morango:{p:{r:'#e8364e',R:'#b82a3e',g:'#3f8f3a',y:'#ffe08a'},g:['..ggg...','.gggggg.','.rryrrr.','.rrrryR.','..ryrrR.','..rrrR..','...rR...','...R....']},
  abobora:{p:{o:'#e88a2a',O:'#c06a1a',g:'#5d8f2f'},g:['....g...','...g....','.oOoOoO.','oOoOoOoO','oOoOoOoO','oOoOoOoO','.oOoOoO.','........']},
  girassol:{p:{y:'#ffd23c',Y:'#e8a820',b:'#6b4426',g:'#3f7a2a'},g:['.y.yy.y.','yyYyyYyy','.ybbbby.','yYbbbbYy','.ybbbby.','yyYyyYyy','.y.gg.y.','...gg...']},
  melancia:{p:{G:'#3d9a44',g:'#2a6b2e',w:'#9fd8a0'},g:['..GGGG..','.GgGgGG.','GgGgGgwG','GGgGgGgG','GgGgGgGG','.GgGgGG.','..GGGG..','........']},
  ovo:{p:{w:'#fbf7ee',s:'#d8cfbf'},g:['........','...ww...','..wwww..','.wwwwws.','.wwwwws.','.wwwwss.','..wsss..','........']},
  ovoPata:{p:{b:'#cfe8e0',s:'#9fc4b8',d:'#6f8f80'},g:['........','...bb...','..bdbb..','.bbbbds.','.bdbbbs.','.bbbdss.','..bsss..','........']},
  leite:{p:{w:'#ffffff',s:'#c8ccd8',b:'#5b8def'},g:['...bb...','...ww...','..wwww..','.wwwwws.','.wbbbbs.','.wbwwbs.','.wbbbbs.','.wwwwws.']},
  leiteCabra:{p:{w:'#ffffff',s:'#c8ccd8',b:'#6aa84f'},g:['...bb...','...ww...','..wwww..','.wwwwws.','.wbbbbs.','.wbwwbs.','.wbbbbs.','.wwwwws.']},
  la:{p:{p:'#e8a0c8',P:'#c070a0'},g:['........','..pPpp..','.pPpPPp.','pPpPpPpP','pPPpPpPP','.pPpPPp.','..pPpp.P','.......P']},
  trufa:{p:{d:'#8a5a34',B:'#4a3020',w:'#f3e2c8',h:'#c19a68'},g:['........','..dddd..','.dddhdd.','ddhddddd','BBBBBBBB','...ww...','...ww...','..wwww..']},
  mel:{p:{y:'#f2c230',Y:'#d99a1a',b:'#8a5a34',w:'#fff3b0'},g:['..bbbb..','.bbbbbb.','.yyyyyy.','yywyyyyY','ywyyyyYY','yyyyyyYY','.yyyyYY.','..YYYY..']},
  farinha:{p:{w:'#f3ead8',s:'#cfc2aa',b:'#8a6a45'},g:['...bb...','..wbbw..','.wwwwww.','wwwwwwws','wwsswwws','wwwwwwss','wwwwwwss','.ssssss.']},
  queijo:{p:{y:'#f2c230',Y:'#d9a020',h:'#c08a10'},g:['........','.....yy.','...yyyyY','.yyyhyyY','yyyyyyhY','yhyyyyyY','yyyyhyyY','YYYYYYYY']},
  pao:{p:{b:'#c0662a',l:'#e8a050',d:'#8a4a1a'},g:['........','..llll..','.lbllbl.','lbllbllb','llbllbll','bbbbbbbb','dddddddd','........']},
  bolo:{p:{p:'#f8a5c3',w:'#ffffff',c:'#8a4a1a',r:'#d9423a',y:'#ffd54f'},g:['...r....','...y....','.wwwwww.','wpwwpwpw','pppppppp','cccccccc','pppppppp','cccccccc']},
  geleia:{p:{r:'#d9423a',w:'#ffffff',g:'#cfe8f0',P:'#a2457a',h:'#e8a0c8'},g:['.rwrwrw.','rwrwrwrw','.gggggg.','gPPPPPPg','gPhPPPPg','gPPPPPPg','gPPPPPPg','.gggggg.']},
  moeda:{p:{y:'#ffd54f',Y:'#c9a020',w:'#fff8d0'},g:['..yyyy..','.yYYYYy.','yYyyyyYy','yYywyyYy','yYyyyyYy','yYyyyyYy','.yYYYYy.','..yyyy..']},
  cadeado:{p:{k:'#ffd54f',K:'#c9a020',s:'#c9c3b8',o:'#3a2a1a'},g:['..ssss..','.s....s.','.s....s.','kkkkkkkk','kKKooKKk','kKKooKKk','kKKKKKKk','kkkkkkkk']},
  coracao:{p:{r:'#f06292',R:'#c2185b',w:'#ffd0e0'},g:['.rr.rr..','rwrrrrR.','rrrrrrR.','rrrrrRR.','.rrrRR..','..rRR...','...R....','........']},
  raiva:{p:{r:'#e0473a'},g:['.r..r...','rr..rr..','........','rr..rr..','.r..r...','........','........','........']}
};
/* desenha o ícone com o canto superior esquerdo em (x,y); s = tamanho do "pixel" */
function icon(k,x,y,s){const ic=PIX[k];if(!ic)return;s=s||1;x=Math.round(x);y=Math.round(y);
  for(let r=0;r<8;r++){const row=ic.g[r];for(let c=0;c<8;c++){const ch=row[c];if(ch!=='.')R(x+c*s,y+r*s,s,s,ic.p[ch])}}}
/* "zz" de máquina parada, em pixels */
function sleepZ(x,y,t){const b=Math.round(Math.sin(t/400));const z=(zx,zy,c)=>{R(zx,zy,3,1,c);R(zx+1,zy+1,1,1,c);R(zx,zy+2,3,1,c)};
  z(x-4,y-4+b,'#e9f1ff');z(x,y-8-b,'#c8d8f0')}
