/* Visualização ampliada da fazenda: esconde a área de estudo temporariamente.
   Nada é recriado — o editor, a missão e a fazenda continuam exatamente como estavam. */
function isWide(){return document.body.classList.contains('wide')}
function setWide(on){
  document.body.classList.toggle('wide',on);
  const b=$('#bWide');if(b){b.textContent=on?'📚 Voltar ao estudo':'⛶ Ampliar';b.title=on?'Voltar à visualização normal (Esc)':'Ampliar a fazenda (esconde o estudo por enquanto)';b.setAttribute('aria-pressed',on)}
  if(on){window.scrollTo(0,0);toast('⛶ Fazenda ampliada. Para voltar ao estudo, use <b>📚 Voltar ao estudo</b> ou a tecla Esc.')}
  else{const ta=$('#ta');if(ta&&$('#editorBox').style.display!=='none')ta.focus({preventScroll:true})}}
function toggleWide(){closePop();setWide(!isWide())}
addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!isWide())return;
  if(document.querySelector('.modal.on')||$('#placeBar').classList.contains('on')||$('#farmPop').classList.contains('on'))return; // Esc fecha essas coisas primeiro
  setWide(false)},true);   // captura: roda antes do Esc da fazenda fechar o popup
