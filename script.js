// ====== CHAVES ======
const KEY_TIME = 'bgm_time_v1';
const KEY_WAS  = 'bgm_was_playing_v1';

// ====== UTIL ======
function getAudio(){ return document.getElementById('bgm'); }
function waitForMetadata(a){
  return new Promise(res=>{
    if (a.readyState>=1 && isFinite(a.duration)) res();
    else a.addEventListener('loadedmetadata',res,{once:true});
  });
}
function restore(a){
  try{
    const t=parseFloat(localStorage.getItem(KEY_TIME)||'0');
    if(!isNaN(t) && t>0.2 && isFinite(a.duration)){
      a.currentTime = Math.min(t, Math.max(0, a.duration-0.25));
    }
  }catch{}
}
function persist(a){
  let h=null;
  const snap=()=>{ try{
    localStorage.setItem(KEY_TIME, String(a.currentTime||0));
    localStorage.setItem(KEY_WAS, a.paused ? '0' : '1');
  }catch{} };
  a.addEventListener('play', ()=>{ if(!h) h=setInterval(snap,500); });
  a.addEventListener('pause',()=>{ if(h){clearInterval(h);h=null;} });
  window.addEventListener('pagehide',()=>{ snap(); if(h){clearInterval(h);h=null;} });
}
function loopOnEnd(a){
  a.addEventListener('ended', ()=>{ a.currentTime=0; a.play().catch(()=>{}); });
}
function wasPlaying(){ try{ return localStorage.getItem(KEY_WAS)==='1'; } catch{ return true; } }

// ====== JUNÇÃO: tocar e depois navegar ======
window.nextPage = async function nextPage(url){
  const a = getAudio();
  if (a){
    try{
      if (!(a.readyState>=1 && isFinite(a.duration))) {
        await waitForMetadata(a);
      }
      // salva posição atual (0 se for o primeiro clique)
      try{
        localStorage.setItem(KEY_TIME, String(a.currentTime || 0));
        localStorage.setItem(KEY_WAS, '1');
      }catch{}
      // toca dentro do MESMO gesto do clique
      await a.play();
      a.volume = 0.8;
    }catch{/* se falhar, seguimos a navegação */}
  }
  // pequena espera pra garantir o start antes da navegação
  setTimeout(()=>{ window.location.href = url; }, 80);
};

// ====== CORAÇÕES NA PAGE2 ======
if (document.body.classList.contains('page2')){
  const criar=()=>{
    const h=document.createElement('div');
    h.classList.add('heart'); h.textContent='💖';
    h.style.left = Math.random()*100 + 'vw';
    h.style.animationDuration = (3 + Math.random()*2) + 's';
    document.body.appendChild(h);
    setTimeout(()=>h.remove(),5000);
  };
  window.addEventListener('DOMContentLoaded', ()=>{ setInterval(criar,300); });
}

// ====== INICIALIZAÇÃO EM CADA PÁGINA ======
(function init(){
  const a = getAudio();
  if (!a) return;

  a.volume = 0; // define volume base

  const start = async ()=>{
    await waitForMetadata(a);
    restore(a);
    persist(a);
    loopOnEnd(a);

    // tenta autoplay se estava tocando
    if (wasPlaying()){
      a.play().then(()=>{ a.volume=0.8; }).catch(()=>{/* se bloquear, tocará no próximo clique de avançar */});
    }
  };

  if (document.readyState==='complete' || document.readyState==='interactive'){
    start();
  } else {
    window.addEventListener('DOMContentLoaded', start, { once:true });
  }
})();
